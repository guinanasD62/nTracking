<?php

namespace App\Console\Commands;

use App\Http\Controllers\Api\EmployeeController;
use Illuminate\Console\Command;
use App\Models\Employee;
use App\Models\RunningApps;
use App\Models\Team;
use App\Models\TrackRecords;
use App\Models\AnalyticsApps;

use Carbon\Carbon;

class RunAnalyticsAppsTeam extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:run-analytics-apps-team';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Runnings Analytics Per Team';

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
                    // Step 1: Calculate total durations for each category
                    $categoryDurations = [];
                    foreach ($sessions as $session) {
                        if (!isset($categoryDurations[$session->category_id])) {
                            $categoryDurations[$session->category_id] = 0;
                        }
                        $categoryDurations[$session->category_id] += $session->duration;
                    }

                    // Step 2: Calculate the overall total duration
                    $overallTotalDuration = array_sum($categoryDurations);

                    // Step 3: Sort categories by total duration in descending order
                    arsort($categoryDurations);

                    // Step 4: Get the top 4 categories
                    $topCategories = array_slice($categoryDurations, 0, 5, true);

                    // Step 4: Display the results
                    $otherappsduration = 0;
                    $newRecord = new AnalyticsApps();
                    $newRecord->date = $dateystrdy->toDateString();
                    $newRecord->teamid = $teamId;
                    // $newRecord->userid = null;

                    $id = 1;
                    foreach ($topCategories as $categoryId => $totalDuration) {
                        $percentage = ($totalDuration / $overallTotalDuration) * 100;
                        $otherappsduration += $totalDuration;
                        echo "Category ID: $categoryId (Total Duration: $totalDuration seconds, " . round($percentage, 2) . "% of total)\n";

                        $newRecord['appid' . $id] = $categoryId;
                        $newRecord['hrs' . $id] =  $totalDuration;
                        $newRecord['percent' . $id] =  round($percentage, 2);

                        $id++;
                    }
                    // Other categories
                    // echo "Other categories $overallTotalDuration $otherappsduration \n";
                    // echo "Other categories: Total Duration: $overallTotalDuration seconds, " . round((($otherappsduration - $overallTotalDuration) / $overallTotalDuration) * -100, 2) . "% of total)\n";

                    // $newRecord['appid' . $id] = 0;
                    // $newRecord['hrs' . $id] =  $otherappsduration;
                    // $newRecord['percent' . $id] =  round((($otherappsduration - $overallTotalDuration) / $overallTotalDuration) * -100, 2);
                    if (count($topCategories) > 4) {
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
