<?php

namespace App\Console\Commands;

use App\Models\Employee;
use App\Models\RunningApps;
use App\Models\AppCategoriesTeam;
use App\Models\RequestApproval;
use App\Models\ExtractTrackingData;
use Carbon\Carbon;
use Illuminate\Console\Command;

class RunOccupancyReportExcelMonthly extends Command
{
    protected $signature = 'app:occupancy-report-excel-monthly {month?}';

    protected $description = 'Generate monthly productivity report with per-day productive columns only';

    public function handle()
    {
        $monthArg = $this->argument('month');
        $month = $monthArg ? Carbon::parse($monthArg) : Carbon::now();

        $startDate = $month->copy()->startOfMonth();
        $endDate = $month->copy()->endOfMonth();

        $days = [];
        for ($date = $startDate->copy(); $date->lte($endDate); $date->addDay()) {
            $days[] = $date->format('Y-m-d');
        }

        $employees = Employee::where('team_id', '!=', 0)->get();
        $categories = AppCategoriesTeam::pluck('is_productive', 'id');

        $filename = "productivity_report_{$month->format('Y_m')}.csv";
        $filePath = storage_path('app/' . $filename);
        $handle = fopen($filePath, 'w');

        // CSV header
        $header = ['EmpId', 'Firstname', 'Lastname', 'Team'];
        foreach ($days as $day) {
            $header[] = $day;
        }
        fputcsv($handle, $header);

        foreach ($employees as $employee) {
            $row = [
                $employee->employee_id,
                $employee->first_name,
                $employee->last_name,
                $employee->team->name,
            ];

            foreach ($days as $day) {
                $current = Carbon::parse($day);
                $next = $current->copy()->addDay();

                // First range: current day from 03:00:00 to 23:59:59
                $sessions1 = RunningApps::where('userid', $employee->id)
                    ->where('date', $current->toDateString())
                    ->where('time', '>=', '03:00:00')
                    ->get();

                // Second range: next day from 00:00:00 to 02:59:59
                $sessions2 = RunningApps::where('userid', $employee->id)
                    ->where('date', $next->toDateString())
                    ->where('time', '<', '03:00:00')
                    ->get();

                $sessions = $sessions1->merge($sessions2);

                $productive = 0;
                $productiveDuration = 0;
                $neutralDuration = 0;
                $unproductiveDuration = 0;
                $firstTime = $sessions->isNotEmpty() ? $sessions->first()->time : null;
                $lastEndTime = $sessions->isNotEmpty() ? $sessions->last()->end_time : null;


                foreach ($sessions as $session) {
                    $category = $categories[$session->category_id] ?? null;
                    if ($category != 0) {
                        $productive += $session->duration;
                    }

                    if ($category === 2) {
                        $neutralDuration += $session->duration;
                    }elseif ($category === 0) {
                        $unproductiveDuration += $session->duration;
                    }elseif ($category === 1) {
                        $productiveDuration += $session->duration;
                    }

                }

                $meeting_duration = RequestApproval::where('userid', $employee->id)
                    ->where('status', 'Approved')
                    ->where('description', 'OM')
                    ->whereDate('date', $day)
                    ->sum('duration');

                $no_files_duration = RequestApproval::where('userid', $employee->id)
                    ->where('status', 'Approved')
                    ->where('description', 'NF')
                    ->whereDate('date', $day)
                    ->sum('duration');


                $productive += $meeting_duration;
                $productive += $no_files_duration;


                $row[] = gmdate("H:i:s", $productive);

                // Added to save changes in extract_tracking_data
                $extractTracking = ExtractTrackingData::where('employee_id', $employee->id)
                    ->where('date', $day)
                    ->orderBy('id', 'desc')
                    ->first();
                $this->info("Processed: {$day} - {$employee->first_name}, productive duration: {$productiveDuration}");

                if ($extractTracking && $firstTime !== null && $lastEndTime !== null) {
                    // Updating record
                    $extractTracking->productive_duration = $productiveDuration;
                    $extractTracking->unproductive_duration = $unproductiveDuration;
                    $extractTracking->neutral_duration = $neutralDuration;
                    $extractTracking->meeting_duration = $meeting_duration;
                    $extractTracking->nofile_duration = $no_files_duration;
                    $extractTracking->time_in = $firstTime;
                    $extractTracking->time_out = $lastEndTime;
                    $extractTracking->save();
                } elseif ($productiveDuration > 0 || $neutralDuration > 0 || $unproductiveDuration > 0) {
                    // Adding record
                    $newRecord = new ExtractTrackingData();
                    $newRecord->user_id = 1;
                    $newRecord->report_id = 100;
                    $newRecord->employee_id = $employee->id;
                    $newRecord->productive_duration = $productiveDuration;
                    $newRecord->unproductive_duration = $unproductiveDuration;
                    $newRecord->neutral_duration = $neutralDuration;
                    $newRecord->meeting_duration = $meeting_duration;
                    $newRecord->nofile_duration = $no_files_duration;
                    $newRecord->date = $current->toDateString();
                    $newRecord->time_in = $firstTime;
                    $newRecord->time_out = $lastEndTime;
                    $newRecord->save();
                }
            }

            fputcsv($handle, $row);
        }

        fclose($handle);
        $this->info("Monthly productivity CSV exported: storage/app/{$filename}");

        return Command::SUCCESS;
    }
}