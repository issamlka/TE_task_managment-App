<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\Request;
use App\Mail\TaskAssigned;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Mail;

class TaskController extends Controller
{
    // GET /api/tasks — get all tasks
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            $tasks = Task::with(['creator', 'assignees', 'supporters'])->get();
        } else {
            $tasks = Task::with(['creator', 'assignees', 'supporters'])
                ->where('created_by', $user->id)
                ->orWhereHas('assignees', function ($query) use ($user) {
                    $query->where('user_id', $user->id);
                })
                ->get();
        }

        return response()->json($tasks);
    }

    // POST /api/tasks — create a task
    public function store(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'title'        => 'required|string|max:255',
            'ticket_id'    => 'nullable|string|max:255',
            'shift'        => 'required|in:morning,afternoon,night',
            'debut_date'   => 'required|date',
            'end_date'     => 'nullable|date|after_or_equal:debut_date',
            'due_date'     => 'required|date',
            'priority'     => 'required|in:high,medium,low',
            'status'       => 'required|in:ongoing,closed,on hold',
            'resolution'   => 'nullable|string',
            'comment'      => 'nullable|string',
            'assignees'    => 'sometimes|array',
            'assignees.*'  => 'exists:users,id',
            'supporters'   => 'nullable|array',
            'supporters.*' => 'exists:users,id',
        ]);

        if (!$user->isAdmin()) {
            $assignees = [$user->id];
        } else {
            $assignees = $request->assignees;
        }

        $task = Task::create([
            'title'      => $request->title,
            'ticket_id'  => $request->ticket_id ?? null,
            'shift'      => $request->shift,
            'debut_date' => $request->debut_date,
            'end_date'   => $request->end_date,
            'due_date'   => $request->due_date,
            'priority'   => $request->priority,
            'status'     => $request->status,
            'resolution' => $request->resolution,
            'comment'    => $request->comment,
            'created_by' => $user->id,
        ]);

        $task->assignees()->attach($assignees);

        if ($request->supporters) {
            $task->supporters()->attach($request->supporters);
        }

        // queue() instead of send() — puts the email in the jobs table
        // the queue worker container picks it up and sends it in the background
        // this way the API responds instantly without waiting for SMTP
        foreach ($task->assignees as $assignee) {
            Mail::to($assignee->email)->queue(new TaskAssigned($task, $assignee));
        }

        if ($request->supporters) {
            $assigneeNames = $task->assignees->pluck('name')->join(', ');
            foreach ($task->supporters as $supporter) {
                Mail::to($supporter->email)->queue(new TaskAssigned($task, $supporter, true, $assigneeNames));
            }
        }

        return response()->json(
            $task->load(['creator', 'assignees', 'supporters']),
            201
        );
    }

    // GET /api/tasks/{id}
    public function show(Request $request, $id)
    {
        $user = $request->user();
        $task = Task::with(['creator', 'assignees', 'supporters', 'attachments'])->findOrFail($id);

        if (!$user->isAdmin()) {
            $isCreator  = $task->created_by === $user->id;
            $isAssignee = $task->assignees->contains('id', $user->id);

            if (!$isCreator && !$isAssignee) {
                return response()->json(['message' => 'You do not have access to this task.'], 403);
            }
        }

        return response()->json($task);
    }

    // PUT /api/tasks/{id}
    public function update(Request $request, $id)
    {
        $user = $request->user();
        $task = Task::with(['assignees', 'supporters'])->findOrFail($id);

        $isAdmin    = $user->isAdmin();
        $isCreator  = $task->created_by === $user->id;
        $isAssignee = $task->assignees->contains('id', $user->id);

        if (!$isAdmin && !$isCreator && !$isAssignee) {
            return response()->json(['message' => 'You do not have permission to edit this task.'], 403);
        }

        $request->validate([
            'title'        => 'sometimes|string|max:255',
            'ticket_id'    => 'nullable|string|max:255',
            'shift'        => 'sometimes|in:morning,afternoon,night',
            'debut_date'   => 'sometimes|date',
            'end_date'     => 'nullable|date|after_or_equal:debut_date',
            'due_date'     => 'sometimes|date',
            'priority'     => 'sometimes|in:high,medium,low',
            'status'       => 'sometimes|in:ongoing,closed,on hold',
            'resolution'   => 'nullable|string',
            'comment'      => 'nullable|string',
            'assignees'    => 'sometimes|array',
            'assignees.*'  => 'exists:users,id',
            'supporters'   => 'nullable|array',
            'supporters.*' => 'exists:users,id',
        ]);

        if ($isAssignee && !$isAdmin && !$isCreator) {
            $data = $request->only(['status', 'resolution', 'comment']);

            if (isset($data['status'])) {
                if ($data['status'] === 'closed' && $task->status !== 'closed') {
                    $data['closed_at'] = now();
                } elseif ($data['status'] !== 'closed') {
                    $data['closed_at'] = null;
                }
            }

            $task->update($data);
            return response()->json($task->load(['creator', 'assignees', 'supporters']));
        }

        $data = $request->except(['assignees', 'supporters']);

        if (isset($data['status'])) {
            if ($data['status'] === 'closed' && $task->status !== 'closed') {
                $data['closed_at'] = now();
            } elseif ($data['status'] !== 'closed') {
                $data['closed_at'] = null;
            }
        }

        $task->update($data);

        if ($request->has('assignees')) {
            $oldAssigneeIds = $task->assignees->pluck('id')->toArray();
            $newAssigneeIds = $request->assignees;
            $task->assignees()->sync($newAssigneeIds);

            $task->load('assignees');
            $addedAssigneeIds = array_diff($newAssigneeIds, $oldAssigneeIds);
            foreach ($task->assignees->whereIn('id', $addedAssigneeIds) as $assignee) {
                // queue() — don't block the response waiting for SMTP
                Mail::to($assignee->email)->queue(new TaskAssigned($task, $assignee));
            }
        }

        if ($request->has('supporters')) {
            $oldSupporterIds = $task->supporters->pluck('id')->toArray();
            $newSupporterIds = $request->supporters;
            $task->supporters()->sync($newSupporterIds);

            $task->load('supporters');
            $addedSupporterIds = array_diff($newSupporterIds, $oldSupporterIds);
            $assigneeNames = $task->assignees->pluck('name')->join(', ');
            foreach ($task->supporters->whereIn('id', $addedSupporterIds) as $supporter) {
                Mail::to($supporter->email)->queue(new TaskAssigned($task, $supporter, true, $assigneeNames));
            }
        }

        return response()->json($task->load(['creator', 'assignees', 'supporters']));
    }

    // DELETE /api/tasks/{id}
    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        $task = Task::findOrFail($id);

        if (!$user->isAdmin() && $task->created_by !== $user->id) {
            return response()->json(['message' => 'You do not have permission to delete this task.'], 403);
        }

        Storage::disk('public')->deleteDirectory('attachments/' . $id);
        $task->delete();

        return response()->json(['message' => 'Task deleted successfully.']);
    }
}
