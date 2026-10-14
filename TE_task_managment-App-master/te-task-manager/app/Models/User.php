<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;  // 👈 add this

class User extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role', // 👈 added
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];

    // 👇 helper methods to check role easily
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isUser(): bool
    {
        return $this->role === 'user';
    }

    // 👇 tasks this user created
    public function createdTasks()
    {
        return $this->hasMany(Task::class, 'created_by');
    }

    // 👇 tasks this user is assigned to
    public function assignedTasks()
    {
        return $this->belongsToMany(Task::class, 'task_user');
    }

    // 👇 tasks this user is supporting
    public function supportingTasks()
    {
        return $this->belongsToMany(Task::class, 'task_support');
    }
}
