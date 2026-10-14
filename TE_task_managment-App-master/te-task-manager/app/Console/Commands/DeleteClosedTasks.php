<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Task;
use Illuminate\Support\Facades\Storage;
use Carbon\Carbon;

class DeleteClosedTasks extends Command
{
    protected $signature = 'tasks:delete-closed';

    protected $description = 'Delete closed tasks that have been closed for more than 1 day';

    public function handle()
    {
        $cutoff = Carbon::now()->subDays(1);

        $tasks = Task::where('status', 'closed')
            ->whereNotNull('closed_at')
            ->where('closed_at', '<=', $cutoff)
            ->get();

        foreach ($tasks as $task) {
            Storage::disk('public')->deleteDirectory('attachments/' . $task->id);
            $task->delete();
        }

        $this->info("Deleted {$tasks->count()} closed tasks.");
    }
}