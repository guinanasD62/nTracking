<?php

namespace App\Console\Commands;

use App\Http\Controllers\Api\EmployeeController;
use Illuminate\Console\Command;
use App\Models\RunningApps;
use App\Models\TempTaskrunning;
use App\Models\TrackRecords;

use Carbon\Carbon;

class CopyRecord extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:copy-record {userid} {argument1} {argument2}';
    // php artisan app:copy-record 1 2024-12-12 2024-12-13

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
        $argument1 = $this->argument('argument1');
        $argument2 = $this->argument('argument2');
    
        $this->info("Argument: $argument1 $argument2");
    
        // Your custom logic here

        $attendance = TrackRecords::where('datein', $argument2)
                    ->where('userid', $userid)
                    ->first();
        
        if ($attendance)
        {
            $taskid = $attendance->id;
        }
        else
        {
            $addattendance = new TrackRecords();
            $addattendance->userid = $userid;
            $addattendance->timein = "07:12:12";
            $addattendance->datein = $argument2;
            $addattendance->save();
        }

        $attendance = TrackRecords::where('datein', $argument2)
                    ->where('userid', $userid)
                    ->first();

        $sessions = RunningApps::where('userid', $userid)
                  ->where('date', $argument1)
                  ->orderBy('time', 'asc')
                  ->get();
        
        foreach ($sessions as $session) {
            $copyRecord = new TempTaskrunning();
            $copyRecord->userid = $userid;
            $copyRecord->taskid = $attendance->id;
            $copyRecord->description = $session->description;
            $copyRecord->date = $argument2;
            $copyRecord->time = $session->time;
            $copyRecord->status = $session->status;
            $copyRecord->category_id = $session->category_id;
            $copyRecord->end_time = $session->end_time;
            $copyRecord->platform = $session->platform;
            $copyRecord->type = $session->type;
            $copyRecord->save();

            $this->info("Adding record: $session->time - $session->endtime :: $session->description");
        }
    
        return Command::SUCCESS; // Or Command::FAILURE for failure
    }
}
