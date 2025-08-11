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

class RunAnalyticsApps extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:run-analytics-apps';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Runnings Analytics';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        try {
            $dateystrdy = Carbon::now()->subDay();

            $employees = Employee::where('team_id', '!=', 0)
                ->get();

            // $teamid = optional($employees->first())->team_id;

            foreach ($employees as $employee) {
                $sessions = RunningApps::where('date', $dateystrdy->toDateString())
                    ->where('userid', $employee->id)
                    ->get();
                $this->info('Count: ' . count($sessions));
                if (count($sessions) > 0) {
                    $this->info('First Name: ' . $employee->first_name . 'Team ID: ' . $employee->team_id);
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
                    $topCategories = array_slice($categoryDurations, 0, 4, true);

                    // Step 4: Display the results
                    $otherappsduration = 0;
                    $newRecord = new AnalyticsApps();
                    $newRecord->date = $dateystrdy->toDateString();
                    $newRecord->teamid = $employee->team_id;
                    $newRecord->userid = $employee->id;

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
                    echo "Other categories: Total Duration: $overallTotalDuration seconds, " . round((($otherappsduration - $overallTotalDuration) / $overallTotalDuration) * -100, 2) . "% of total)\n";

                    $newRecord['appid' . $id] = 0;
                    $newRecord['hrs' . $id] =  $otherappsduration;
                    $newRecord['percent' . $id] =  round((($otherappsduration - $overallTotalDuration) / $overallTotalDuration) * -100, 2);
                    if (count($topCategories) > 3) {
                        $newRecord->save();
                    }
                }

            }

            // $this->info('Date: ' . $dateystrdy->toDateString());
            // $this->info('TeamID: ' . $teamid);
            // $this->info('Total emp: ' . $total_team);
            // $this->info('Total Present: ' . $total_presnt);
            // $this->info('Total Absent: ' . $total_team - $total_presnt);
            // $this->info('Total Late: ' . $total_late);
            // $this->info('Total Early Leaves: ' . $total_early_leavers);

            // $ave_timein = $totalTimeIn / $total_presnt;
            // $ave_timein = gmdate('H:i:s', $ave_timein);
            // $ave_timeout = $totalTimeout / $total_presnt;
            // $ave_timeout = gmdate('H:i:s', $ave_timeout);
            // $ave_workedhrs = $totalworkedhrs / $total_presnt;

            // //$ave_workedhrs = gmdate('H:i:s', $ave_workedhrs);
            // $early_login = gmdate('H:i:s', $early_login);
            // $latest_logout = gmdate('H:i:s', $latest_logout);
            // $punc_rate = number_format(($total_presnt - $total_late) / $total_presnt * 100, 2);
            // $late_rate = number_format($total_late / $total_presnt * 100, 2);
            // $early_leave_rate = number_format(($total_presnt - $total_early_leavers) / $total_presnt * 100, 2);

            // $this->info('Average Time in: ' . $ave_timein);
            // $this->info('Average Time Out: ' . $ave_timeout);
            // $this->info('Average Worked Hours: ' . $ave_workedhrs);
            // $this->info('Early Login: ' . $early_login . " ($early_login_name)");
            // $this->info('Lates Logout: ' . $latest_logout . " ($latest_logout_name)");
            // $this->info('Punctuality Rate: ' . $punc_rate . " (" . $total_presnt - $total_late ." out of $total_presnt present employees were on time)");
            // $this->info('Late Arival Rate: ' . $late_rate . " (" . $total_late ." out of $total_presnt present employees were late)");
            // $this->info('Early Leavers Rate: ' . $early_leave_rate . " (" . $total_early_leavers ." out of $total_presnt present employees left early)");


            // $analytic = Analytics::where('date', $dateystrdy->toDateString())
            // ->where('teamid', $teamid)
            // ->first();

            // if ($analytic) {
            //     $analytic->total_emp = $total_team;
            //     $analytic->present_emp = $total_presnt;
            //     $analytic->absent_emp = ($total_team - $total_presnt);
            //     $analytic->late_emp = $total_late;
            //     $analytic->early_leavers_emp = $total_early_leavers;
            //     $analytic->ave_timein = $ave_timein;
            //     $analytic->ave_timeout = $ave_timeout;
            //     $analytic->ave_work_hrs = $ave_workedhrs;
            //     $analytic->early_login = $early_login;
            //     $analytic->latest_logout = $latest_logout;
            //     $analytic->punc_rate = $punc_rate;
            //     $analytic->late_arival_rate = $late_rate;
            //     $analytic->early_leavers_rate = $early_leave_rate;
            //     $analytic->save();
            // }
            // else
            // {
            //     $newRecord = new Analytics();
            //     $newRecord->date = $dateystrdy->toDateString();
            //     $newRecord->teamid = $teamid;
            //     $newRecord->total_emp = $total_team;
            //     $newRecord->present_emp = $total_presnt;
            //     $newRecord->absent_emp = ($total_team - $total_presnt);
            //     $newRecord->late_emp = $total_late;
            //     $newRecord->early_leavers_emp = $total_early_leavers;
            //     $newRecord->ave_timein = $ave_timein;
            //     $newRecord->ave_timeout = $ave_timeout;
            //     $newRecord->ave_work_hrs = $ave_workedhrs;
            //     $newRecord->early_login = $early_login;
            //     $newRecord->latest_logout = $latest_logout;
            //     $newRecord->punc_rate = $punc_rate;
            //     $newRecord->late_arival_rate = $late_rate;
            //     $newRecord->early_leavers_rate = $early_leave_rate;
            //     $newRecord->save();
            // }


        } catch (\Throwable $th) {
            //throw $th;
            $this->info($th->getMessage());
        }
        
        $this->info('Command executed successfully!');
    }
}
