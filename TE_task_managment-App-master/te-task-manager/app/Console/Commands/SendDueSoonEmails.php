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
        $tasks = Task::with(['assignees', 'supporters'])
            ->whereBetween('due_date', [
                Carbon::today()->toDateString(),
                Carbon::today()->addDays(2)->toDateString(),
            ])
            ->where('status', '!=', 'closed')
            ->get();

        foreach ($tasks as $task) {
            foreach ($task->assignees as $user) {
                Mail::to($user->email)->send(new TaskDueSoon($task, $user));
            }
            foreach ($task->supporters as $user) {
                Mail::to($user->email)->send(new TaskDueSoon($task, $user));
            }
        }

        $this->info('Due soon emails sent for ' . $tasks->count() . ' tasks.');
    }
}
