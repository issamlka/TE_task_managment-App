<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; background: #f3f4f6; margin: 0; padding: 20px; }
    .card { background: #ffffff; border-radius: 8px; max-width: 520px; margin: 0 auto; padding: 32px; }
    .header { background: #f59e0b; border-radius: 6px 6px 0 0; padding: 20px 32px; margin: -32px -32px 24px; }
    .header h1 { color: #fff; margin: 0; font-size: 1.2rem; }
    .label { color: #6b7280; font-size: 0.8rem; margin: 0 0 2px; }
    .value { color: #111827; font-weight: 600; margin: 0 0 14px; }
    .badge { display: inline-block; padding: 2px 10px; border-radius: 9999px; font-size: 0.78rem; font-weight: 600; }
    .high   { background: #fee2e2; color: #dc2626; }
    .medium { background: #ffedd5; color: #ea580c; }
    .low    { background: #dcfce7; color: #16a34a; }
    .warning { background: #fffbeb; border: 1px solid #fcd34d; border-radius: 6px; padding: 12px 16px; margin-bottom: 20px; color: #92400e; font-size: 0.9rem; }
    .footer { margin-top: 24px; font-size: 0.8rem; color: #9ca3af; border-top: 1px solid #e5e7eb; padding-top: 16px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>⏰ Task Due Soon</h1>
    </div>

    <p style="color:#374151; margin:0 0 16px;">Hi <strong>{{ $user->name }}</strong>,</p>

    <div class="warning">
      ⚠️ The following task is due within <strong>2 days</strong>. Please make sure it is completed on time.
    </div>

    <p class="label">Title</p>
    <p class="value">{{ $task->title }}</p>

    @if($task->ticket_id)
      <p class="label">Ticket ID</p>
      <p class="value">{{ $task->ticket_id }}</p>
    @endif

    <p class="label">Due Date</p>
    <p class="value" style="color:#dc2626;">{{ \Carbon\Carbon::parse($task->due_date)->format('d M Y') }}</p>

    <p class="label">Priority</p>
    <p class="value">
      <span class="badge {{ $task->priority }}">{{ ucfirst($task->priority) }}</span>
    </p>

    <p class="label">Status</p>
    <p class="value">{{ ucfirst($task->status) }}</p>

    <div class="footer">This is an automated reminder from TE Task Manager.</div>
  </div>
</body>
</html>
