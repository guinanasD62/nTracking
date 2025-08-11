<?php

namespace App\Console\Commands;

use App\Http\Controllers\Api\EmployeeController;
use Illuminate\Console\Command;
use App\Models\RunningApps;
use App\Models\TempTaskrunning;
use App\Models\TrackRecords;

use Carbon\Carbon;

class FixRecord extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:fix-record {userid} {date1}';
    // php artisan app:fix-record 16 2025-01-08

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Command description';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $userid = $this->argument('userid');
        $date1 = $this->argument('date1');
    
        $this->info("Argument: $userid $date1");
    
        // Your custom logic here


        $sessions = RunningApps::where('userid', $userid)
                  ->where('date', $date1)
                  ->orderBy('time', 'asc')
                  ->get();

        $totalDuration = $sessions->sum('duration');
        $totalDurationFormatted = gmdate('H:i:s', $totalDuration);
        $previousEndTime = null; // Variable to store the previous session's end_time
        $this->info("Total duration: " . $totalDurationFormatted);
       
        if ($totalDuration < 30600) {
            foreach ($sessions as $session) {
                if ($previousEndTime !== null) {
                    // Calculate the difference in seconds
                    $timeDifference = strtotime($session->time) - strtotime($previousEndTime);
            
                    // Do something with $timeDifference, e.g., log or save it
                    if ($timeDifference > 20)
                    {
                        $this->info("ID: " . $session->id . " " . substr($session->description, 0, 20) . "... Time: " . $previousEndTime . " - " . $session->time . " Time difference: " . $timeDifference . " seconds");
                        
                        $session->time = $previousEndTime;
                        $session->duration = $timeDifference;
                        $session->save();
                    // echo "Time difference: " . $timeDifference . " seconds\n";
                    }
                }
            
                // Update the $previousEndTime for the next iteration
                $previousEndTime = $session->end_time;
            }
        }
        else
        {
            $this->info("Nothing to fix, above the required utilization hours of 8:30:00");
        }
    
        return Command::SUCCESS; // Or Command::FAILURE for failure
    }
}
