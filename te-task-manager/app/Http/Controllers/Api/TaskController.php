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
            // admin sees all tasks
            $tasks = Task::with(['creator', 'assignees', 'supporters'])->get();
        } else {
            // user sees only tasks they created or are assigned to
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

        // if user (not admin), they can only assign to themselves
        if (!$user->isAdmin()) {
            $assignees = [$user->id];
        } else {
            $assignees = $request->assignees;
        }

        // create the task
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

        // attach assignees to task_user pivot table
        $task->assignees()->attach($assignees);

        // attach supporters to task_support pivot table
        if ($request->supporters) {
            $task->supporters()->attach($request->supporters);
        }

        // send email to assignees
        foreach ($task->assignees as $assignee) {
            Mail::to($assignee->email)->send(new TaskAssigned($task, $assignee));
        }

        // send email to supporters
        if ($request->supporters) {
            $assigneeNames = $task->assignees->pluck('name')->join(', ');
            foreach ($task->supporters as $supporter) {
                Mail::to($supporter->email)->send(new TaskAssigned($task, $supporter, true, $assigneeNames));
            }
        }

        // return task with relationships
        return response()->json(
            $task->load(['creator', 'assignees', 'supporters']),
            201
        );
    }

    // GET /api/tasks/{id} — get a single task
    public function show(Request $request, $id)
    {
        $user = $request->user();
        $task = Task::with(['creator', 'assignees', 'supporters', 'attachments'])->findOrFail($id);

        // check if user has access to this task
        if (!$user->isAdmin()) {
            $isCreator  = $task->created_by === $user->id;
            $isAssignee = $task->assignees->contains('id', $user->id);

            if (!$isCreator && !$isAssignee) {
                return response()->json([
                    'message' => 'You do not have access to this task.'
                ], 403);
            }
        }

        return response()->json($task);
    }

    // PUT /api/tasks/{id} — update a task
    public function update(Request $request, $id)
    {
        $user = $request->user();
        $task = Task::with(['assignees', 'supporters'])->findOrFail($id);

        $isAdmin    = $user->isAdmin();
        $isCreator  = $task->created_by === $user->id;
        $isAssignee = $task->assignees->contains('id', $user->id);

        // deny if none of the above
        if (!$isAdmin && !$isCreator && !$isAssignee) {
            return response()->json([
                'message' => 'You do not have permission to edit this task.'
            ], 403);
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

        // assignees can only update status, resolution, comment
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

            return response()->json(
                $task->load(['creator', 'assignees', 'supporters'])
            );
        }

        // admin or creator — full update
        $data = $request->except(['assignees', 'supporters']);

        if (isset($data['status'])) {
            if ($data['status'] === 'closed' && $task->status !== 'closed') {
                $data['closed_at'] = now();
            } elseif ($data['status'] !== 'closed') {
                $data['closed_at'] = null;
            }
        }

        $task->update($data);

        // sync assignees and email newly added ones
        if ($request->has('assignees')) {
            $oldAssigneeIds = $task->assignees->pluck('id')->toArray();
            $newAssigneeIds = $request->assignees;
            $task->assignees()->sync($newAssigneeIds);

            $task->load('assignees');
            $addedAssigneeIds = array_diff($newAssigneeIds, $oldAssigneeIds);
            foreach ($task->assignees->whereIn('id', $addedAssigneeIds) as $assignee) {
                Mail::to($assignee->email)->send(new TaskAssigned($task, $assignee));
            }
        }

        // sync supporters and email newly added ones
        if ($request->has('supporters')) {
            $oldSupporterIds = $task->supporters->pluck('id')->toArray();
            $newSupporterIds = $request->supporters;
            $task->supporters()->sync($newSupporterIds);

            $task->load('supporters');
            $addedSupporterIds = array_diff($newSupporterIds, $oldSupporterIds);
            $assigneeNames = $task->assignees->pluck('name')->join(', ');
            foreach ($task->supporters->whereIn('id', $addedSupporterIds) as $supporter) {
                Mail::to($supporter->email)->send(new TaskAssigned($task, $supporter, true, $assigneeNames));
            }
        }

        return response()->json(
            $task->load(['creator', 'assignees', 'supporters'])
        );
    }

    // DELETE /api/tasks/{id} — delete a task
    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        $task = Task::findOrFail($id);

        // only admin or task creator can delete
        if (!$user->isAdmin() && $task->created_by !== $user->id) {
            return response()->json([
                'message' => 'You do not have permission to delete this task.'
            ], 403);
        }

        // delete the whole task attachments folder
        Storage::disk('public')->deleteDirectory('attachments/' . $id);

        $task->delete();

        return response()->json([
            'message' => 'Task deleted successfully.'
        ]);
    }
}
