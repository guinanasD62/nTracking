<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;
use App\Mail\TestEmail;

class SendTestEmail extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'email:send-test 
                            {to : Recipient email address}
                            {--subject=Test Email : Email subject}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send a test email via SMTP';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $to = $this->argument('to');
        $subject = $this->option('subject');
        $message = "<html>

<head>
    <style>
        table,
        th,
        td {
            border: 1px solid black;
            border-collapse: collapse;
        }

        th,
        td {
            padding: 5px;
            text-align: left;
        }

        table#t01 {
            width: 100%;
            background-color: #f2f2d1;
        }
    </style>
</head>

<body>
    <table id=\"t01\">
        <tr>
            <td>Jerol</td>
            <td>8.9</td>
        </tr>
        <tr>
            <td>Rickne</td>
            <td>8.0</td>
        </tr>
    </table>
</body>

</html>";

        try {
            Mail::to($to)->send(new TestEmail($subject, $message));
            $this->info("Test email sent successfully to {$to}");
        } catch (\Exception $e) {
            $this->error("Failed to send email: " . $e->getMessage());
        }
    }
}