<?php

namespace App\Console\Commands;

use App\Http\Controllers\Api\EmployeeController;
use Illuminate\Console\Command;
use App\Models\Employee;
use App\Models\RunningApps;
use App\Models\Team;
use App\Models\TrackRecords;
use App\Models\AnalyticsHourlyApps;

use Carbon\Carbon;

class RunAnalyticsHourlyAppsTeam extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:run-analytics-hourly-apps-team';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Runnings Analytics for hourly apps';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        try {
            $dateystrdy = Carbon::now()->subDay();

            $employees = Employee::where('team_id', '!=', 0)
                ->get()
                ->groupBy('team_id')
                ->map(function ($group) {
                    return $group->pluck('id');
                });
            
            $employeesArray = $employees->toArray();

            foreach ($employees as $teamId => $employeeIds) {
                echo "Team ID: $teamId\n";
                
                $sessions = RunningApps::where('date', $dateystrdy->toDateString())
                    ->whereIn('userid', $employeeIds)
                    ->get();

                $this->info('Count: ' . count($sessions));

                if (count($sessions) > 0) {
                    $this->info('Team ID: ' . $teamId);

                    for ($hour = 0; $hour < 24; $hour++) {

                        // Step 1: Calculate total durations for each category
                        $categoryDurations = [];
                        $startOfHour = str_pad($hour, 2, '0', STR_PAD_LEFT) . ':00:00';  // e.g., "00:00:00"
                        $endOfHour = str_pad($hour + 1, 2, '0', STR_PAD_LEFT) . ':00:00';    // e.g., "01:00:00"
                        
                        foreach ($sessions as $session) {
                            // Check if the session time is within the current hour's range
                            if ($session->time >= $startOfHour && $session->time < $endOfHour) {
                                if (!isset($categoryDurations[$session->category_id])) {
                                    $categoryDurations[$session->category_id] = 0;
                                }
                                // Add the session duration to the category duration for this hour
                                $categoryDurations[$session->category_id] += $session->duration;
                            }
                        }

                        // Step 2: Calculate the overall total duration
                        $overallTotalDuration = array_sum($categoryDurations);

                        // Step 3: Sort categories by total duration in descending order
                        arsort($categoryDurations);

                        // Step 4: Get the top 3 categories
                        $topCategories = array_slice($categoryDurations, 0, 3, true);

                        // Step 4: Display the results
                        $otherappsduration = 0;
                        $newRecord = new AnalyticsHourlyApps();
                        $newRecord->date = $dateystrdy->toDateString();
                        $newRecord->teamid = $teamId;
                        // $newRecord->userid = null;
                        $newRecord->numhour = $hour;

                        $id = 1;
                        foreach ($topCategories as $categoryId => $totalDuration) {
                            $percentage = ($totalDuration / $overallTotalDuration) * 100;
                            $otherappsduration += $totalDuration;
                            echo "Hour: " . $hour . " Category ID: $categoryId (Total Duration: $totalDuration seconds, " . round($percentage, 2) . "% of total)\n";
                            
                            if ($totalDuration > 0) {
                                $newRecord['appid' . $id] = $categoryId;
                                $newRecord['hrs' . $id] =  $totalDuration;
                                $newRecord['percent' . $id] =  round($percentage, 2);
                            }else{
                                $newRecord['appid' . $id] = 0;
                                $newRecord['hrs' . $id] =  0;
                                $newRecord['percent' . $id] = 0;
                            }
                            $id++;
                        }
                        $newRecord->save();
                    }

                }
 
            }

        } catch (\Throwable $th) {
            //throw $th;
            $this->info($th->getMessage());
        }
        
        $this->info('Command executed successfully!');
    }
}
