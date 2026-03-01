<?php

namespace App\Mail;

use Illuminate\Contracts\Queue\ShouldQueue;
use App\Models\Task;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class TaskAssigned extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public Task $task;
    public User $assignee;
    public bool $isSupporter;
    public string $assigneeNames;

    public function __construct(Task $task, User $assignee, bool $isSupporter = false, string $assigneeNames = '')
    {
        $this->task = $task;
        $this->assignee = $assignee;
        $this->isSupporter = $isSupporter;
        $this->assigneeNames = $assigneeNames;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'New Task Assigned: ' . $this->task->title,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.task-assigned',
        );
    }
}
