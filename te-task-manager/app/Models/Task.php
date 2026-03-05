<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Models\TaskAttachment;

class Task extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'ticket_id',
        'shift',
        'debut_date',
        'end_date',
        'due_date',
        'priority',
        'status',
        'resolution',
        'comment',
        'closed_at',
        'created_by',
    ];

    protected $casts = [
        'debut_date' => 'date',
        'end_date'   => 'date',
        'due_date'   => 'date',
    ];

    // 👇 the user who created the task
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // 👇 users assigned to this task
    public function assignees()
    {
        return $this->belongsToMany(User::class, 'task_user');
    }

    // 👇 users supporting this task
    public function supporters()
    {
        return $this->belongsToMany(User::class, 'task_support');
    }

    // 👇 attachments for this task
    public function attachments()
    {
        return $this->hasMany(TaskAttachment::class);
    }
}
