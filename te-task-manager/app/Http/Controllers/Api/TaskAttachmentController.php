<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TaskAttachment;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class TaskAttachmentController extends Controller
{
    public function store(Request $request, $taskId)
    {
        $request->validate([
            'file' => 'required|file|max:10240',
        ]);

        $file = $request->file('file');
        $fileName = $file->getClientOriginalName();
        $filePath = $file->store("attachments/{$taskId}", 'public');

        $attachment = TaskAttachment::create([
            'task_id'     => $taskId,
            'uploaded_by' => $request->user()->id,
            'file_name'   => $fileName,
            'file_path'   => $filePath,
            'file_type'   => $file->getMimeType(),
            'file_size'   => $file->getSize(),
        ]);

        return response()->json($attachment, 201);
    }

    public function destroy($id)
    {
        $attachment = TaskAttachment::findOrFail($id);
        Storage::disk('public')->delete($attachment->file_path);
        $attachment->delete();

        return response()->json(['message' => 'Attachment deleted.']);
    }

    public function download($id)
    {
        $attachment = TaskAttachment::findOrFail($id);
        $path = storage_path('app/public/' . $attachment->file_path);

        if (!file_exists($path)) {
            return response()->json(['message' => 'File not found.'], 404);
        }

        return response()->download($path, $attachment->file_name);
    }
}
