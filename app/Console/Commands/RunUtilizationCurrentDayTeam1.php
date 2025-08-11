<?php

namespace App\Console\Commands;

use App\Http\Controllers\Api\EmployeeController;
use Illuminate\Console\Command;
use App\Models\Employee;
use App\Models\RunningApps;
use App\Models\AppCategoriesTeam;
use App\Models\ExtractTrackingData;
use App\Models\RequestApproval;
use App\Models\User;
use App\Models\ManagerTeam;
use App\Models\Images;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\DB;
use App\Mail\TestEmail;

use Carbon\Carbon;

class RunUtilizationCurrentDayTeam1 extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:run-utilization-current-day-team1';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Running Utilization Calculation for Team 1';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        try {

            $users = User::all();
            // $users = User::where('id', 76)->get();
            $categories = AppCategoriesTeam::all();
            $teamname = "";
            $images = [];
            $imagectr = 0;

            foreach ($users as $user) {
                ManagerTeam::all();
                $managerTeams = ManagerTeam::where('manager_id', $user->id)
                          ->where('email_notif', 1)
                          ->with('team')
                          ->get();
                
                if (count($managerTeams) > 0) {
                    $this->info("Processing for {$user->name} :: {$user->email}");
                    $to = $user->email;
                    $subject = "nTrac Utilization Report :: ";
                    $datesubject = Carbon::now()->subDay()->format('Y-m-d');
                    $subject .= $datesubject;
                    $datetoday = Carbon::now()->subDays(1);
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

                        <body>";

                    foreach ($managerTeams as $managerTeam) {
                        $sc = "";
                        $teamname = $managerTeam->team->name;

                        // Start Here!!!
                        $message .= "<h1>&bull; $teamname</h1>
                            <h2>Employee Worked Hours:</h2>
                            <table id=\"t01\">
                                    <tr>
                                        <th>Name</th>
                                        <th>Utilization Hours</th>
                                        <th>Missing Hours</th>
                                    </tr>";
                        $employees = Employee::where('team_id', $managerTeam->team_id)
                            ->get();
                        
                        foreach ($employees as $employee) {
                
                            $teamid = $employee->team_id;
                            $emp = $employee->id;
                            $message .= "<tr><td>$employee->first_name $employee->last_name</td>" ;

                            $sessions = RunningApps::where('date', $datetoday->toDateString())
                                    // ->where('time', '>=', '03:00:00')
                                    ->where('userid', $emp)
                                    ->orderBy('time', 'asc')
                                    ->get();
                            
                            $productiveDuration = 0;
                            $unproductiveDuration = 0;
                            $neutralDuration = 0;
                            
                            if (count($sessions) > 0) {
                                // Get the first time and last time_end
                                $startTime = Carbon::createFromFormat('H:i:s', $sessions->first()->time);
                                $endTime = Carbon::createFromFormat('H:i:s', $sessions->last()->end_time);
                                
                                // Calculate difference in seconds
                                $runningSeconds = $startTime->diffInSeconds($endTime);

                                // $this->info('Date: ' . $datetoday . ' First Name: ' . $employee->first_name . ' -- Running seconds: ' . $runningSeconds . " StartTime: " . $sessions->first()->time . " EndTime: " . $sessions->last()->end_time);

                                // Step 1: Calculate productive Appss 
                                $firstTime = $sessions->first()->time;
                                $lastEndTime = $sessions->last()->end_time;

                                $categoryMapping = $categories->pluck('is_productive', 'id')->toArray();

                                $no_files_meeting_durations = RequestApproval::where('userid', $emp)
                                    ->where('status', 'Approved')
                                    ->whereIn('description', ['NF', 'OM'])
                                    ->where('date', $datetoday->toDateString())
                                    ->get();

                                $valid_count = 0;

                                foreach ($sessions as $session) {
                                    if (isset($categoryMapping[$session->category_id])) {
                                        $isProductive = $categoryMapping[$session->category_id];

                                        // $this->info('Date: ' . $session->date . ' ' . $session->time . ' ' . $session->userid);
                                        if (count($no_files_meeting_durations) > 0) {
                                            foreach ($no_files_meeting_durations as $meetingornofile) {
                                                if ($session->time < $meetingornofile->start_time || $session->end_time > $meetingornofile->end_time) {
                                                    if ($isProductive == 0) {
                                                        $unproductiveDuration += $session->duration;
                                                    } elseif ($isProductive == 1) {
                                                        $productiveDuration += $session->duration;
                                                    } elseif ($isProductive == 2) {
                                                        $neutralDuration += $session->duration;
                                                    }
                                                    $valid_count++;
                                                }
                                            }
                                        } else {
                                            if ($isProductive == 0) {
                                                $unproductiveDuration += $session->duration;
                                            } elseif ($isProductive == 1) {
                                                $productiveDuration += $session->duration;
                                            } elseif ($isProductive == 2) {
                                                $neutralDuration += $session->duration;
                                            }
                                            $valid_count++;
                                        }
                                    }
                                }

                                $meeting_duration = $no_files_meeting_durations->where('description', 'OM')->sum('duration');
                                $no_files_duration = $no_files_meeting_durations->where('description', 'NF')->sum('duration');
                                $productiveDuration += ($no_files_duration + $meeting_duration);

                                #$this->info('Count: ' . count($sessions) . ' Name: ' . $employee->first_name . ' Prod: ' . $productiveDuration . ' UnProd: ' . $unproductiveDuration . ' Neut: ' . $neutralDuration);
                                $extractTracking = ExtractTrackingData::where('employee_id', $employee->id)
                                    ->where('date', $datetoday->toDateString())
                                    ->orderBy('id', 'desc')
                                    ->first();
                                $utilzationduration = $productiveDuration + $neutralDuration;
                                $seconds = $utilzationduration;
                                $hours = floor($seconds / 3600);
                                $minutes = floor(($seconds % 3600) / 60);

                                // Format as "Xh Ym"
                                $formattedDuration = sprintf('%dh %dm', $hours, $minutes);

                                // Or for more precise formatting:
                                if ($hours > 0) {
                                    $formattedDuration = sprintf('%dh %dm', $hours, $minutes);
                                } else {
                                    $formattedDuration = sprintf('%dm', $minutes);
                                }

                                // Format the total seconds into hours and minutes
                                $hours_running = floor($runningSeconds / 3600);
                                $minutes_running = floor(($runningSeconds % 3600) / 60);
                                $formatted_running_duration = sprintf('%dh %dm', $hours_running, $minutes_running);

                                $missing_duration = 28800 - $utilzationduration;
                                if ($missing_duration < 0) {
                                    $missing_duration = 0;
                                }
                                $hours_missing = floor($missing_duration / 3600);
                                $minutes_missing = floor(($missing_duration % 3600) / 60);
                                $formatted_missing_duration = sprintf('%dh %dm', $hours_missing, $minutes_missing);


                                // $message .= "<td>$formatted_running_duration</td>";
                                $message .= "<td>$formattedDuration</td>";
                                $message .= "<td>$formatted_missing_duration</td></tr>";
                                
                                // if ($extractTracking) {
                                //     $extractTracking->productive_duration = $productiveDuration;
                                //     $extractTracking->unproductive_duration = $unproductiveDuration;
                                //     $extractTracking->neutral_duration = $neutralDuration;
                                //     $extractTracking->meeting_duration = $meeting_duration;
                                //     $extractTracking->nofile_duration = $no_files_duration;
                                //     $extractTracking->time_in = $firstTime;
                                //     $extractTracking->time_out = $lastEndTime;
                                //     $extractTracking->save();
                                //     // $this->info('Updating record');
                                // }else{
                                //     $newRecord = new ExtractTrackingData();
                                //     $newRecord->user_id = $employee->team_id;
                                //     $newRecord->report_id = 100;
                                //     $newRecord->employee_id = $employee->id;
                                //     $newRecord->productive_duration = $productiveDuration;
                                //     $newRecord->unproductive_duration = $unproductiveDuration;
                                //     $newRecord->neutral_duration = $neutralDuration;
                                //     $newRecord->meeting_duration = $meeting_duration;
                                //     $newRecord->nofile_duration = $no_files_duration;
                                //     $newRecord->date = $datetoday->toDateString();
                                //     $newRecord->time_in = $firstTime;
                                //     $newRecord->time_out = $lastEndTime;
                                //     $newRecord->save();
                                //     // $this->info('Adding record');
                                // }
                            }
                            else {
                                $message .= "<td>--:--</td>";
                                $message .= "<td>--:--</td></tr>";

                            }

                            $start = $datetoday->copy()->startOfDay();
                            $end = $datetoday->copy()->endOfDay();

                            $screenshots = Images::whereBetween('created_at', [$start, $end])
                                    ->where('userid', $emp)
                                    ->where('type', 'SC')
                                    ->orderBy('created_at', 'asc')
                                    ->get();
                            
                            // $this->info("Name: " . $employee->first_name . "Count: " . count($screenshots));
                            if (count($screenshots) > 0) {
                                $sc .= "<tr><td> $employee->first_name $employee->last_name </td><td>";
                                // if ($employee->first_name === 'Diana Rose') {
                                    foreach ($screenshots as $screenshot) {
                                       // For Windows testing
                                        // $image = $screenshot->images;
                                        // $image = str_replace("/", "\\resized\\", $image);

                                        // For Linux testing
                                        $image = $screenshot->images;
                                        $image = str_replace("images/", "storage/images/resized/", $image);

                                        $images[] = public_path($image);
                                        // $this->info("Results: " . $image);

                                        $sc .= "<a href=\"https://10.0.0.198/storage/$screenshot->images\" target=\"_blank\"><img src=\"cid:image$imagectr\"/></a> &nbsp; ";
                                        #$this->info("Results: " . $sc);
                                        $imagectr++;
                                    }
                                // }
                                $sc .= "</td></tr>";

                            }
                        }
                        $message .= "</table>";

                        $apps_usage = DB::table('tbl_analytics_apps_usage AS apps')
                            ->leftJoin('tblapp_categories_team AS t1', 'apps.appid1', '=', 't1.id')
                            ->leftJoin('tblapp_categories_team AS t2', 'apps.appid2', '=', 't2.id')
                            ->leftJoin('tblapp_categories_team AS t3', 'apps.appid3', '=', 't3.id')
                            ->leftJoin('tblapp_categories_team AS t4', 'apps.appid4', '=', 't4.id')
                            ->leftJoin('tblapp_categories_team AS t5', 'apps.appid5', '=', 't5.id')
                            ->where('apps.date', $datetoday->toDateString())
                            ->where('apps.teamid', $managerTeam->team_id)
                            ->select([
                                'apps.*',
                                't1.header_name AS header_name1',
                                't2.header_name AS header_name2',
                                't3.header_name AS header_name3',
                                't4.header_name AS header_name4',
                                't5.header_name AS header_name5',
                                DB::raw("CONCAT(FLOOR(apps.hrs1 / 3600), 'h ', FLOOR((apps.hrs1 % 3600) / 60), 'm') AS hrs1_formatted"),
                                DB::raw("CONCAT(FLOOR(apps.hrs2 / 3600), 'h ', FLOOR((apps.hrs2 % 3600) / 60), 'm') AS hrs2_formatted"),
                                DB::raw("CONCAT(FLOOR(apps.hrs3 / 3600), 'h ', FLOOR((apps.hrs3 % 3600) / 60), 'm') AS hrs3_formatted"),
                                DB::raw("CONCAT(FLOOR(apps.hrs4 / 3600), 'h ', FLOOR((apps.hrs4 % 3600) / 60), 'm') AS hrs4_formatted"),
                                DB::raw("CONCAT(FLOOR(apps.hrs5 / 3600), 'h ', FLOOR((apps.hrs5 % 3600) / 60), 'm') AS hrs5_formatted"),
                            ])
                            ->orderBy('apps.id', 'desc')
                            ->first();

                        if ($apps_usage) {

                            $message .= "<h2>Top 5 Applications Used</h2>
                                <table id=\"t01\">
                                    <tr>
                                        <th>Apps</th>
                                        <th>Total Duration</th>
                                        <th>Percentage</th>
                                    </tr>
                                    <tr>
                                        <td>$apps_usage->header_name1</td>
                                        <td>$apps_usage->hrs1_formatted</td>
                                        <td>$apps_usage->percent1%</td>
                                    </tr>
                                    <tr>
                                        <td>$apps_usage->header_name2</td>
                                        <td>$apps_usage->hrs2_formatted</td>
                                        <td>$apps_usage->percent2%</td>
                                    </tr>
                                    <tr>
                                        <td>$apps_usage->header_name3</td>
                                        <td>$apps_usage->hrs3_formatted</td>
                                        <td>$apps_usage->percent3%</td>
                                    </tr>
                                    <tr>
                                        <td>$apps_usage->header_name4</td>
                                        <td>$apps_usage->hrs4_formatted</td>
                                        <td>$apps_usage->percent4%</td>
                                    </tr>
                                    <tr>
                                        <td>$apps_usage->header_name5</td>
                                        <td>$apps_usage->hrs5_formatted</td>
                                        <td>$apps_usage->percent5%</td>
                                    </tr>
                                </table>";
                        }

                        $employeeIds = Employee::where('team_id', $managerTeam->team_id)->pluck('id');

                        $results = DB::table('tbltaskrunning AS tr')
                            ->join('accounts AS e', 'tr.userid', '=', 'e.id')
                            ->join('tblapp_categories_team AS act', 'tr.category_id', '=', 'act.id')
                            ->where('tr.date', $datetoday->toDateString())
                            ->whereIn('tr.userid', $employeeIds)
                            ->where('tr.duration', '>=', 1800)
                            ->select([
                                'tr.userid',
                                // 'e.first_name AS first_name',
                                // 'e.last_name AS last_name',
                                DB::raw("CONCAT(e.first_name, ' ', e.last_name) AS employee_name"),
                                'act.header_name AS app_name',
                                'tr.date',
                                'tr.time',
                                'tr.end_time',
                                'tr.duration',
                                'tr.status',
                                'tr.description',
                            ])
                            ->orderBy('tr.time')
                            ->get();
                        
                        if (count($results) > 0) {

                            $message .= "<h2>Single Transaction more than 30 mins.</h2>
                            <table id=\"t01\">
                            <tr>
                                <th>Name</th>
                                <th>App Name</th>
                                <th>Start Time</th>
                                <th>End Time</th>
                                <th>Duration</th>
                            </tr>";

                            foreach ($results as $result) {
                                // $this->info("Results: " . $result->employee_name . " " . $result->app_name . " " . $result->time . " " . $result->end_time . " " . $result->duration);

                                $hours_alert = floor($result->duration / 3600);
                                $minutes_alert = floor(($result->duration % 3600) / 60);
                                $formatted_alert_duration = sprintf('%dh %dm', $hours_alert, $minutes_alert);

                                $message .= "<tr>
                                <td>$result->employee_name</td>
                                <td>$result->app_name</td>
                                <td>$result->time</td>
                                <td>$result->end_time</td>
                                <td>$formatted_alert_duration</td>
                                </tr>";
                            }

                            $message .= "</table>";
                        }

                        if (!empty($sc)) {
                            $message .= "<h2>Random Screenshots</h2>
                                <table id=\"t01\">
                                <tr>
                                    <th>Name</th>
                                    <th>Screenshots</th>
                                </tr>";
                            $message .= $sc;
                            $message .= "</table>";
                        }
                        $message .= "<p/><p/><hr style=\"height:5px\">";
                    }

                    $message .= "</body></html>";

                    Mail::to($to)->send(new TestEmail($subject, $message, $images));
                    // Mail::to('rlim@novatechset.com')->send(new TestEmail($subject, $message, $images));
                    $this->info("Test email sent successfully to {$user->email}");

                }
            }

        } catch (\Throwable $th) {
            //throw $th;
            $this->info($th->getMessage());
        }
        
        $this->info('Command executed successfully!');
    }
}
