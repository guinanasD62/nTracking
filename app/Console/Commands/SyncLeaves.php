<?php

namespace App\Console\Commands;

use App\Models\Employee;
use App\Models\RunningApps;
use App\Models\AppCategoriesTeam;
use App\Models\Shifts;
use App\Models\ShiftSchedule;
use App\Models\Leave;

use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

class SyncLeaves extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:sync-leaves {date?} {empid?}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Sync employee leaves to nTrac';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $zinghr_url = 'http://127.0.0.1:8000/lms/employeeleavedetails';
        $date = $this->argument('date');
        $empid = $this->argument('empid');        
        $datetoday = Carbon::now();
        $selectedDate = $datetoday;
        if($date)
        {            
            $selectedDate = Carbon::parse($date);
        }
        else{
            $date = $selectedDate->toDateString();
        }
        $dates = [$selectedDate, $selectedDate->copy()->addDay()];
        
        try {
            foreach($dates as $day){                
                $data = [
                    'SubscriptionName' => "Novatechset",
                    'Token' => "70dd7c2b0xxxxxx6aeb35a41f461a2ef",                
                    'Actionfromdate' => $day->toDateString(),
                ];
    
                print(json_encode($data) . "\n");
    
                try {
                    $response = Http::post($zinghr_url, $data);
        
                    // Check if the request was successful
                    if ($response->successful()) {
                        $this->info('Data sent successfully: ' . $response->body());
                        $body = $response->json();
    
                        if (!empty($body['EmployeeLeaveDetails'])) {
                            foreach ($body['EmployeeLeaveDetails'] as $leave) {
                                $employee = Employee::where('zinghr_id', $leave['EmployeeCode'])->first();
                                if($employee){
                                    $date_start = $day;
                                    $date_end = $day;
                                    $shift_start = '00:00:00';
                                    $shift_end = '23:59:59';
                                    //DB::enableQueryLog();
                                    $shift = Shifts::where('user_id', $employee->id)
                                                        ->whereDate('valid_from', '<=', $date)
                                                        ->whereDate('valid_to', '>=', $date)
                                                        ->first();
                                    if($shift){
                                        $schedule = ShiftSchedule::where('shift_id', $shift->id)
                                                ->whereDate('date_from', $date)
                                                ->orWhereDate('date_to', $date)
                                                ->first();
                                        if($schedule){
                                            $date_start = $schedule->date_from;
                                            $date_end = $schedule->date_to;
                                            $shift_start = $schedule->start_time;
                                            $shift_end = $schedule->end_time;
                                        }                
                                    }

                                    Leave::firstOrCreate(
                                        [
                                            'userid' => $employee->id,
                                            'transaction_date' => $day->toDateString(),
                                            'type' => $leave['LeaveTypeCode'],
                                        ],
                                        [
                                            'userid' => $employee->id,
                                            'type' => $leave['LeaveTypeCode'],
                                            'start_date' => $date_start,
                                            'start_time' => $shift_start,
                                            'end_date' => $date_end,
                                            'end_time' => $shift_end,
                                            'source_api_data' => json_encode($leave),
                                        ]
                                    );
                                }                                
                            }
                        } else {
                            $this->error('Failed to send data. Status: ' . $response->status());
                            $this->error('Response: ' . $response->body());                            
                        }
                    }
                } catch (\Exception $e) { 
                    $this->error('An error occurred: ' . $e->getMessage());
                }
            }                     
        } catch (\Throwable $th) {
            //throw $th;
            $this->info($th->getMessage());
        }

        return Command::SUCCESS;
    }
}
