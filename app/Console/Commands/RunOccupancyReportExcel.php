<?php

namespace App\Console\Commands;

use App\Models\Employee;
use App\Models\RunningApps;
use App\Models\AppCategoriesTeam;
use App\Models\RequestApproval;
use App\Models\OccupancyError;

use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class RunOccupancyReportExcel extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:occupancy-report-excel {date?} {empid?}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send employee productivity to sesame API';

    /**
     * Execute the console command.
     */
    public function handle()
    {        
        $date = $this->argument('date');
        $empid = $this->argument('empid');
        $dateystrdy = Carbon::now()->subDay();
        $datetoday = Carbon::now();
        if($date)
        {
            $dateystrdy = Carbon::parse($date)->subDay();
            $datetoday = Carbon::parse($date);
        }

        $employees = Employee::where('team_id', '!=', 0)
                ->get();
        if($empid)
        {
            $employees = Employee::where('team_id', '!=', 0)->where('employee_id', $empid)
                ->get();
        }
        
        try {
            
            $categories = AppCategoriesTeam::all();

            $filename = "occupancy_report_{$dateystrdy->toDateString()}.csv";
            $filePath = storage_path('app/' . $filename);
            $handle = fopen($filePath, 'w');
            
            fputcsv($handle, ['EmpId', 'Firstname', 'Lastname', 'Team', 'Date', 'Productive', 'Neutral', 'Unproductive', 'MeetingNoFile']);

            foreach ($employees as $employee) {
                
                $teamid = $employee->team_id;
                $emp = $employee->id;

                $sessions = RunningApps::where(function ($query) use ($dateystrdy, $datetoday, $emp) {
                    $query->where('date', $dateystrdy->toDateString())
                         ->where('time', '>=', '03:00:00')
                         ->where('userid', $emp)
                         ->orderBy('time', 'asc');
                })
                ->orWhere(function ($query) use ($dateystrdy, $datetoday, $emp) {
                    $query->where('date', $datetoday->toDateString())
                          ->where('time', '<', '03:00:00')
                          ->where('userid', $emp)
                          ->orderBy('time', 'asc');
                })
                ->get();
 
                // $this->info('Count: ' . count($sessions));

                $productiveDuration = 0;
                $unproductiveDuration = 0;
                $neutralDuration = 0;
                
                if (count($sessions) > 0) {
                    // $this->info('First Name: ' . $employee->first_name . ' -- Team ID: ' . $employee->team_id);

                    // Step 1: Calculate productive Appss 
                    $firstTime = $sessions->first()->time;
                    $lastEndTime = $sessions->last()->end_time;

                    $categoryMapping = $categories->pluck('is_productive', 'id')->toArray();                    

                    foreach ($sessions as $session) {
                        if (isset($categoryMapping[$session->category_id])) {
                            $isProductive = $categoryMapping[$session->category_id];
                            
                            // $this->info('Date: ' . $session->date . ' ' . $session->time . ' ' . $session->userid);

                            if ($isProductive == 0) {
                                $unproductiveDuration += $session->duration;
                            } elseif ($isProductive == 1) {
                                $productiveDuration += $session->duration;
                            } elseif ($isProductive == 2) {
                                $neutralDuration += $session->duration;
                            }
                        }
                    }                    

                    $no_files_meeting_duration = RequestApproval::where('userid', $employee->id)
                        ->where('status', 'Approved')
                        ->where('date', $dateystrdy->toDateString())
                        ->sum('duration');
                
                    $productiveDuration += $no_files_meeting_duration;


                    $data = [
                        'EmpId' => $employee->employee_id,
                        'Firstname' => $employee->first_name,
                        'Lastname' => $employee->last_name,
                        'Team' => $employee->team->name,
                        'Date' => $dateystrdy->toDateString(),
                        'Productive' => gmdate("H:i:s", $productiveDuration + $neutralDuration),
                        'Neutral' => gmdate("H:i:s", $neutralDuration),
                        'Unproductive' => gmdate("H:i:s", $unproductiveDuration),
                        'MeetingNoFile' => gmdate("H:i:s", $no_files_meeting_duration)
                    ];

                    fputcsv($handle, $data);
                    print(json_encode($data) . "\n");
                }                
            }
            fclose($handle);
            $this->info("CSV exported successfully to: storage/app/{$filename}");
        } catch (\Throwable $th) {
            throw $th;
            $this->info($th->getMessage());
        }

        return Command::SUCCESS;
    }
}
