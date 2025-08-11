<?php

namespace App\Http\Controllers\Api;

use App\Jobs\TriggerGenerateJob;
use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Http\Resources\AppCategoriesResource;
use App\Http\Resources\EmployeeResource;
use App\Jobs\GenerateReportJob;
use App\Models\AccessRole;
use App\Models\AppCategories;
use App\Models\ExportHistory;
use App\Models\ExtractTrackingData;
use App\Models\ManagerTeam;
use App\Models\Position;
use App\Models\RunningApps;
use App\Models\Team;
use App\Models\TrackRecords;
use App\Models\RequestApproval;
use App\Models\AnalyticsApps;
use App\Models\AnalyticsHourlyApps;
use App\Models\User;
use App\Models\AppCategoriesTeam;
use App\Models\Settings;
use App\Models\Shifts;
use App\Models\ShiftSchedule;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redis;
use Illuminate\Http\Request;
use Illuminate\Support\Facades;

class EmployeeController extends Controller
{
    private $seconds_ten_min_ttl = 600; // 10min

    private $seconds_month_ttl = 86400; // 1d

    public function __construct()
    {
        ini_set('max_execution_time', 600);
        ini_set('memory_limit', '256M');
    }
    /**
     * Display a listing of the resource.
     */
    public function index($teamid = null)
    {
        // return EmployeeResource::collection(Employee::query()->orderBy('id', 'desc')->paginate(10));

        // $employees = Employee::where('status', 'Approved')
        //     ->whereIn('id', function ($query) {
        //         $query->select('userid')
        //             ->from('tbltaskrunning')
        //             ->distinct()
        //             ->get();
        //     })->get();

        $employees = Auth::user()->positions()->with('employees')->get()->pluck('employees')->flatten();

        $data = [];
        foreach ($employees as $key => $emp) {
            $last_activity = RunningApps::where('userid', $emp->id)
                ->orderBy('id', 'desc')
                ->first();
            $emp->last_activity = $last_activity;
            $data[] = $emp;
        }

        return response()->json([
            'data' => $data,
            'message' => 'Successfully retrieved all employees',
        ], 200);
    }

    public function getAccounts()
    {
        $accounts = Employee::where('status', 'Approved')->paginate(10);
        return $accounts;
    }

    public function getPositions()
    {
        try {
            $positions = Position::where('active', true)->get();
        } catch (\Exception $e) {
            throw $e->getMessage();
        }

        return response()->json([
            'data' => $positions,
            'message' => 'Successfully retrieved all positions'
        ]);
    }

    public function getEmployeesStatus($teamid = null)
    {
        // $positions = Position::where('team_id', $teamid)->get();
        // $data = [];
        // foreach ($positions as $position) {
        //     for ($i = 0; $i < count($position->employees); $i++) {
        //         if ($position->employees[$i]->site == 'Dumaguete') {
        //             array_push($data, $position->employees[$i]);
        //         }
        //     }
        // }

        $teamid = $teamid ?? DB::table('manager_team_access')->first()->team_id;
        $data = Employee::where('team_id', $teamid)
            ->orderBy('last_name', 'asc')
            ->orderBy('first_name', 'asc')
            ->get();

        $sharedAccountsValue = Settings::where('type', 'sharedAccounts')->value('value');
        foreach ($data as $employee) {
            $employee->sharedAccounts = $sharedAccountsValue;
        }


        return response()->json([
            'data' => $data,
            'message' => 'Successfully retrieved all employees',
        ], 200);
    }

    public function getImageById($id)
    {
        $employee = Employee::find($id);
        return response()->make($employee->user_image)
            ->header('Content-Type', 'image/jpeg')
            ->header('Cache-Control', 'max-age=31536000');
    }

