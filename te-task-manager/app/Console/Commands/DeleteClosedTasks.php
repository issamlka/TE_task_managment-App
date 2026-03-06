<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Task;
use Illuminate\Support\Facades\Storage;
use Carbon\Carbon;

class DeleteClosedTasks extends Command
{
    protected $signature   = 'tasks:delete-closed';
    protected $description = 'Delete closed tasks that have been closed for more than 7 days';

    public function handle()
    {
        $tasks = Task::where('status', 'closed')
            ->where('closed_at', '<=', Carbon::now()->subDays(1))
            ->get();

        foreach ($tasks as $task) {
            Storage::disk('public')->deleteDirectory('attachments/' . $task->id);
            $task->delete();
        }

        $this->info("Deleted {$tasks->count()} closed tasks.");
    }
}
