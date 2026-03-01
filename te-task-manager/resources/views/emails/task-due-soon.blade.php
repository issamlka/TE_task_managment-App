
<!DOCTYPE html>
<html>
<head>
    <style>
    body { font-family: Arial, sans-serif; background: #f3f4f6; padding: 20px; }
    .card { background: #ffffff; padding: 30px; border-radius: 8px; max-width: 600px; margin: 0 auto; }
    .title { color: #d97706; font-size: 22px; margin-bottom: 10px; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 13px; font-weight: bold; }
    .high { background: #fee2e2; color: #dc2626; }
    .medium { background: #fef3c7; color: #d97706; }
    .low { background: #dcfce7; color: #16a34a; }
    .footer { margin-top: 20px; color: #6b7280; font-size: 13px; }
</style>
</head>
<body>
    <div class="card">
        <p class="title">⚠️ Task Due Ends in 2 Days</p>
        <p>Hello <strong>{{ $user->name }}</strong>,</p>
        <p>The following task is due in <strong>2 days</strong>:</p>

        <table style="width:100%; border-collapse:collapse; margin: 15px 0;">
            <tr>
                <td style="padding:8px; color:#6b7280; width:40%;">Title</td>
                <td style="padding:8px; font-weight:bold;">{{ $task->title }}</td>
            </tr>
            <tr style="background:#f9fafb;">
                <td style="padding:8px; color:#6b7280;">Ticket ID</td>
                <td style="padding:8px;">{{ $task->ticket_id }}</td>
            </tr>
            <tr>
                <td style="padding:8px; color:#6b7280;">Priority</td>
                <td style="padding:8px;">
                    <span class="badge {{ $task->priority }}">{{ ucfirst($task->priority) }}</span>
                </td>
            </tr>
            <tr>
                <td style="padding:8px; color:#6b7280;">Status</td>
                <td style="padding:8px;">{{ ucfirst($task->status) }}</td>
            </tr>
            <tr style="background:#f9fafb;">
    <td style="padding:8px; color:#6b7280;">Comment</td>
    <td style="padding:8px;">{{ $task->comment ?? '—' }}</td>
</tr>
            <tr style="background:#f9fafb;">
                <td style="padding:8px; color:#6b7280;">Due Date</td>
                <td style="padding:8px; color:#dc2626; font-weight:bold;">
                    {{ \Carbon\Carbon::parse($task->due_date)->format('M d, Y') }}
                </td>
            </tr>
        </table>

        <p class="footer">This is an automated notification from <strong>TE Task Manager</strong>.</p>
    </div>
</body>
</html>