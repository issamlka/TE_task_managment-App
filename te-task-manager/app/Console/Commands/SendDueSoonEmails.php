<?php

namespace App\Console\Commands;

use App\Mail\TaskDueSoon;
use App\Models\Task;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class SendDueSoonEmails extends Command
{
    protected $signature   = 'tasks:due-soon';
    protected $description = 'Send warning emails for tasks due in 2 days';

    public function handle()
    {
        $targetDate = Carbon::today()->addDays(1)->toDateString();

        $tasks = Task::with(['assignees', 'supporters'])
            ->whereDate('due_date', $targetDate)
            ->where('status', '!=', 'closed')
            ->get();

        foreach ($tasks as $task) {
            // notify assignees
            foreach ($task->assignees as $user) {
                Mail::to($user->email)->send(new TaskDueSoon($task, $user));
            }
            // notify supporters
            foreach ($task->supporters as $user) {
                Mail::to($user->email)->send(new TaskDueSoon($task, $user));
            }
        }

        $this->info('Due soon emails sent for ' . $tasks->count() . ' tasks.');
    }
}