    public function getEmployeeById($id)
    {
        $employee = Employee::find($id);
        return response()->json([
            'data' => $employee,
            'message' => 'Success'
        ], 200);
    }
    public function getEmployeeByTeamID($team_id)
    {
        $employee = Employee::where('team_id', $team_id);
        return response()->json([
            'data' => $employee,
            'message' => 'Success'
        ], 200);
    }
    public function addTeams(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'manager_id' => 'required|exists:users,id',
        ]);
        $existingTeam = Team::where('name', $validated['name'])->first();

        if ($existingTeam) {
            return response()->json([
                'message' => 'A team with this name already exists.',
            ], 409);
        }

        try {
            $team = Team::create([
                'name' => $validated['name'],
                'description' => $validated['description'],
                'manager_id' => $validated['manager_id'],
                'member_count' => 1,
            ]);

            ManagerTeam::create([
                'team_id' => $team->id,
                'manager_id' => $validated['manager_id'],
            ]);
            // Fetch all categories related to team_id = 35
            $categories = AppCategoriesTeam::where('team_id', 35)->get();

            foreach ($categories as $category) {
                AppCategoriesTeam::create([
                    'name' => $category->name,
                    'description' => $category->description,
                    'is_productive' => $category->is_productive,
                    'header_name' => $category->header_name,
                    'icon' => $category->icon,
                    'abbreviation' => $category->abbreviation,
                    'priority_id' => $category->priority_id,
                    'update_status' => $category->update_status,
                    'reason' => $category->reason,
                    'edited_by' => $category->edited_by,
                    'team_id' => $team->id,
                ]);
            }
            return response()->json([
                'data' => $team,
                'message' => 'Team created successfully',
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to create team',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function getTeams()
    {
        $manager_teams = ManagerTeam::where('manager_id', Auth::user()->id)->get();
        $teams = [];
        foreach ($manager_teams as $team) {
            $teamData = Team::find($team->team_id);

            if ($teamData) {
                $teams[] = [
                    'id' => $teamData->id,
                    'name' => $teamData->name,
                    'description' => $teamData->description,
                    'manager_id' => $teamData->manager_id,
                    'emailnotif' => $team->email_notif, // add custom field here
                    'managerteamaccessid' => $team->id, // add custom field here
                    // add more fields from $teamData if needed
                ];
            }
        }

        return response()->json([
            'data' => $teams,
            'message' => 'Success'
        ], 200);
    }
    public function getAllTeams()
    {
        $manager_teams = ManagerTeam::where('manager_id', Auth::user()->id)->pluck('team_id')->toArray();

        $teams = [];
        $teams[] = Team::whereNotIn('id', $manager_teams)
            ->orderBy('id', 'asc')
            ->get();

        return response()->json([
            'data' => $teams,
            'message' => 'Success'
        ], 200);
    }
    public function addTeamToManager(Request $request)
    {
        // Adjust validation rules
        $validator = Validator::make($request->all(), [
            'manager_id' => 'required|integer',
            'team_id' => 'required|exists:teams,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            // Check if the team is already associated with the manager
            $existingAccess = ManagerTeam::where('manager_id', $request->manager_id)
                ->where('team_id', $request->team_id)
                ->first();

            if ($existingAccess) {
                return response()->json([
                    'message' => 'This team is already associated with the manager.'
                ], 409);
            }

            // Create a new manager-team association
            $managerTeam = ManagerTeam::create([
                'manager_id' => $request->manager_id,
                'team_id' => $request->team_id,
            ]);

            return response()->json([
                'message' => 'Team successfully assigned to manager.',
                'data' => $managerTeam
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'An error occurred while processing the request.',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    public function removeTeamFromManager(Request $request)
    {
        // Adjust validation rules
        $validator = Validator::make($request->all(), [
            'manager_id' => 'required|integer',
            'team_id' => 'required|exists:teams,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        try {
            // Find the manager-team association
            $existingAccess = ManagerTeam::where('manager_id', $request->manager_id)
                ->where('team_id', $request->team_id)
                ->first();

            if (!$existingAccess) {
                return response()->json([
                    'message' => 'This team is not associated with the manager.'
                ], 404);
            }

            // Remove the association
            $existingAccess->delete();

            return response()->json([
                'message' => 'Team successfully removed from manager.'
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'An error occurred while processing the request.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function getEmployeesByTeam($id)
    {
        // $positions = Position::where('team_id', $id)->get();
        // $employees = [];
        // foreach ($positions as $postion) {
        //     foreach ($postion->employees as $emps) {
        //         if ($emps->site != 'Dumaguete') continue;

        //         $last_activity = RunningApps::where('userid', $emps->id)
        //             ->orderBy('id', 'desc')
        //             ->first();

        //         $emps->last_activity = $last_activity;
        //         array_push($employees, $emps);
        //     }
        // }

        $employees = [];
        if ($id != 'null') {
            $employees = Employee::where('team_id', $id)->get();
            $today = Carbon::today()->toDateString();

            foreach ($employees as $employee) {




                $last_activity = RunningApps::where('userid', $employee->id)
                    ->orderBy('id', 'desc')
                    ->first();
                $employee->last_activity = $last_activity;


                $shift = Shifts::where('user_id', $employee->id)
                    ->whereDate('valid_from', '<=', $today)
                    ->whereDate('valid_to', '>=', $today)
                    ->first();

                $employee->current_shift = $shift;


                $allShifts = Shifts::where('user_id', $employee->id)
                    ->orderBy('valid_from', 'desc')
                    ->with('schedules')
                    ->get();
                $employee->shifts_list = $allShifts;
            }
        }

        return response()->json([
            'data' => $employees,
            'message' => 'Success'
        ], 200);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $input = $request->all();

        /*
        $validator = Validator::make($input, [
            'name' => 'required',
            'detail' => 'required'
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error.', $validator->errors());
        }
        */

        $employee = Employee::create($input);

        return $this->sendResponse(new EmployeeResource($employee), 'Employee Created Successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return new EmployeeResource(Employee::findOrFail($id));
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Employee $employee)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }

    /**
     * Display a listing of the employee resource absent.
     */
    public function absent()
    {
        // Get employees who are absent based on the absence of time logs
        $absentEmployees = Employee::whereDoesntHave('timeLogs', function ($query) {
            $query->where('created_at', '>=', now()->startOfDay())
                ->where('created_at', '<=', now()->endOfDay());
        })->orderBy('id', 'desc')->paginate(10);

        return EmployeeResource::collection($absentEmployees);
    }

    /**
     * Display a listing of the employee resource anomaly.
     */
    /*public function anomaly()
    {
        // Get employees who are absent based on the absence of time logs
        $anomalyEmployees = Employee::whereHas('anomalies', function ($query) {
            $query->where('action', 'IN')
                ->whereNotExists(function ($subQuery) {
                    $subQuery->select('id')
                        ->from('tbltime_logs as tl2')
                        ->whereRaw('tl2.emp_id = tbltime_logs.emp_id')
                        ->where('tl2.action', 'OUT')
                        ->whereRaw('DATE(tl2.created_at) = DATE(tbltime_logs.created_at)');
                })
                ->where('created_at', '>=', Carbon::now()->startOfMonth())
                ->where('created_at', '<=', Carbon::now()->subDays(1));
        })->orderBy('id', 'desc')->paginate(10);

        return EmployeeResource::collection($anomalyEmployees);
    }*/

    public function anomaly()
    {
        // Get employees who are anomaly based on the dateout of null time logs
        $anomalyEmployees = Employee::whereHas('anomalies', function ($query) {
            $query->whereNull('dateout')
                ->where('datein', '>=', Carbon::now()->startOfMonth())
                ->where('datein', '<=', Carbon::now()->subDays(1));
        })->orderBy('id', 'desc')->paginate(10);

        return EmployeeResource::collection($anomalyEmployees);
    }

    public function runningapps()
    {
        // Get employees productivity based on average
        $runningapps = Employee::whereHas('runningapps', function ($query) {
            $query->where('date', '>=', Carbon::now()->startOfDay())
                ->where('date', '<=', Carbon::now());
        })->orderBy('id', 'desc')->paginate(10);

        return EmployeeResource::collection($runningapps);
    }

    public function categories()
    {
        $categories = AppCategories::all();
        return AppCategoriesResource::collection($categories);
    }

    public function getEmployeeApps(Request $request)
    {
        $userid = '';
        $date = Carbon::now()->format('Y-m-d');
        if ($request->has('userid')) {
            $userid = $request->input('userid');
        }
        if ($request->has('date')) {
            $date = Carbon::createFromFormat('Y-m-d', $request->input('date'))->format('Y-m-d');
        }

        $employees = Employee::whereHas('runningapps', function ($query) use ($date) {
            $query->where('date', '=', $date);
        });
        if ($userid != '') {
            $employees->where('id', $userid);
        }
        $employees = $employees->orderBy('id', 'desc')->get();
        $categories_data = AppCategories::all();
        $appCategories = [];
        foreach ($categories_data as $category) {
            $appCategories[$category->id] = $category;
        }

        foreach ($employees as $key => $emp) {
            $categories['unproductive'] = [];
            $categories['productive'] = [];
            $categories['neutral'] = [];
            foreach ($emp->runningapps as $app) {
                $app['epoch'] = Carbon::createFromFormat('Y-m-d H:i:s', $app->date . ' ' . $app->time)->timestamp;
                //$app['original'] = Carbon::createFromTimestamp($app['epoch'])->toDateTimeString();
                if (array_key_exists($app->category_id, $appCategories)) {
                    $category = $appCategories[$app->category_id];
                    $app['category'] = $category;
                    if ($category->is_productive == 0) {
                        $categories['unproductive'][] = $app;
                    } else if ($category->is_productive == 1) {
                        $categories['productive'][] = $app;
                    } else {
                        $categories['neutral'][] = $app;
                    }
                } else {
                    $categories['unproductive'][] = $app;
                }
            }
            $employees[$key]->offsetUnset('runningapps');
            $employees[$key]['runningapps'] = $categories;
        }

        return response()->json([
            'data' => $employees,
            'message' => 'Success'
        ], 200);
    }

    public function getProductivity(Request $request)
    {
        $userid = '';
        $date = Carbon::now()->format('Y-m-d');
        if ($request->has('userid')) {
            $userid = $request->input('userid');
        }
        if ($request->has('date')) {
            // $date = Carbon::createFromFormat('Y-m-d', $request->date)->format('Y-m-d');
            $date = Carbon::parse($request->date)->format('Y-m-d');
        }

        $productivity = [0, 0];
        $categories_data = AppCategories::all();
        $appCategories = [];
        foreach ($categories_data as $category) {
            $appCategories[$category->id] = $category;
        }
        //DB::connection()->enableQueryLog();
        $queries = DB::table('tbltaskrunning');
        $queries->select(DB::raw('HOUR(time) AS start_time'));
        if ($userid != '') {
            $queries->where('userid', $userid);
        }
        $queries->where('date', '=', $date)
            ->orderBy('time')
            ->limit(1);
        $start_time = $queries->get();
        //$queries = DB::getQueryLog();
        //print_r($queries);

        if (count($start_time) > 0) {
            foreach ($start_time as $start) {
                $productivity[0] = $start->start_time;
                $end = $start->start_time + 9;
                if ($end > 24) {
                    $end = $end - 24;
                }
                $current = date('H');
                if ($current > $end) {
                    $end = $current;
                }
                $productivity[1] = $end;
            }
        } else {
            $start = date('H');
            $productivity[0] = $start;
            $end  = $start + 9;
            if ($end > 24) {
                $end = $end - 24;
            }
            $productivity[1] = $start + 9;
        }

        for ($i = $productivity[0]; $i <= $productivity[1]; $i++) {
            $categories[$i]['unproductive'] = 0;
            $categories[$i]['productive'] = 0;
            $categories[$i]['neutral'] = 0;
            DB::connection()->enableQueryLog();
            $runningapps = DB::table('tbltaskrunning');
            $runningapps->select(
                'userid',
                'category_id',
                DB::raw('SUM(HOUR(SUBTIME(IF(ISNULL(end_time), CURRENT_TIME, end_time), `time`))) / COUNT(userid) AS usage_time')
            );
            if ($userid != '') {
                $runningapps->where('userid', $userid);
            }
            $runningapps = $runningapps->where('time', '>=', $i . ':00:00')
                ->where('time', '<=', $i . ':59:59')
                ->where('date', '=', $date)
                ->groupBy('userid', 'category_id')
                ->get();
            $queries = DB::getQueryLog();
            //print_r($queries);

            foreach ($runningapps as $key => $app) {

                if (array_key_exists($app->category_id, $appCategories)) {
                    $category = $appCategories[$app->category_id];
                    if ($category->is_productive == 0) {
                        $categories[$i]['unproductive'] += $app->usage_time;
                    } else if ($category->is_productive == 1) {
                        $categories[$i]['productive'] += $app->usage_time;
                    } else {
                        $categories[$i]['neutral'] += $app->usage_time;
                    }
                } else {
                    $categories[$i]['unproductive'] += $app->usage_time;
                }
            }
        }

        return response()->json([
            'data' => $categories,
            'message' => 'Success'
        ], 200);
    }

    //
    public function getSuspiciousAlert(Request $request)
    {
        $request->validate([
            'teamId' => 'required|exists:teams,id',
            'date' => 'nullable|date',
            'minDuration' => 'nullable|integer',
        ]);

        $date = $request->date ? Carbon::parse($request->date)->toDateString() : Carbon::now()->toDateString();
        $minDuration = $request->minDuration ?? 1800;

        $employeeIds = Employee::where('team_id', $request->teamId)->pluck('id');

        $results = DB::table('tbltaskrunning AS tr')
            ->join('accounts AS e', 'tr.userid', '=', 'e.id')
            ->join('tblapp_categories_team AS act', 'tr.category_id', '=', 'act.id')
            ->where('tr.date', $date)
            ->whereIn('tr.userid', $employeeIds)
            ->where('tr.duration', '>=', $minDuration)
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

        return response()->json([
            'date' => $date,
            'count' => $results->count(),
            'data' => $results
        ]);
    }


    public function getAllDailyOpenedApps(Request $request)
    {
        $request->validate([
            'teamId' => 'required|exists:teams,id',
            'date' => 'date',
        ]);

        $date = Carbon::parse($request->date) ?? Carbon::now();
        $is_past = Carbon::now()->startOfDay()->gt($date);

        $redis_apps = Redis::get('admin_apps:' . $request->teamId . ':' . $date->toDateString());

        if ($redis_apps != "[]" && $redis_apps != null)
            return response()->json([
                'count' => count(json_decode($redis_apps)),
                'redis' => 'hit',
                'data' => json_decode($redis_apps),
                'date' => $date->toDateString(),
            ]);

        $emps_under = Employee::select('id')
            ->where('team_id', $request->teamId)->get();

        $data = [];

        //DB::enableQueryLog();

        foreach ($emps_under as $emp) {
            $date_start = $date->toDateString();
            $date_end = $date->toDateString();
            $shift_start = '00:00:00';
            $shift_end = '23:59:59';
            $shift = Shifts::where('user_id', $emp->id)
                ->whereDate('valid_from', '<=', $date)
                ->whereDate('valid_to', '>=', $date)
                ->first();
            if ($shift) {
                $schedule = ShiftSchedule::where('shift_id', $shift->id)
                    ->where(function($query) use ($date) {
                        $query->whereDate('date_from', $date->toDateString())
                              ->orWhereDate('date_to', $date->toDateString());
                    })
                    ->first();
                if ($schedule) {
                    $date_start = $schedule->date_from;
                    $date_end = $schedule->date_to;
                    $shift_start = $schedule->start_time;
                    $shift_end = $schedule->end_time;
                }
            }            
            RunningApps::with('employee', 'categoryteam')
                ->whereBetween(
                    DB::raw("STR_TO_DATE(CONCAT(date, ' ', time), '%Y-%m-%d %H:%i:%s')"),
                    ["$date_start $shift_start", "$date_end $shift_end"]
                )
                ->whereColumn('time', '<', 'end_time')
                ->where('userid', $emp->id)
                // ->whereIn('category_id', $categories)
                // ->limit(100) // must disabled
                ->chunk(1000, function ($runningapps) use (&$data) {
                    foreach ($runningapps as $running) {
                        $employee = $running->employee;
                        $category = $running->categoryteam;
                        $data[] = [
                            'userid' => $running->userid,
                            'description' => $running->description,
                            'date' => $running->date,
                            'time' => $running->time,
                            'end_time' => $running->end_time,
                            'status' => $running->status,
                            'duration' => $running->duration,
                            'employee' => [
                                'id' => $employee->id,
                                'name' => $employee->getFullNameAttribute(),
                                'employee_id' => $employee->employee_id,
                            ],
                            'category' => [
                                'id' => $category->id,
                                'name' => $category->name,
                                'is_productive' => $category->is_productive,
                                'header_name' => $category->header_name,
                                'icon' => $category->icon,
                                'abbreviation' => $category->abbreviation,
                            ]
                        ];
                    }
                });
        }
        //$dquery = DB::getQueryLog();

        $ttl = $is_past ? 3600 : $this->seconds_ten_min_ttl;
        Redis::set('admin_apps:' . $request->teamId . ':' . $date->toDateString(), json_encode($data), 'EX', $ttl);

        return response()->json([
            'count' => count($data),
            'redis' => 'miss',
            'date' => $date->toDateString(),
            'data' => $data ?? [],
            //'dquery' => $dquery,
            'message' => 'Success'
        ], 200);
    }

    public function getAllDailyOpenedByCategory(Request $request)
    {
        $request->validate([
            'teamId' => 'required|exists:teams,id',
            'date' => 'date',
        ]);

        $date = Carbon::parse($request->date) ?? Carbon::now();
        $is_past = Carbon::now()->startOfDay()->gt($date);

        if (!request()->has('empId')) {

            $redis_apps = Redis::get('category_apps:' . $request->teamId . ':' . $date->toDateString() . ':' . $request->isProductive);

            if ($redis_apps != "[]" && $redis_apps != null)
                return response()->json([
                    'count' => count(json_decode($redis_apps)),
                    'redis' => 'hit',
                    'data' => json_decode($redis_apps),
                    'date' => $date->toDateString(),
                ]);

            $emps_under = Employee::select('id')
                ->where('team_id', $request->teamId)->get();
        } else {
            $emps_under = [$request->empId];
        }

        $categories = AppCategoriesTeam::select('id')
            ->where('is_productive', $request->isProductive)->get();

        $data = [];
        foreach ($emps_under as $emp) {
            $date_start = $date->toDateString();
            $date_end = $date->toDateString();
            $shift_start = '00:00:00';
            $shift_end = '23:59:59';
            //DB::enableQueryLog();
            $shift = Shifts::where('user_id', $emp->id)
                ->whereDate('valid_from', '<=', $date)
                ->whereDate('valid_to', '>=', $date)
                ->first();
            if ($shift) {
                $schedule = ShiftSchedule::where('shift_id', $shift->id)
                    ->where(function($query) use ($date) {
                        $query->whereDate('date_from', $date->toDateString())
                              ->orWhereDate('date_to', $date->toDateString());
                    })
                    ->first();
                if ($schedule) {
                    $date_start = $schedule->date_from;
                    $date_end = $schedule->date_to;
                    $shift_start = $schedule->start_time;
                    $shift_end = $schedule->end_time;
                }
            }
            $dquery = DB::getQueryLog();
            RunningApps::with('employee', 'categoryteam')
                ->whereBetween(
                    DB::raw("STR_TO_DATE(CONCAT(date, ' ', time), '%Y-%m-%d %H:%i:%s')"),
                    ["$date_start $shift_start", "$date_end $shift_end"]
                )
                ->whereColumn('time', '<', 'end_time')
                ->where('userid', $emp->id)
                ->whereIn('category_id', $categories)
                // ->limit(100) // must disabled
                ->chunk(1000, function ($runningapps) use (&$data) {
                    foreach ($runningapps as $running) {
                        $employee = $running->employee;
                        $category = $running->categoryteam;
                        $data[] = [
                            'userid' => $running->userid,
                            'description' => $running->description,
                            'date' => $running->date,
                            'time' => $running->time,
                            'end_time' => $running->end_time,
                            'status' => $running->status,
                            'duration' => $running->duration,
                            'employee' => [
                                'id' => $employee->id,
                                'name' => $employee->getFullNameAttribute(),
                                'employee_id' => $employee->employee_id,
                            ],
                            'category' => [
                                'id' => $category->id,
                                'name' => $category->name,
                                'is_productive' => $category->is_productive,
                                'header_name' => $category->header_name,
                                'icon' => $category->icon,
                                'abbreviation' => $category->abbreviation,
                            ]
                        ];
                    }
                });
        }

        if (!request()->has('empId')) {
            $ttl = $is_past ? 3600 : $this->seconds_ten_min_ttl;
            Redis::set('category_apps:' . $request->teamId . ':' . $date->toDateString() . ':' . $request->isProductive, json_encode($data), 'EX', $ttl);
        }

        return response()->json([
            'count' => count($data),
            'redis' => 'miss',
            'date' => $date->toDateString(),
            'data' => $data ?? [],
            //'shifts' => $shifts ?? [],
            //'dquery' => $dquery,
            'message' => 'Success'
        ], 200);
    }

    public function getUserForApproval($teamid)
    {
        try {
            $users = [];

            if ($teamid != 'null') {
                $emps_under = Auth::user()->positions()->with('employees')->get()
                    ->pluck('employees')->flatten()->pluck('id')->toArray();

                $special_access = AccessRole::where('role', 'USER_APPROVAL')->first();

                if ($special_access) {
                    $users = Employee::whereIn('status', ['Approved', 'Pending', 'Rejected'])
                        ->where('team_id', $teamid)
                        ->orderBy('id', 'desc')
                        ->get();
                } else {
                    $users = Employee::whereIn('id', $emps_under)
                        ->whereIn('status', ['Approved', 'Pending', 'Rejected'])
                        ->orderBy('id', 'desc')
                        ->get();
                }
            }
        } catch (\Exception $e) {
            return response()->json([
                'message' => $e->getMessage()
            ], 500);
        }

        return response()->json([
            'data' => $users ?? [],
            'message' => 'Success'
        ], 200);
    }

    public function getWorkHrs($date = null, $teamid = null)
    {
        try {
            // $emps_under = Auth::user()->positions()->with('employees')->get()
            //     ->pluck('employees')->flatten()->pluck('id')->toArray();

            // $positions = Position::where('team_id', $teamid)->get();
            // $emps_under = [];
            // foreach ($positions as $position) {
            //     foreach ($position->employees as $emps) {
            //         if ($emps->site != 'Dumaguete') continue;
            //         array_push($emps_under, $emps->id);
            //     }
            // }
            $idleDuration = 0;
            $data = [];

            $emps_under = Employee::where('team_id', $teamid)->pluck('id')->toArray();

            $date = $date ?? Carbon::now()->toDateString();
            $work_hrs = TrackRecords::with('employee')
                ->whereIn('userid', $emps_under)
                ->where('datein', Carbon::parse($date)->toDateString())
                ->get();

            $data = [];
            $endest = '23:59:59';
            foreach ($work_hrs as $track) {
                if ($track->timeout != null && ($track->timein > $track->timeout)) {
                    $track->timeout = $endest;

                    $tmp = TrackRecords::find($track->id);
                    $tmp->timeout = $endest;
                    $tmp->dateout = Carbon::parse($date)->toDateString();
                    $tmp->save();
                }

                // RICK
                $emp = $track->userid;

                $date_start = Carbon::parse($date)->toDateString();
                $date_end = Carbon::parse($date)->toDateString();
                $shift_start = '00:00:00';
                $shift_end = '23:59:59';

                $shift = Shifts::where('user_id', $emp)
                    ->whereDate('valid_from', '<=', $date)
                    ->whereDate('valid_to', '>=', $date)
                    ->first();

                if ($shift) {
                    $schedule = ShiftSchedule::where('shift_id', $shift->id)
                        ->whereDate('date_from', Carbon::parse($date)->toDateString())
                        ->first();

                    if ($schedule) {
                        $date_start = $schedule->date_from;
                        $date_end = $schedule->date_to;
                        $shift_start = $schedule->start_time;
                        $shift_end = $schedule->end_time;
                    }
                }

                $sessions = RunningApps::with('categoryteam')
                    ->whereBetween(
                        DB::raw("STR_TO_DATE(CONCAT(date, ' ', time), '%Y-%m-%d %H:%i:%s')"),
                        ["$date_start $shift_start", "$date_end $shift_end"]
                    )
                    ->where('userid', $emp)
                    ->get();

                // $sessions = RunningApps::where(function ($query) use ($date, $emp) {
                //     $query->where('date', Carbon::parse($date)->toDateString())
                //         ->where('userid', $emp)
                //         ->orderBy('time', 'asc');
                // })
                // ->get();

                $idleDuration = 0;
                $extDuration = 0;
                $previousEndTime = null;
                $totalduration = 0;

                $productiveDuration = 0;
                $neutralDuration = 0;
                $unproductiveDuration = 0;

                if (count($sessions) > 0) {

                    $categories = AppCategoriesTeam::all();
                    $categoryMapping = $categories->pluck('is_productive', 'id')->toArray();

                    $no_files_meeting_durations = RequestApproval::where('userid', $emp)
                        ->where('status', 'Approved')
                        ->whereIn('description', ['NF', 'OM'])
                        ->where('date', Carbon::parse($date)->toDateString())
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
                            $totalduration += $session->duration;
                        }
                    }

                    $meeting_duration = $no_files_meeting_durations->where('description', 'OM')->sum('duration');
                    $no_files_duration = $no_files_meeting_durations->where('description', 'NF')->sum('duration');
                    $productiveDuration += ($no_files_duration + $meeting_duration);
                    $totalduration += ($no_files_duration + $meeting_duration);
                    $extduration = 28800 - $totalduration;
                    if ($extduration > 0) {
                        $extduration = 0;
                    } else {
                        $extduration = $extduration * -1;
                    }

                    if ($shift_end !== '23:59:59') {
                        $sessions2 = RunningApps::with('categoryteam')
                            ->where('date', $date_start)
                            ->where('userid', $emp)
                            ->whereNotBetween(
                                DB::raw("STR_TO_DATE(CONCAT(date, ' ', time), '%Y-%m-%d %H:%i:%s')"),
                                ["$date_start $shift_start", "$date_end $shift_end"]
                            )
                            ->get();

                        foreach ($sessions2 as $session) {
                            $extduration += $session->duration;
                        }
                    }
                }

                // Extended hours for user with shift



                $missingduration = (28800 - $productiveDuration);
                if ($missingduration < 0) {
                    $missingduration = 0;
                }

                // Convert seconds to hours:minutes
                $hours = floor($missingduration / 3600);
                $minutes = floor(($missingduration % 3600) / 60);
                $formattedmissingduration = sprintf("%dh %02dm", $hours, $minutes);

                $hours2 = floor($extduration / 3600);
                $minutes2 = floor(($extduration % 3600) / 60);
                $formattedextendedduration = sprintf("%dh %02dm", $hours2, $minutes2);


                // Convert track object to an array if not already an array
                $trackArray = $track->toArray();

                // Add missingHours to the array
                $trackArray['missingHours'] = $formattedmissingduration;
                $trackArray['shiftst'] = $shift_start;
                $trackArray['shiftend'] = $shift_end;
                $trackArray['totalHours'] = $totalduration;
                $trackArray['extendedHours'] = $formattedextendedduration;

                $data[] = $trackArray;

                //$data[] = $track;
            }
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        return response()->json([
            'data' => $data ?? [],
            'message' => count($work_hrs) > 0 ? 'Success' : 'Employee not found',
            'total' => count($emps_under),
            'emps' => $emps_under,
        ], 200);
    }

    public function getTimeLogByEmployee($id, $date = null)
    {
        try {
            $date = $date ?? Carbon::now()->toDateString();
            $track_records = TrackRecords::with('employee')
                ->where('userid', $id)
                ->where('datein', Carbon::parse($date)->toDateString())
                ->get();

            $work_hrs = $track_records->first();
            if (count($track_records) > 1) {
                $work_hrs->timeout = $track_records->last()->timeout;
            }
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        return response()->json([
            'data' => $work_hrs ?? [],
            'message' => $work_hrs ? 'Success' : 'Employee not found',
        ]);
    }

    public function getAttendanceReport($from, $to = null)
    {
        try {
            $from = $from ?? Carbon::now()->toDateString();
            $to = $to ?? Carbon::now()->toDateString();
            $work_hrs = TrackRecords::with('employee')
                ->whereIn('userid', request('employees'))
                ->whereBetween('datein', [$from, $to])
                ->get();
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        return response()->json([
            'data' => $work_hrs ?? [],
            'message' => count($work_hrs) > 0 ? 'Success' : 'Records not found',
        ]);
    }

    public function getAttendance($from, $to = null)
    {
        try {
            $from = $from ?? Carbon::now()->toDateString();
            $to = $to ?? Carbon::now()->toDateString();
            $work_hrs = TrackRecords::with('employee')
                ->whereHas('employee', function ($query) {
                    $query->whereIn('employee_id', request('employees'));
                })
                ->whereBetween('datein', [$from, $to])
                ->get();
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        return response()->json([
            'data' => $work_hrs ?? [],
            'message' => count($work_hrs) > 0 ? 'Success' : 'Records not found',
        ]);
    }

    public function getTrackingReport($from, $to = null)
    {
        // try {
        $from = Carbon::parse($from)->toDateString();
        $to = $to ?? Carbon::now()->toDateString();
        $data = [];

        foreach (request('employees') as $employee) {
            $data[] = $employee;
        }

        $items = TrackRecords::with('employee')
            ->whereIn('userid', request('employees'))
            ->whereBetween('datein', [$from, $to])
            ->whereNot('dateout', null)
            ->get();

        $export = ExportHistory::create([
            'userid' => Auth::user()->id ?? request('manager_id'),
            'type' => request('type') ?? 'tracking',
            'employees' => json_encode(request('employees')),
            'start_date' => $from,
            'end_date' => $to,
            'item_count' => count($items),
            'team_name' => Team::find(request('teamId'))->name ?? 'utils'
        ]);

        foreach ($items as $track) {
            # code...
            $extract = ExtractTrackingData::create([
                'user_id' => $export->userid,
                'report_id' => $export->id,
                'employee_id' => $track->userid,
                'date' => $track->datein,
                'time_in' => $track->timein,
                'time_out' => $track->timeout,
                'productive_duration' => 0,
                'unproductive_duration' => 0,
                'neutral_duration' => 0,
                'meeting_duration' => 0,
                'nofile_duration' => 0,
            ]);

            if ($extract) {
                GenerateReportJob::dispatchSync($export, $track, $extract);
                TriggerGenerateJob::dispatchSync($extract);
            }
        }
        // } catch (\Exception $e) {
        //     return response()->json([
        //         'error' => $e->getMessage(),
        //         'message' => 'Internal Server Error!',
        //     ], 500);
        // }

        // $data_count = count($items);
        // return response()->json([
        //     'data' => $items ?? [],
        //     'message' => $data_count > 0 ? 'Success' : 'Records not found',
        //     'count' => $data_count,
        // ]);
    }

    public function getApplicationReport($from, $to = null)
    {
        try {
            $from = Carbon::parse($from)->toDateString();
            $to = $to ?? Carbon::now()->toDateString();
            $work_hrs = RunningApps::with('category', 'employee')
                ->whereBetween('date', [$from, $to])
                ->whereIn('userid', request('employees'))
                ->where('status', 'Closed')
                ->select(['*', DB::raw("TIMESTAMPDIFF(SECOND, time, end_time) as duration")])
                ->get();

            $data = $work_hrs->groupBy('userid');
            $items = [];
            foreach (request('employees') as $emps) {
                if (!isset($data[$emps])) continue;
                $items[] = [
                    'userid' => $emps,
                    'info' => $data[$emps]->groupBy('category.header_name')
                ];
            }
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        return response()->json([
            'data' => $items ?? [],
            // 'data' => $work_hrs ?? [],
            // 'message' => count($work_hrs) > 0 ? 'Success' : 'Records not found',
        ]);
    }

    public function getWeeklyUtilization($date = null, $teamid = null)
    {
        $date = Carbon::parse($date) ?? Carbon::now();
        $day_of_week = Carbon::parse($date)->dayOfWeek;
        $date_from = Carbon::parse($date)->subDays($day_of_week);
        $date_to = Carbon::parse($date)->addDays(6 - $day_of_week);
        $employees = Employee::where('team_id', $teamid)->get();
        $ids = $employees->pluck('id')->toArray();

        $data = [];
        $no_data = [];

        TrackRecords::with('employee')
            ->whereIn('userid', $ids)
            ->whereBetween('datein', [$date_from->toDateString(), $date_to->toDateString()])
            ->chunk(1000, function ($tracks) use (&$data, &$no_data) {
                foreach ($tracks as $track) {
                    $employee = $track->employee;
                    $extract = ExtractTrackingData::where('employee_id', $track->userid)
                        ->where('date', $track->datein)
                        // ->orderBy('productive_duration', 'desc')
                        ->orderBy('id', 'desc')
                        ->first();

                    if (!$extract) $no_data[] = $track->userid;

                    $data[] = [
                        'id' => $track->id,
                        'userid' => $track->userid,
                        'datein' => $track->datein,
                        'timein' => $track->timein,
                        'timeout' => $track->end_time,
                        'dateout' => $track->dateout,
                        'employee' => $employee,
                        'productivity' => $extract ?? 'pending'
                    ];
                }
            });

        return response()->json([
            'data' => $data ?? [],
            // 'message' => count($data) > 0 ? 'Success' : 'Records not found',
            'range' => [
                'from' => $date_from->toDateString(),
                'to' => $date_to->toDateString()
            ],
            'employees' => $employees,
        ]);
    }

    public function getMonthlyUtilization($date = null, $teamid = null)
    {
        $date = Carbon::parse($date) ?? Carbon::now();
        $day_of_week = Carbon::parse($date)->dayOfWeek;
        // $date_from = Carbon::parse($date)->subDays($day_of_week);
        // $date_to = Carbon::parse($date)->addDays(6 - $day_of_week);

        $date_from = $date->copy()->startOfMonth();
        $date_to = $date->copy()->endOfMonth();
        $employees = Employee::where('team_id', $teamid)->get();
        if ($teamid) {
            $employees = Employee::where('team_id', $teamid)->get();
        } else {
            $employees = Employee::where('team_id', '!=', 0)->get();
        }
        $ids = $employees->pluck('id')->toArray();

        $data = [];
        $no_data = [];

        TrackRecords::with('employee.team')
            ->whereIn('userid', $ids)
            ->whereBetween('datein', [$date_from->toDateString(), $date_to->toDateString()])
            ->chunk(1000, function ($tracks) use (&$data, &$no_data) {
                foreach ($tracks as $track) {
                    $employee = $track->employee;
                    unset($employee['user_image']);
                    $extract = ExtractTrackingData::where('employee_id', $track->userid)
                        ->where('date', $track->datein)
                        // ->orderBy('productive_duration', 'desc')
                        ->orderBy('id', 'desc')
                        ->first();

                    if (!$extract) $no_data[] = $track->userid;

                    $data[] = [
                        'id' => $track->id,
                        'userid' => $track->userid,
                        'datein' => $track->datein,
                        'timein' => $track->timein,
                        'timeout' => $track->end_time,
                        'dateout' => $track->dateout,
                        'employee' => $employee,
                        'productivity' => $extract ?? 'pending'
                    ];
                }
            });

        return response()->json([
            'data' => $data ?? [],
            // 'message' => count($data) > 0 ? 'Success' : 'Records not found',
            'range' => [
                'from' => $date_from->toDateString(),
                'to' => $date_to->toDateString()
            ],
            'employees' => $employees,
        ]);
    }

    public function runWeeklyUtilization($date = null, $teamid = null)
    {

        $date = Carbon::parse($date) ?? Carbon::now();
        $employees = Employee::where('team_id', $teamid)->get();
        $ids = $employees->pluck('id')->toArray();

        $data = [];
        $no_data = [];

        $categories = AppCategoriesTeam::all();

        foreach ($ids as $employee) {

            $emp = $employee;
            $date_start = $date->toDateString();
            $date_end = $date->toDateString();
            $shift_start = '00:00:00';
            $shift_end = '23:59:59';

            $shift = Shifts::where('user_id', $emp)
                ->whereDate('valid_from', '<=', $date)
                ->whereDate('valid_to', '>=', $date)
                ->first();

            if ($shift) {
                $schedule = ShiftSchedule::where('shift_id', $shift->id)
                    ->whereDate('date_from', $date->toDateString())
                    ->first();

                if ($schedule) {
                    $date_start = $schedule->date_from;
                    $date_end = $schedule->date_to;
                    $shift_start = $schedule->start_time;
                    $shift_end = $schedule->end_time;
                }
            }

            $sessions = RunningApps::with('categoryteam')
                ->whereBetween(
                    DB::raw("STR_TO_DATE(CONCAT(date, ' ', time), '%Y-%m-%d %H:%i:%s')"),
                    ["$date_start $shift_start", "$date_end $shift_end"]
                )
                ->where('userid', $emp)
                ->get();

            // $sessions = RunningApps::where(function ($query) use ($date, $emp) {
            //     $query->where('date', $date->toDateString())
            //         // ->where('time', '>=', '03:00:00')
            //         ->where('userid', $emp)
            //         ->orderBy('time', 'asc');
            // })
            //     ->get();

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

                $no_files_meeting_durations = RequestApproval::where('userid', $emp)
                    ->where('status', 'Approved')
                    ->whereIn('description', ['NF', 'OM'])
                    ->where('date', $date->toDateString())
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

                $data[] = [
                    'userid' => $emp,
                    'date' => $date->toDateString(),
                    'count' => count($sessions),
                    'validcount' => $valid_count,
                    'count_nFoM' => count($no_files_meeting_durations),
                    'meeting' => $meeting_duration,
                    'nofiles' => $no_files_duration,
                ];

                #$this->info('Count: ' . count($sessions) . ' Name: ' . $employee->first_name . ' Prod: ' . $productiveDuration . ' UnProd: ' . $unproductiveDuration . ' Neut: ' . $neutralDuration);
                $extractTracking = ExtractTrackingData::where('employee_id', $emp)
                    ->where('date', $date->toDateString())
                    ->orderBy('id', 'desc')
                    ->first();

                if ($extractTracking) {
                    $extractTracking->productive_duration = $productiveDuration;
                    $extractTracking->unproductive_duration = $unproductiveDuration;
                    $extractTracking->neutral_duration = $neutralDuration;
                    $extractTracking->meeting_duration = $meeting_duration;
                    $extractTracking->nofile_duration = $no_files_duration;
                    $extractTracking->time_in = $firstTime;
                    $extractTracking->time_out = $lastEndTime;
                    $extractTracking->save();
                    // $this->info('Updating record');
                } else {
                    $newRecord = new ExtractTrackingData();
                    $newRecord->user_id = $teamid;
                    $newRecord->report_id = 100;
                    $newRecord->employee_id = $emp;
                    $newRecord->productive_duration = $productiveDuration;
                    $newRecord->unproductive_duration = $unproductiveDuration;
                    $newRecord->neutral_duration = $neutralDuration;
                    $newRecord->meeting_duration = $meeting_duration;
                    $newRecord->nofile_duration = $no_files_duration;
                    $newRecord->date = $date->toDateString();
                    $newRecord->time_in = $firstTime;
                    $newRecord->time_out = $lastEndTime;
                    $newRecord->save();
                    // $this->info('Adding record');
                }
            }
        }

        return response()->json([
            'data' => $data ?? [],
            // 'message' => count($data) > 0 ? 'Success' : 'Records not found',
            'range' => [
                'UtilizationFrom' => $date->toDateString(),
                'UtilizationTo' => $date->toDateString()
            ],
        ]);
    }

    public function runMonthlyUtilization($date = null, $teamid = null)
    {

        $date = Carbon::parse($date) ?? Carbon::now();
        $employees = Employee::where('team_id', $teamid)->get();
        $ids = $employees->pluck('id')->toArray();

        $data = [];
        $no_data = [];

        $categories = AppCategoriesTeam::all();

        foreach ($ids as $employee) {

            $emp = $employee;
            $sessions = RunningApps::where(function ($query) use ($date, $emp) {
                $query->where('date', $date->toDateString())
                    // ->where('time', '>=', '03:00:00')
                    ->where('userid', $emp)
                    ->orderBy('time', 'asc');
            })
                ->get();

            // $this->info('Count: ' . count($sessions));

            $productiveDuration = 0;
            $unproductiveDuration = 0;
            $neutralDuration = 0;

            $data[] = [
                'userid' => $emp,
                'date' => $date->toDateString(),
                'count' => count($sessions),
            ];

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

                $no_files_duration = RequestApproval::where('userid', $emp)
                    ->where('status', 'Approved')
                    ->where('description', 'NF')
                    ->where('date', $date->toDateString())
                    ->sum('duration');

                $meeting_duration = RequestApproval::where('userid', $emp)
                    ->where('status', 'Approved')
                    ->where('description', 'OM')
                    ->where('date', $date->toDateString())
                    ->sum('duration');

                $productiveDuration += ($no_files_duration + $meeting_duration);

                #$this->info('Count: ' . count($sessions) . ' Name: ' . $employee->first_name . ' Prod: ' . $productiveDuration . ' UnProd: ' . $unproductiveDuration . ' Neut: ' . $neutralDuration);
                $extractTracking = ExtractTrackingData::where('employee_id', $emp)
                    ->where('date', $date->toDateString())
                    ->orderBy('id', 'desc')
                    ->first();

                if ($extractTracking) {
                    $extractTracking->productive_duration = $productiveDuration;
                    $extractTracking->unproductive_duration = $unproductiveDuration;
                    $extractTracking->neutral_duration = $neutralDuration;
                    $extractTracking->meeting_duration = $meeting_duration;
                    $extractTracking->nofile_duration = $no_files_duration;
                    $extractTracking->time_in = $firstTime;
                    $extractTracking->time_out = $lastEndTime;
                    $extractTracking->save();
                    // $this->info('Updating record');
                } else {
                    $newRecord = new ExtractTrackingData();
                    $newRecord->user_id = $teamid;
                    $newRecord->report_id = 100;
                    $newRecord->employee_id = $emp;
                    $newRecord->productive_duration = $productiveDuration;
                    $newRecord->unproductive_duration = $unproductiveDuration;
                    $newRecord->neutral_duration = $neutralDuration;
                    $newRecord->meeting_duration = $meeting_duration;
                    $newRecord->nofile_duration = $no_files_duration;
                    $newRecord->date = $date->toDateString();
                    $newRecord->time_in = $firstTime;
                    $newRecord->time_out = $lastEndTime;
                    $newRecord->save();
                    // $this->info('Adding record');
                }
            }
        }

        return response()->json([
            'data' => $data ?? [],
            // 'message' => count($data) > 0 ? 'Success' : 'Records not found',
            'range' => [
                'UtilizationFrom' => $date->toDateString(),
                'UtilizationTo' => $date->toDateString()
            ],
        ]);
    }
    public function getWeeklyAttendance($date = null, $teamid = null)
    {
        try {
            $date = Carbon::parse($date) ?? Carbon::now();
            $day_of_week = Carbon::parse($date)->dayOfWeek;
            $date_from = Carbon::parse($date)->subDays($day_of_week);
            $date_to = Carbon::parse($date)->addDays(6 - $day_of_week);
            $employees = Employee::where('team_id', $teamid)->get();
            $ids = $employees->pluck('id')->toArray();

            // Get employees weekly attendance
            $attendance = TrackRecords::with('employee')
                ->whereIn('userid', $ids)
                ->whereBetween('datein', [$date_from->toDateString(), $date_to->toDateString()])
                ->get();
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        return response()->json([
            'data' => $attendance ?? [],
            'message' => count($attendance) > 0 ? 'Success' : 'Records not found',
            'range' => [
                'from' => $date_from->toDateString(),
                'to' => $date_to->toDateString()
            ],
            'employees' => $employees,
        ]);
    }

    public function getInfoByEmployeeIdV($empid, $version)
    {
        try {
            if ($empid == 'Kenneth')
                $empid = 'PH0067';

            $employee = Employee::where('employee_id', $empid)->first();
            if (!$employee)
                return response()->json([
                    'message' => 'Employee not found',
                ], 404);

            if ($employee->id === 0)
                throw new \Exception('Employee not found');
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        if (!$version) {
            $employee->version = $version;
            $employee->save();
        }



        return response()->json([
            'data' => $employee ?? null,
            'message' => $employee ? 'Success' : 'Records not found',
        ], 200);
    }
    public function getInfoByEmployeeIdVV($empid, $version, $updator_version)
    {
        try {
            if ($empid == 'Kenneth')
                $empid = 'PH0067';

            $employee = Employee::where('employee_id', $empid)->first();
            if (!$employee)
                return response()->json([
                    'message' => 'Employee not found',
                ], 404);

            if ($employee->id === 0)
                throw new \Exception('Employee not found');
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        if (!empty($updator_version)) {
            $employee->updator_version = $updator_version;
        }

        // Update the employee's version if provided
        if (!empty($version)) {
            $employee->version = $version;
        }

        // Save the employee only if there were changes
        if (!empty($updator_version) || !empty($version)) {
            $employee->save();
        }
        $sharedAccountsValue = Settings::where('type', 'sharedAccounts')->value('value');
        $employee->sharedAccounts = $sharedAccountsValue;



        return response()->json([
            'data' => $employee ?? null,
            'message' => $employee ? 'Success' : 'Records not found',
        ], 200);
    }
    public function getInfoByEmployeeIdVVV(Request $request)
    {
        try {
            $empid = null;
            if ($request->employee_id == 'Kenneth')
                $empid = 'PH0067';
            else
                $empid = $request->employee_id;

            $employee = Employee::where('employee_id', $empid)->first();
            if (!$employee)
                return response()->json([
                    'message' => 'Employee not found',
                ], 404);

            if ($employee->id === 0)
                throw new \Exception('Employee not found');
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        $employee->updator_version = $request->updator_version;
        $employee->save();

        $employee->version = $request->version;
        $employee->save();




        return response()->json([
            'data' => $employee ?? null,
            'message' => $employee ? 'Success' : 'Records not found',
        ], 200);
    }
    public function getInfoByEmployeeIdWV($empid)
    {
        try {
            if ($empid == 'Kenneth')
                $empid = 'PH0067';

            $employee = Employee::where('employee_id', $empid)->first();
            if (!$employee)
                return response()->json([
                    'message' => 'Employee not found',
                ], 404);

            if ($employee->id === 0)
                throw new \Exception('Employee not found');
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }


        return response()->json([
            'data' => $employee ?? null,
            'message' => $employee ? 'Success' : 'Records not found',
        ], 200);
    }
    public function getInfoByEmployeeId($empid)
    {
        try {
            if ($empid == 'Kenneth')
                $empid = 'PH0067';

            $employee = Employee::where('employee_id', $empid)->first();
            if (!$employee)
                return response()->json([
                    'message' => 'Employee not found',
                ], 404);

            if ($employee->id === 0)
                throw new \Exception('Employee not found');
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }

        return response()->json([
            'data' => $employee ?? null,
            'message' => $employee ? 'Success' : 'Records not found',
        ], 200);
    }
    public function getInfoByEmployeeIdwithImage($empid)
    {
        try {
            if ($empid == 'Kenneth')
                $empid = 'PH0067';

            $employee = Employee::where('employee_id', $empid)->first();
            if (!$employee) {
                return response()->json([
                    'message' => 'Employee not found',
                ], 404);
            }

            if ($employee->id === 0) {
                throw new \Exception('Employee not found');
            }

            // Ensure 'image' column exists and contains data
            //$imageData = $employee->user_image ? base64_encode($employee->user_image) : null;

            return response()->json([
                'data' => [
                    'employee' => $employee,
                    'user_image' => $employee->user_image
                ],
                'message' => 'Success'
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ], 500);
        }
    }

    public function getEmployeeLog($empid, $date = null, $category_id = [])
    {
        try {
            if ($empid == 'Kenneth') $empid = 'PH0067';
            $date = Carbon::parse($date) ?? Carbon::now();

            // $employee = Employee::find($empid);
            if (!$empid)
                throw new \Exception('Employee not found');

            $employee = Employee::where('employee_id', $empid)->first();
            if (!$employee)
                throw new \Exception('Employee ID ' . $empid . ' not found');

            $log = RunningApps::where('userid', $employee->id)
                ->where('date', $date->toDateString());

            if (count($category_id) > 0) {
                $log = $log->whereIn('category_id', $category_id);
            }

            $start = $log->orderBy('time')->get();
            $end = $log->whereNot('end_time', null)->orderBy('time')->get();
            $count = $log->count();
        } catch (\Exception $e) {
            return [
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ];
        }

        return $log->count() == 0 ? [] : [
            'start' => $start[0],
            'end' => $end[$count - 1],
            'date' => $date->toDateString(),
        ];
    }

    public function getEmployeeActivity($empid, $date = null)
    {
        try {
            // $categories = AppCategories::all();
            // $all = $this->getEmployeeLog($empid, $date);
            // $productive = $this->getEmployeeLog($empid, $date, $categories->where('is_productive', 1)
            //     ->pluck('id')->toArray());
            // $unproductive = $this->getEmployeeLog($empid, $date, $categories->where('is_productive', 0)
            //     ->pluck('id')->toArray());
            // $neutral = $this->getEmployeeLog($empid, $date, [6]);

            $user = Employee::where('employee_id', $empid)->first();

            // $track = TrackRecords::where('userid', $user->id)
            // $track = TrackRecords::where('userid', $user->id)
            //     ->where('datein', $date)
            //     ->orderBy('id', 'DESC')
            //     ->first();
            // 
            // if (!$track)
            //     return [
            //         'data' => []
            //     ];

            $first = RunningApps::where('userid', $user->id)
                ->where('date', $date)
                ->orderBy('time', 'ASC')
                ->first();

            $last = RunningApps::where('userid', $user->id)
                ->where('date', $date)
                ->orderBy('time', 'DESC')
                ->first();
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Internal Server Error!',
            ]);
        }

        return response()->json([
            'data' => [
                'all' => [
                    'start' => $first,
                    'end' => $last,
                    'date' => $date,
                ],
                // 'productive' => $productive,
                // 'unproductive' => $unproductive,
                // 'neutral' => $neutral
            ]
        ]);
    }

    public function recentLogs(Request $request)
    {
        $request->validate([
            'userid' => 'exists:accounts,id|required',
            'date' => 'date',
            'count' => 'numeric'
        ]);

        $limit = request()->has('count') ? $request->count : 20;
        $data = RunningApps::where('userid', $request->userid)
            ->where('date', $request->date)
            ->limit($limit)
            ->orderBy('time', 'DESC')
            ->get();

        return response()->json([
            'data' => $data,
            'count' => count($data)
        ]);
    }

    public function getAllEmployees()
    {
        $employees = Employee::all();
        return response()->json([
            'data' => $employees
        ]);
    }

    public function insertRequestApproval(Request $request)
    {

        $employee1 = Employee::where('id', $request->userid)->first();
        $requestApproval = RequestApproval::create([
            'managerid' => $employee1->team_id,
            'status' => $request->status ?? 'Pending',
            'userid' => $request->userid,
            'date' => $request->date,
            'start_time' => $request->start_time,
            'end_time' => $request->end_time,
            'description' => $request->description,
            'duration' => $request->duration
        ]);
        return response()->json([
            'data' => $requestApproval
        ]);
    }

    public function insertRequestApprovalEmployees(Request $request)
    {
        $requests = $request->input('requests', []);

        $responses = [];

        foreach ($requests as $req) {
            $employee1 = Employee::where('id', $req['userid'])->first();

            if (!$employee1) {
                continue;
            }

            $requestApproval = RequestApproval::create([
                'managerid' => $employee1->team_id,
                'status' => $req['status'] ?? 'Approved',
                'userid' => $req['userid'],
                'date' => $req['date'],
                'start_time' => $req['start_time'],
                'end_time' => $req['end_time'],
                'description' => $req['description'],
                'duration' => $req['duration'],
                'notes' => $req['notes']
            ]);

            $responses[] = $requestApproval;
        }

        return response()->json(['data' => $responses]);
    }

    public function insertRequestApprovaltest(Request $request)
    {

        $employee1 = Employee::where('id', $request->userid)->first();
        $requestApproval = RequestApproval::create([
            'managerid' => $employee1->team_id,
            'status' => $request->status ?? 'Pending',
            'userid' => $request->userid,
            'date' => $request->date,
            'start_time' => $request->start_time,
            'end_time' => $request->end_time,
            'description' => $request->description,
            'duration' => $request->duration
        ]);
        return response()->json([
            'data' => $requestApproval
        ]);
    }

    public function getAllRequest(Request $request)
    {

        $UserForApproval = RequestApproval::where('userid', $request->userid)
            ->where('date', $request->date)
            ->orderBy('id', 'DESC')
            ->get();

        return response()->json([
            'data' => $UserForApproval
        ]);
    }

    // public function getAllRequestWManager(Request $request)
    // {

    //     /* $UserForApproval = RequestApproval::where('managerid', $request->managerid)
    //         ->where('date', $request->date)
    //         ->orderBy('id', 'DESC')
    //         ->get();

    //     return response()->json([
    //         'data' => $UserForApproval
    //     ]);*/


    //     $UserForApproval = RequestApproval::with('employee')
    //         ->where('managerid', $request->managerid)
    //         ->where('date', $request->date)
    //         ->orderBy('id', 'DESC')
    //         ->get();

    //     return response()->json([
    //         'data' => $UserForApproval->map(function ($requestApproval) {
    //             return [
    //                 'id' => $requestApproval->id,
    //                 'userid' => $requestApproval->userid,
    //                 'user_name' => $requestApproval->employee->full_name, // Assuming you have a full_name accessor in Employee model
    //                 'managerid' => $requestApproval->managerid,
    //                 'description' => $requestApproval->description,
    //                 'status' => $requestApproval->status,
    //                 'notes' => $requestApproval->notes,
    //                 'start_time' => $requestApproval->start_time,
    //                 'end_time' => $requestApproval->end_time,
    //                 'date' => $requestApproval->date,
    //                 'created_at' => $requestApproval->created_at,
    //                 'updated_at' => $requestApproval->updated_at,
    //                 'duration' => $requestApproval->duration
    //             ];
    //         })
    //     ]);
    // }

    public function getAllRequestWManager(Request $request)
    {
        $date = Carbon::parse($request->date);
        $day_of_week = $date->dayOfWeek;
        $date_from = $date->copy()->subDays($day_of_week)->toDateString();
        $date_to = $date->copy()->addDays(6 - $day_of_week)->toDateString();

        $UserForApproval = RequestApproval::with('employee')
            ->where('managerid', $request->managerid)
            ->whereBetween('date', [$date_from, $date_to])
            ->orderBy('date', 'ASC')
            ->get();

        \Log::info('API Response', [
            'managerid' => $request->managerid,
            'range' => ['from' => $date_from, 'to' => $date_to],
            'data_count' => $UserForApproval->count(),
        ]);

        return response()->json([
            'data' => $UserForApproval->map(function ($requestApproval) {
                return [
                    'id' => $requestApproval->id,
                    'userid' => $requestApproval->userid,
                    'user_name' => $requestApproval->employee->full_name,
                    'managerid' => $requestApproval->managerid,
                    'description' => $requestApproval->description,
                    'status' => $requestApproval->status,
                    'notes' => $requestApproval->notes,
                    'start_time' => $requestApproval->start_time,
                    'end_time' => $requestApproval->end_time,
                    'date' => $requestApproval->date,
                    'created_at' => $requestApproval->created_at,
                    'updated_at' => $requestApproval->updated_at,
                    'duration' => $requestApproval->duration,
                ];
            }),
            'range' => [
                'from' => $date_from,
                'to' => $date_to,
            ],
        ]);
    }
    public function updateTransactionStatus(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'id' => 'required|integer|exists:request_approval,id',
            'status' => 'required|in:Approved,Rejected',
            'managerid' => 'required|integer|exists:request_approval,managerid'
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 400);
        }

        $approval = RequestApproval::where('id', $request->id)
            ->where('managerid', $request->managerid)
            ->first();

        if (!$approval) {
            return response()->json(['error' => 'Request not found or you do not have permission to update this request.'], 404);
        }

        $approval->status = $request->status;
        $approval->save();

        return response()->json([
            'message' => 'Status updated successfully',
            'data' => [
                'id' => $approval->id,
                'userid' => $approval->userid,
                'user_name' => $approval->employee->full_name,
                'managerid' => $approval->managerid,
                'description' => $approval->description,
                'status' => $approval->status,
                'notes' => $approval->notes,
                'start_time' => $approval->start_time,
                'end_time' => $approval->end_time,
                'date' => $approval->date,
                'created_at' => $approval->created_at,
                'updated_at' => $approval->updated_at,
                'duration' => $approval->duration
            ]
        ]);
    }


    public function getRequestbyid(Request $request)
    {



        $UserForApproval = RequestApproval::where('id', $request->id)
            ->first();

        return response()->json([
            'data' => $UserForApproval,
            'message' => $UserForApproval ? 'Success' : 'Records not found',
        ]);
    }


    public function updateUserForApproval(Request $request)
    {

        $user = Employee::find($request->id);
        $user->status = $request->status;
        $user->save();

        return $user;
    }
    // public function updateUserForApprovalbyId(Request $request)
    // {
    //     $user = RequestApproval::find($request->id);
    //     $user->status = $request->status;
    //     $user->notes = $request->notes;
    //     $user->save();
    //     return $user;
    // }


    public function updateUserForApprovalbyId(Request $request)
    {
        \Log::info("updateUserForApprovalbyId called with: ", $request->all());

        $user = RequestApproval::find($request->id);

        if (!$user) {
            \Log::warning("No RequestApproval found for ID: {$request->id}");
            return response()->json(['message' => 'Request not found'], 404);
        }

        \Log::info("Found RequestApproval record: ", $user->toArray());

        $oldStatus = $user->status;
        $user->status = $request->status;
        $user->notes = $request->notes;
        $user->save();

        \Log::info("RequestApproval updated from status {$oldStatus} to {$user->status}");
        \Log::info("RequestApproval duration: {$user->duration}");

        // Only update productive_duration if approved
        if (strcasecmp($request->status, 'Approved') === 0) {
            $extractTrackingData = ExtractTrackingData::where('employee_id', $user->userid)
                ->whereDate('date', $user->date)
                ->first();

            if ($extractTrackingData) {
                \Log::info("Found extract Tracking Data entry: ", $extractTrackingData->toArray());
                \Log::info("Old productive_duration: {$extractTrackingData->productive_duration}");
                \Log::info("Adding duration: {$user->duration} to productive_duration");

                $extractTrackingData->productive_duration += (int)$user->duration;
                $extractTrackingData->save();

                \Log::info("New productive_duration: {$extractTrackingData->productive_duration}");
            } else {
                \Log::warning("No ExtractTrackingData found for employee_id={$user->userid}, date={$user->date}");
            }
        }

        return $user;
    }

    public function updateuserImages(Request $request)
    {
        $user = Employee::where('employee_id', $request->input('employee_id'))->first();
        if (!$user) {
            return response()->json(['error' => 'User not found'], 404);
        }

        // Update the user_image with the base64 string
        $user->user_image = $request->input('user_image');

        // Save the user model
        $user->save();

        return response()->json($user);
    }

    public function getUserAnalyticsDaily($date = null, $teamid = null)
    {
        $date = Carbon::parse($date) ?? Carbon::now();

        $teams = AnalyticsApps::with('employee', 'category1', 'category2', 'category3', 'category4')
            ->where('teamid', $teamid)
            ->where('date', $date->toDateString())
            ->whereNotNull('userid')
            ->orderBy('id', 'desc')
            ->get();

        return response()->json([
            'data' => $teams ?? [],
            'message' => count($teams) > 0 ? 'Success' : 'Records not found',
        ]);
    }

    public function getTeamAnalyticsDaily($date = null, $teamid = null)
    {
        $date = Carbon::parse($date) ?? Carbon::now();

        $teams = AnalyticsApps::with('category1', 'category2', 'category3', 'category4', 'category5')
            ->where('teamid', $teamid)
            ->where('date', $date->toDateString())
            ->whereNull('userid')
            ->orderBy('id', 'desc')
            ->get();

        return response()->json([
            'data' => $teams ?? [],
            'message' => count($teams) > 0 ? 'Success' : 'No Records Found',
        ]);
    }
    public function getTeamAnalyticsHourlyApps($date = null, $teamid = null)
    {
        $date = Carbon::parse($date) ?? Carbon::now();

        $teams = AnalyticsHourlyApps::with('team', 'category1', 'category2', 'category3')
            ->where('teamid', $teamid)
            ->where('date', $date->toDateString())
            ->whereNull('userid')
            ->limit(24)
            ->orderBy('id', 'desc')
            ->get();

        return response()->json([
            'data' => $teams ?? [],
            'message' => count($teams) > 0 ? 'Success' : 'No Records Found',
        ]);
    }
    public function getAllEmployeesByTeam($teamid = null)
    {
        if (!$teamid) {
            return response()->json([
                'data' => [],
                'message' => 'Team ID is required.',
            ], 400);
        }

        $employees = Employee::with('team')
            ->where('team_id', $teamid)
            ->get();

        return response()->json([
            'data' => $employees ?? [],
            'message' => count($employees) > 0 ? 'Success' : 'No Records Found',
        ]);
    }
    // Update Employee Team
    public function updateEmployeeTeam(Request $request)
    {
        $validated = $request->validate([
            'employee_id' => 'required|exists:accounts,employee_id',
            'team_id' => 'required|exists:teams,id',
        ]);
        $employee = Employee::where('employee_id', $request->employee_id)->first();

        if (!$employee) {
            return response()->json([
                'message' => 'Employee not found.',
            ], 404);
        }

        $employee->team_id = $request->team_id;

        if ($employee->save()) {
            return response()->json([
                'message' => 'Employee team updated successfully.',
                'data' => $employee,
            ], 200);
        }

        return response()->json([
            'message' => 'Failed to update employee team.',
        ], 500);
    }
    public function getAllUsers()
    {
        try {
            // Fetch all users
            $users = User::all();

            return response()->json([
                'message' => 'Users fetched successfully.',
                'data' => $users,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch users.',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    public function addAdminUser(Request $request)
    {
        // Validate request data
        $validated = $request->validate([
            'name'        => 'required|string|max:255',
            'email'       => 'required|email|unique:users,email',
            'employee_id' => 'required|string|max:100',
            'department'  => 'required|string|max:100',
            'password'    => 'required|string|min:8',
            'type'        => 'required|in:manager,c-level,bu',
        ]);

        try {
            // Hash the password before creating user
            $validated['password'] = bcrypt($validated['password']);

            // Create user directly using validated data
            $createduser = User::create([
                'name'     => $validated['name'],
                'email'  => $validated['email'],
                'employee_id'    => $validated['employee_id'],
                'department'  => $validated['department'],
                'password'    => $validated['password'],
                'type'        => $validated['type'],
            ]);

            // Create initial team
            ManagerTeam::create([
                'team_id' => 35,
                'manager_id' => $createduser->id,
            ]);

            return response()->json([
                'data'    => $createduser,
                'message' => 'User successfully created.',
            ], 201); // Use HTTP status code 201 (Created)

        } catch (\Exception $e) {
            Log::error('Error creating admin user', ['error' => $e->getMessage()]);

            return response()->json([
                'error'   => 'Failed to create user.',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    public function addShiftsSchedule(Request $request)
    {


        try {
            $validated = $request->validate([
                'user_id' => 'required',
                'valid_from' => 'required|date',
                'valid_to' => 'required|date',
                'start_time' => 'required',
                'duration' => 'required|numeric',
                'type' => 'required',
                'added_by' => 'required',

                'schedules' => 'required|array',
                'schedules.*.date_from' => 'required|date',
                'schedules.*.date_to' => 'required|date',
                'schedules.*.start_time' => 'required',
                'schedules.*.end_time' => 'required',
            ], [
                // 🔽 Custom error messages
                'user_id.required' => 'The user ID is required.',
                'valid_from.required' => 'The start date (valid from) is required.',
                'valid_from.date' => 'The start date must be a valid date.',
                'valid_to.required' => 'The end date (valid to) is required.',
                'valid_to.date' => 'The end date must be a valid date.',
                'start_time.required' => 'The start time is required.',
                'duration.required' => 'The duration is required.',
                'duration.numeric' => 'The duration must be a numeric value.',
                'type.required' => 'The shift type is required.',
                'added_by.required' => 'The added by field is required.',

                'schedules.required' => 'At least one shift schedule is required.',
                'schedules.array' => 'Schedules must be an array.',

                'schedules.*.date_from.required' => 'The "date from" in schedule is required.',
                'schedules.*.date_from.date' => 'The "date from" in schedule must be a valid date.',
                'schedules.*.date_to.required' => 'The "date to" in schedule is required.',
                'schedules.*.date_to.date' => 'The "date to" in schedule must be a valid date.',
                'schedules.*.start_time.required' => 'The start time in schedule is required.',
                'schedules.*.end_time.required' => 'The end time in schedule is required.',
            ]);

            // $hasConflict = Shifts::where('user_id', $validated['user_id'])
            //     ->where(function ($query) use ($validated) {
            //         $query->whereDate('valid_from', '<=', $validated['valid_to'])
            //             ->whereDate('valid_to', '>=', $validated['valid_from']);
            //     })
            //     ->exists();

            // if ($hasConflict) {
            //     return response()->json([
            //         'error' => 'Schedule conflict detected!',
            //         'message' => 'The shift overlaps with an existing shift. Please choose a different date range.',
            //     ], 409); // HTTP 409 Conflict
            // }

            // $shift = Shifts::create($validated);
            $shift = Shifts::create([
                'user_id'     => $validated['user_id'],
                'valid_from'  => $validated['valid_from'],
                'valid_to'    => $validated['valid_to'],
                'start_time'  => $validated['start_time'],
                'duration'    => $validated['duration'],
                'type'        => $validated['type'],
                'added_by'    => $validated['added_by'],
            ]);

            // Create related schedules
            foreach ($validated['schedules'] as $schedule) {
                ShiftSchedule::create([
                    'shift_id'   => $shift->id,
                    'date_from'  => $schedule['date_from'],
                    'date_to'    => $schedule['date_to'],
                    'start_time' => $schedule['start_time'],
                    'end_time'   => $schedule['end_time'],
                ]);
            }

            return response()->json([
                'shift' => $shift,
                'message' => "Shift and schedule successfully saved.",
            ], 201);
        } catch (\Exception $e) {
            \Log::error("ShiftSchedule Error: " . $e->getMessage());

            return response()->json([
                'error' => "Something went wrong during saving.",
                'message' => $e->getMessage(),
            ], 501);
        }
    }

    public function updateShiftsSchedule(Request $request, $id)
    {
        try {
            $validated = $request->validate([
                'user_id' => 'required',
                'valid_from' => 'required|date',
                'valid_to' => 'required|date',
                'start_time' => 'required',
                'duration' => 'required|numeric',
                'type' => 'required',
                'added_by' => 'required',

                'schedules' => 'required|array',
                'schedules.*.date_from' => 'required|date',
                'schedules.*.date_to' => 'required|date',
                'schedules.*.start_time' => 'required',
                'schedules.*.end_time' => 'required',
            ]);

            // Check for conflicts excluding the current shift ID
            // $hasConflict = Shifts::where('user_id', $validated['user_id'])
            //     ->where('id', '!=', $id)
            //     ->where(function ($query) use ($validated) {
            //         $query->whereDate('valid_from', '<=', $validated['valid_to'])
            //             ->whereDate('valid_to', '>=', $validated['valid_from']);
            //     })
            //     ->exists();

            // if ($hasConflict) {
            //     return response()->json([
            //         'error' => 'Schedule conflict detected!',
            //         'message' => 'The shift overlaps with an existing shift.',
            //     ], 409);
            // }

            // Update the main shift
            $shift = Shifts::findOrFail($id);
            $shift->update([
                'user_id' => $validated['user_id'],
                'valid_from' => $validated['valid_from'],
                'valid_to' => $validated['valid_to'],
                'start_time' => $validated['start_time'],
                'duration' => $validated['duration'],
                'type' => $validated['type'],
                'added_by' => $validated['added_by'],
            ]);

            // Delete old schedules
            ShiftSchedule::where('shift_id', $shift->id)->delete();

            // Create new schedules
            foreach ($validated['schedules'] as $schedule) {
                ShiftSchedule::create([
                    'shift_id' => $shift->id,
                    'date_from' => $schedule['date_from'],
                    'date_to' => $schedule['date_to'],
                    'start_time' => $schedule['start_time'],
                    'end_time' => $schedule['end_time'],
                ]);
            }

            return response()->json([
                'shift' => $shift,
                'message' => 'Shift updated and schedules replaced successfully.',
            ], 200);
        } catch (\Exception $e) {
            \Log::error("Shift Update Error: " . $e->getMessage());

            return response()->json([
                'error' => 'Something went wrong.',
                'message' => $e->getMessage(),
            ], 500);
        }
    }
    public function updateScreenshot(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'scbool' => 'nullable|boolean',
            'scinterval' => 'nullable|integer|min:1800|max:14400',
        ], [
            'scbool.boolean' => 'The scbool field must be true or false.',
            'scinterval.integer' => 'The scinterval must be a number.',
            'scinterval.min' => 'The scinterval must be at least 1800 seconds.',
            'scinterval.max' => 'The scinterval may not be greater than 14400 seconds.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed.',
                'errors' => $validator->errors()
            ], 422);
        }

        $employee = Employee::findOrFail($id);

        // Apply defaults
        // $scbool = $request->filled('scbool') ? $request->boolean('scbool') : false;
        // $scinterval = $request->filled('scinterval') ? (int) $request->scinterval : 1800;



        // $employee->scbool = $scbool;
        // $employee->scinterval = $scinterval;
        if ($request->has('scbool')) {
            $employee->scbool = $request->boolean('scbool');  // Update with the provided value
        }

        // Only update scinterval if it's provided in the request
        if ($request->has('scinterval')) {
            $employee->scinterval = (int) $request->scinterval;  // Update with the provided value
        }


        $employee->save();

        return response()->json([
            'message' => 'Employee updated successfully.',
            'data' => $employee,
        ]);
    }


    public function getcreenshotInfo($id)
    {

        $employee = Employee::findOrFail($id);

        // return response()->json([
        //     'scbool' => $employee->scbool ?? false,      // default to false if null
        //     'scinterval' => $employee->scinterval ?? 1800, // default to 1800 if null
        // ]);
        return response()->json([
            'scbool' => $employee->scbool ?? false,      // default to false if null
            'scinterval' => $employee->scinterval ?? 1800, // default to 1800 if null
        ], 200);
    }
    public function managerteamaccessemailnotif($id, $currentValue)
    {

        $managerTeam = ManagerTeam::findOrFail($id);

        if ($currentValue === "true") {
            $managerTeam->email_notif = 1;
        } else {
            $managerTeam->email_notif = 0;
        }

        $managerTeam->save();

        return response()->json([
            'message' => 'Employee updated successfully.',
            'data' => $managerTeam,
        ]);
    }


    public function getEmployeesDatawCatM(Request $request)
    {
        $request->validate([
            'teamid' => 'required|exists:teams,id',
        ]);

        $teamid = $request->teamid;
        $emps_under = Employee::where('team_id', $teamid)->pluck('id')->toArray();

        $shifts = [];
        $shifts_infos = [];
        $employees_apps = collect();
        $EmployeesForApproval = [];
        $dateString = $teamid;
        foreach ($emps_under as $emp) {
            $date = Carbon::parse($request->date) ?? Carbon::now();
            $dateString = $date->toDateString();

            $shift = Shifts::where('user_id', $emp)
                ->where('valid_from', '<=', $dateString)
                ->where('valid_to', '>=', $dateString)
                ->orderBy('id', 'desc')
                ->first();

            $shifts[$emp] = $shift;

            $shiftSchedule = null;
            $shiftStart = null;
            $shiftEnd = null;
            $isOvernight = false;

            if ($shift) {
                $shiftSchedule = ShiftSchedule::where('shift_id', $shift->id)
                    ->where(function ($query) use ($dateString) {
                        $query->where('date_from', $dateString);
                    })
                    ->first();

                if ($shiftSchedule) {
                    $shiftStart = Carbon::parse($shiftSchedule->date_from . ' ' . $shiftSchedule->start_time);
                    $shiftEnd = Carbon::parse($shiftSchedule->date_to . ' ' . $shiftSchedule->end_time);

                    // Only consider it overnight if the dates are different OR time wraps around midnight
                    if ($shiftSchedule->date_from != $shiftSchedule->date_to) {
                        $isOvernight = true;
                    } elseif ($shiftEnd->lt($shiftStart) && $shiftStart->diffInHours($shiftEnd) > 12) {
                        // If same date but end time is before start time and difference > 12 hours
                        $shiftEnd->addDay();
                        $isOvernight = true;
                    }
                }
            }

            // If no shift schedule found, use midnight to midnight of the requested date
            if (!$shiftSchedule) {
                $shiftStart = Carbon::parse($dateString . ' 00:00:00');
                $shiftEnd = Carbon::parse($dateString . ' 23:59:59');
            }

            $shifts_infos[$emp] = $shiftSchedule ? [
                'start' => $shiftStart->format('Y-m-d H:i:s'),
                'end' => $shiftEnd->format('Y-m-d H:i:s'),
                'is_overnight' => $isOvernight,
            ] : [
                'start' => $shiftStart->format('Y-m-d H:i:s'),
                'end' => $shiftEnd->format('Y-m-d H:i:s'),
                'is_overnight' => false
            ];

            // Query for RunningApps within the shift time
            $apps = RunningApps::with('categoryteam')
                ->where('userid', $emp)
                ->where(function ($query) use ($shiftStart, $shiftEnd) {
                    $query->where(function ($q) use ($shiftStart, $shiftEnd) {
                        // Records that start before shift ends AND end after shift starts
                        $q->where(function ($q2) use ($shiftEnd) {
                            $q2->where('date', '<', $shiftEnd->format('Y-m-d'))
                                ->orWhere(function ($q3) use ($shiftEnd) {
                                    $q3->where('date', $shiftEnd->format('Y-m-d'))
                                        ->where('time', '<', $shiftEnd->format('H:i:s'));
                                });
                        })
                            ->where(function ($q2) use ($shiftStart) {
                                $q2->where('date', '>', $shiftStart->format('Y-m-d'))
                                    ->orWhere(function ($q3) use ($shiftStart) {
                                        $q3->where('date', $shiftStart->format('Y-m-d'))
                                            ->where('end_time', '>', $shiftStart->format('H:i:s'));
                                    });
                            });
                    });
                })
                ->get();

            if (!$apps->isEmpty()) {
                $employees_apps = $employees_apps->merge($apps);
            }

            // Query for RequestApproval within the shift time
            $UserForApproval = RequestApproval::where('userid', $emp)
                ->where(function ($query) use ($shiftStart, $shiftEnd) {
                    $query->where(function ($q) use ($shiftStart, $shiftEnd) {
                        // Records that start before shift ends AND end after shift starts
                        $q->where(function ($q2) use ($shiftEnd) {
                            $q2->where('date', '<', $shiftEnd->format('Y-m-d'))
                                ->orWhere(function ($q3) use ($shiftEnd) {
                                    $q3->where('date', $shiftEnd->format('Y-m-d'))
                                        ->where('start_time', '<', $shiftEnd->format('H:i:s'));
                                });
                        })
                            ->where(function ($q2) use ($shiftStart) {
                                $q2->where('date', '>', $shiftStart->format('Y-m-d'))
                                    ->orWhere(function ($q3) use ($shiftStart) {
                                        $q3->where('date', $shiftStart->format('Y-m-d'))
                                            ->where('end_time', '>', $shiftStart->format('H:i:s'));
                                    });
                            });
                    });
                })
                ->get();
            $EmployeesForApproval[$emp] = $UserForApproval;
            $data_tmp = $apps->groupBy('categoryteam.is_productive');
            $type_keys = [0, 1, 2];
            $types = ['unproductive', 'productive', 'neutral'];

            $apps = [];
            foreach ($type_keys as $t) {
                $apps[$types[$t]] = $data_tmp[(string)$t] ?? [];
            }
        }

        $data_tmp = $employees_apps->groupBy('categoryteam.is_productive');
        $type_keys = [0, 1, 2];
        $types = ['unproductive', 'productive', 'neutral'];

        $employees_apps = [];
        foreach ($type_keys as $t) {
            $employees_apps[$types[$t]] = $data_tmp[(string)$t] ?? [];
        }

        return response()->json([
            'shifts' => $shifts,
            'shift_infos' => $shifts_infos,
            'message' => 'Success',
            'date' => $dateString,
            'standbylists' => $EmployeesForApproval,
            'data' => $employees_apps
        ], 200);
    }

    public function getEmployeesDatawCatMWeekly(Request $request)
    {
        $request->validate([
            'teamid' => 'required|exists:teams,id',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
        ]);

        $teamid = $request->teamid;
        $start = Carbon::parse($request->start_date);
        $end = Carbon::parse($request->end_date);

        $groupedData = [];
        $weeklyStandby = [];

        for ($date = $start->copy(); $date->lte($end); $date->addDay()) {
            $subRequest = new Request([
                'teamid' => $teamid,
                'date' => $date->toDateString(),
            ]);

            $subResult = $this->getEmployeesDatawCatM($subRequest)->getData(true);
            $merged = array_merge(
                $subResult['data']['productive'] ?? [],
                $subResult['data']['unproductive'] ?? [],
                $subResult['data']['neutral'] ?? []
            );

            foreach ($merged as $entry) {
                $userid = $entry['userid'] ?? null;
                if (!$userid) continue;

                $dayKey = $date->toDateString();
                if (!isset($groupedData[$dayKey])) {
                    $groupedData[$dayKey] = [];
                }

                if (!isset($groupedData[$dayKey][$userid])) {
                    $groupedData[$dayKey][$userid] = [];
                }

                $groupedData[$dayKey][$userid][] = $entry;
            }

            $standbylistForDay = $subResult['standbylists'] ?? [];
            $weeklyStandby[$date->toDateString()] = $standbylistForDay;
        }

        return response()->json([
            'message' => 'Grouped weekly data retrieved successfully',
            'range' => [$start->toDateString(), $end->toDateString()],
            'data' => $groupedData,
            'standbylists' => $weeklyStandby,
        ]);
    }
}
