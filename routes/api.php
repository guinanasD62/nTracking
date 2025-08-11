<?php

use App\Http\Controllers\Api\ActivityTrackController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\AppCategoriesController;
use App\Http\Controllers\Api\EmployeeController;
use App\Http\Controllers\Api\RunningAppsController;
use App\Http\Controllers\Api\TimeLogsController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\DashboardWidgetController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\ProjectMemberRoleController;
use App\Http\Controllers\Api\TenantController;
use App\Models\ExportHistory;
use App\Models\Settings;
use App\Models\TrackRecords;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Redis;
use Illuminate\Support\Facades\DB;
/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::middleware(['tenant', 'auth:sanctum'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::apiResource('/users', UserController::class);

    Route::get('/download/{filename}', [UserController::class, 'downloadFile']);
    // Route::apiResource('/categories', AppCategoriesController::class);
    Route::apiResource('/runningapps', RunningAppsController::class);
    Route::apiResource('/employees', EmployeeController::class);
    Route::apiResource('/timelogs', TimeLogsController::class);

    Route::get('/employee/{id}', [EmployeeController::class, 'getEmployeeById']);
    Route::get('/teams', [EmployeeController::class, 'getTeams']);
    Route::get('/accounts', [EmployeeController::class, 'getAccounts']);
    Route::get('/allTeams', [EmployeeController::class, 'getAllTeams']);
    Route::post('/manager-team/add', [EmployeeController::class, 'addTeamToManager']);
    Route::delete('/manager-team/remove', [EmployeeController::class, 'removeTeamFromManager']);
    Route::post('/teams', [EmployeeController::class, 'addTeams']);
    Route::get('/users', [EmployeeController::class, 'getAllUsers']);
    Route::put('/managerteamaccessemailnotif/{id}/{currentValue}', [EmployeeController::class, 'managerteamaccessemailnotif']);
    Route::put('/employeesscreenshot/{id}', [EmployeeController::class, 'updateScreenshot']);
    Route::post('/users/add', [EmployeeController::class, 'addAdminUser']);


    // Categories
    Route::get('/categories', [AppCategoriesController::class, 'index']);
    Route::get('/categories/team', [AppCategoriesController::class, 'indexTeam']);
    Route::get('/categories/{id}', [AppCategoriesController::class, 'show']);
    Route::post('/categories', [AppCategoriesController::class, 'store']);
    Route::post('/categoriesTeam', [AppCategoriesController::class, 'storeTeam']);
    Route::put('/categories/{id}', [AppCategoriesController::class, 'update']);
    Route::put('/categoriesTeam/{id}', [AppCategoriesController::class, 'updateCatTeam']);
    Route::delete('/categories/{id}', [AppCategoriesController::class, 'destroy']);

    // Settings
    Route::post('/reset-password', [UserController::class, 'resetPassword']);
    Route::post('/reset-user-password', [UserController::class, 'resetUserPassword']);

    // Dashboard
    Route::post('/dashboard/apps', [EmployeeController::class, 'getAllDailyOpenedApps']);
    Route::post('/dashboard/categoryapps', [EmployeeController::class, 'getAllDailyOpenedByCategory']);
    Route::get('/dashboard/workhrs/{date?}/{teamid?}', [EmployeeController::class, 'getWorkHrs']);
    Route::get('/suspiciousAlert', [EmployeeController::class, 'getSuspiciousAlert']);

    // Productivity Dashboard
    Route::get('/productivity/team/{team_id}/{date?}', [ActivityTrackController::class, 'getTeamProductivityData']);
    Route::get('/productivity/duration', [ActivityTrackController::class, 'getNeutralProductiveDuration']);

    // Employees
    Route::get('/employees/absent', [EmployeeController::class, 'absent']);
    Route::get('/employees/getbyTeamID/{team_id}', [EmployeeController::class, 'getEmployeeByTeamID']);
    Route::get('/employees/anomaly', [EmployeeController::class, 'anomaly']);
    Route::get('/employees/runningapps', [EmployeeController::class, 'runningapps']);
    Route::post('/employees/apps', [EmployeeController::class, 'getEmployeeApps']);
    Route::post('/employees/productivity', [EmployeeController::class, 'getProductivity']);
    Route::get('/employees/team/{team}', [EmployeeController::class, 'getEmployeesByTeam']);
    Route::get('/employees/team/status/{team?}', [EmployeeController::class, 'getEmployeesStatus']);

    // Activity Tracking
    Route::get('/activity/employee/{userid}/{date?}', [ActivityTrackController::class, 'getEmployeeActivity']);
    Route::get('/activity/time-log/{userid}/{date?}', [EmployeeController::class, 'getTimeLogByEmployee']);

    // Reports & Analytics //* 2
    Route::get('/reports/attendance/{from}/{to?}', [EmployeeController::class, 'getAttendanceReport']);
    Route::get('/reports/attendance-ensoul/{from}/{to?}', [EmployeeController::class, 'getAttendance']);
    Route::get('/reports/tracking/{from}/{to?}', [EmployeeController::class, 'getTrackingReport']);
    Route::get('/reports/applications/{from}/{to?}', [EmployeeController::class, 'getApplicationReport']);
    Route::get('/reports/bugs', [ReportController::class, 'getBugReports']);
    Route::put('/reports/bugs', [ReportController::class, 'insertBugReports']);
    Route::get('/reports/anomalies', [ReportController::class, 'getAnomalyReport']);
    Route::get('/reports/history', [ReportController::class, 'getReportHistoryByManager']);
    Route::post('/report/update-history', [ReportController::class, 'updateReportHistory']);

    Route::get('/reports/download', [ReportController::class, 'downloadReports']);

    // UserApproval
    Route::get('/userapproval/{teamid?}', [EmployeeController::class, 'getUserForApproval']);
    Route::post('/user-approval/update', [EmployeeController::class, 'updateUserForApproval']);

    // Attendance
    Route::get('/attendance/weekly/{date?}/{teamid?}', [EmployeeController::class, 'getWeeklyAttendance']);

    // Utilization
    Route::put('/runutilization/weekly/{date?}/{teamid?}', [EmployeeController::class, 'runWeeklyUtilization']);
    Route::get('/utilization/weekly/{date?}/{teamid?}', [EmployeeController::class, 'getWeeklyUtilization']);
    Route::get('/utilization/monthly/{date?}/{teamid?}', [EmployeeController::class, 'getMonthlyUtilization']);
    Route::put('/runutilization/monthly/{date?}/{teamid?}', [EmployeeController::class, 'runMonthlyUtilization']);
    Route::post('/addshift', [EmployeeController::class, 'addShiftsSchedule']);
    Route::post('/update-shift/{id}', [EmployeeController::class, 'updateShiftsSchedule']);
    Route::put('/employeesscreenshot/{id}', [EmployeeController::class, 'updateScreenshot']);
    Route::get('/getscreenshot/{id}', [EmployeeController::class, 'getcreenshotInfo']);




    // Analytics Dashboard
    Route::get('/analytics/{date?}/{teamid?}', [EmployeeController::class, 'getUserAnalyticsDaily']);
    Route::get('/analytics-team/{date?}/{teamid?}', [EmployeeController::class, 'getTeamAnalyticsDaily']);
    Route::get('/analytics-hourly-apps-team/{date?}/{teamid?}', [EmployeeController::class, 'getTeamAnalyticsHourlyApps']);

    // User Management
    Route::get('/all-employees/{teamid?}', [EmployeeController::class, 'getAllEmployeesByTeam']);
    Route::put('/update-employee-team', [EmployeeController::class, 'updateEmployeeTeam']);

    // NEW API HERE
    Route::put('/record', [RunningAppsController::class, 'recordLog'])->name('record');
    Route::put('/record2', [RunningAppsController::class, 'recordLog2'])->name('record2');
    Route::patch('/record', [RunningAppsController::class, 'updateLog'])->name('record-update');
    Route::get('/apps/neutral', [RunningAppsController::class, 'getNeutralApps']);
    Route::get('/duplicates', [RunningAppsController::class, 'getAllDubplicates']);
    Route::get('/recordChecking', [RunningAppsController::class, 'checkRecord']);

    Route::put('/record/vdi', [RunningAppsController::class, 'recordVDILog']);

    // TEST API
    Route::put('/record-test', [RunningAppsController::class, 'recordLogTest']);
    Route::get('/testtracking/data/{empid}/{date?}', [TimeLogsController::class, 'testGraphData']);

    Route::get('/employee/info/{empid}', [EmployeeController::class, 'getInfoByEmployeeId']);
    Route::get('/employee/infoV/{empid}/{version}', [EmployeeController::class, 'getInfoByEmployeeIdV']);
    Route::get('/employee/infoVV/{empid}/{version}/{updator_version}', [EmployeeController::class, 'getInfoByEmployeeIdVV']);
    Route::get('/employee/infoVVV', [EmployeeController::class, 'getInfoByEmployeeIdVVV']);
    Route::get('/employee/infowV/{empid}', [EmployeeController::class, 'getInfoByEmployeeIdWV']);
    Route::get('/employee/infowithimg/{empid}', [EmployeeController::class, 'getInfoByEmployeeIdwithImage']);
    Route::put('/employee/updateUserImage', [EmployeeController::class, 'updateuserImages']);
    Route::get('/employee/log/{empid}/{date}', [EmployeeController::class, 'getEmployeeActivity']);
    Route::get('/employee/status/{empid}', [ActivityTrackController::class, 'getActiveStatus']);
    Route::patch('/employee/status', [ActivityTrackController::class, 'updateActiveStatus']);

    // Tracking
    Route::get('/tracking/data/{empid}/{date?}', [TimeLogsController::class, 'graphData']);
    Route::get('/redis/tracking/data/{empid}/{date}', [TimeLogsController::class, 'redisGraphData']);
    Route::get('/tracking/apps/data', [TimeLogsController::class, 'getAppData']);
    Route::get('/tracking/apps/userdata', [TimeLogsController::class, 'getUserData']);
    Route::get('/test-tracking/apps/data', [TimeLogsController::class, 'getAppDataTest']);
    Route::get('/tracking/employee', [ActivityTrackController::class, 'getActivityByEmployee']);
    Route::get('/tracking/recent', [EmployeeController::class, 'recentLogs']);
    Route::get('/tracking/apps/userdatawcat', [TimeLogsController::class, 'getUserDatawCat']);
    Route::get('/tracking/apps/userdatawcatm', [TimeLogsController::class, 'getUserDatawCatM']);
    Route::get('/tracking/apps/test', [TimeLogsController::class, 'test']);

    Route::get('/tracking/apps/employeesdatawcatm', [EmployeeController::class, 'getEmployeesDatawCatM']);
    Route::get('/tracking/apps/employeesdatawcatmweekly', [EmployeeController::class, 'getEmployeesDatawCatMWeekly']);

    Route::get('/employees-all', [EmployeeController::class, 'getAllEmployees']);

    Route::put('/insertRequest', [EmployeeController::class, 'insertRequestApproval']);
    Route::post('/insertRequestEmployees', [EmployeeController::class, 'insertRequestApprovalEmployees']);
    Route::get('/viewRequestApproval', [EmployeeController::class, 'getAllRequest']);
    Route::get('/viewRequest', [EmployeeController::class, 'getRequestbyid']);
    Route::get('/viewRequestApprovalWManager', [EmployeeController::class, 'getAllRequestWManager']);
    Route::put('/insertRequesttest', [EmployeeController::class, 'insertRequestApprovaltest']);
    Route::post('/approvedRequestApproval', [EmployeeController::class, 'updateTransactionStatus']);
    Route::post('/updateRequest', [EmployeeController::class, 'updateUserForApprovalbyId']);
    Route::get('/testreturn', [EmployeeController::class, 'returntest']);
    Route::delete('/deleteUserData', [RunningAppsController::class, 'deleteUserData']);

    Route::get('/reverb', [AuthController::class, 'testReverb']);

    // Widgets
    Route::get('/dashboard/all-widgets', [DashboardWidgetController::class, 'getAllWidgets']);
    Route::get('/dashboard/widgets', [DashboardWidgetController::class, 'index']);
    Route::post('/dashboard/widgets', [DashboardWidgetController::class, 'store']);

    // Tickets
    Route::post('/tickets/new', [TicketController::class, 'new']);
    Route::post('/tickets/comment', [TicketController::class, 'addcomment']);
    Route::get('/tickets/view/{id}', [TicketController::class, 'view']);
    Route::get('/tickets/viewbyid/{id}', [TicketController::class, 'viewbyid']);
    Route::get('/tickets/getproject', [TicketController::class, 'getAllProjects']);
    Route::get('/tickets/getproject/{id}', [TicketController::class, 'getProjectId']);
    Route::get('/tickets/getstatus', [TicketController::class, 'getStatus']);
    Route::get('/tickets/getstatus/{id}', [TicketController::class, 'getStatusId']);
    Route::get('/tickets/getpriority', [TicketController::class, 'getPriority']);
    Route::get('/tickets/getpriority/{id}', [TicketController::class, 'getPriorityId']);
    Route::get('/tickets/getproject/member/{id}', [TicketController::class, 'getProjectMember']);
    Route::get('/tickets/getproject/members/{projectid}', [TicketController::class, 'getProjectMembers']);
    Route::get('/tickets/assignee/{id}', [TicketController::class, 'assigneebyid']);
    Route::get('/tickets/recent/{id}', [TicketController::class, 'recentbyid']);
    Route::get('/tickets/open/{id}', [TicketController::class, 'opentickets']);
    Route::get('/tickets', [TicketController::class, 'index']);
    Route::put('/tickets/start', [TicketController::class, 'updateTicketStart']);
    Route::put('/tickets/pause', [TicketController::class, 'updateTicketPause']);
    Route::put('/tickets/done', [TicketController::class, 'updateTicketDone']);
    Route::put('/tickets/reject', [TicketController::class, 'updateTicketReject']);
    Route::put('/tickets/updateassignee', [TicketController::class, 'updateTicketAssignee']);
    Route::put('/tickets/updatepriority', [TicketController::class, 'updateTicketpriority']);
    Route::apiResource('/projects', ProjectController::class);
    Route::get('/projects/{id}/members', [ProjectMemberRoleController::class, 'getProjectMemberData']);
    Route::post('/projects/members', [ProjectMemberRoleController::class, 'store']);
    Route::get('/tickets/analytics/daily', [TicketController::class, 'getDailyAnalytics']);
    Route::get('/tickets/analytics/monthly', [TicketController::class, 'getMonthlyAnalytics']);
    Route::get('/tickets/analytics/daily-priority', [TicketController::class, 'getDailyAnalyticsByPriority']);
    Route::get('/tickets/analytics/monthly-priority', [TicketController::class, 'getMonthlyAnalyticsByPriority']);

    Route::post('/storesc', [AuthController::class, 'storeScreenshot']);
});

Route::middleware(['tenant'])->post('/signup', [AuthController::class, 'signup']);
Route::middleware('tenant')->post('/login', [AuthController::class, 'login']);

// employee registration
Route::middleware(['tenant'])->post('/register', [AuthController::class, 'register']);
Route::middleware(['tenant'])->post('/registerwithimg', [AuthController::class, 'registertestingwithimage']);
Route::middleware(['tenant'])->post('/app-login', [AuthController::class, 'appLogin']);


Route::middleware(['tenant'])->get('/images/user/{userid}/{date}', [AuthController::class, 'getByUserId']);
Route::middleware(['tenant'])->post('/images', [AuthController::class, 'store']);

Route::middleware(['tenant'])->get('/positions', [EmployeeController::class, 'getPositions']);


Route::middleware(['tenant'])->get('/employees/image/{id}', [EmployeeController::class, 'getImageById']);
Route::middleware(['tenant'])->get('/forcelogout/{id}', [AuthController::class, 'forceLogout']);
Route::middleware(['tenant'])->get('/minimum/speed', [RunningAppsController::class, 'getMinSpeed']);
Route::middleware(['tenant'])->get('/minimum/settings', [RunningAppsController::class, 'getSettings']);

Route::middleware(['tenant'])->get('/latest', function () {
    $type  = request('type') ?? 'application';


    $table = $type == 'updator' ? 'tblAppUpdatorVersion' : 'tblappversion';
    // $latest = DB::table($table)->orderBy('id', 'desc')->first();

    $versions = DB::table($table)
        ->orderBy('id', 'desc')
        ->limit(2)
        ->get();


    $latest = $versions[0] ?? null;
    $previous = $versions[1] ?? null;

    $sharedAccountsValue = DB::table('tblSettings')->where('type', 'sharedAccounts')->value('value');

    if ($latest) {
        $latest->sharedAccounts = $sharedAccountsValue;
    }

    $latest->sharedAccounts = $sharedAccountsValue;


    $latest->previousVersion = $previous;


    return response()->json([
        'data' => $latest,
        'message' => 'Success',
        'type' => $type,
    ], 200);
});

Route::middleware(['tenant'])->get('/versions', function () {
    $versions = DB::table('tblappversion')->orderBy('id', 'desc')->get();
    return response()->json([
        'data' => $versions,
        'message' => 'Success'
    ], 200);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/tenants', [TenantController::class, 'index']);
    Route::post('/tenants', [TenantController::class, 'store']);
});

Route::get('/tenants/verify', [TenantController::class, 'verify']);

Route::post('/forgot-password/user', function (Request $request) {
    $request->validate(['email' => 'required|email']);

    $status = Password::broker('employees')->sendResetLink(
        $request->only('email')
    );

    return response()->json(['message' => __($status)], $status === Password::RESET_LINK_SENT ? 200 : 400);
});


Route::middleware(['tenant'])->post('/forgot-password/admin', function (Request $request) {
    $request->validate(['email' => 'required|email']);

    $status = Password::broker('users')->sendResetLink(
        $request->only('email')
    );

    return response()->json(['message' => __($status)], $status === Password::RESET_LINK_SENT ? 200 : 400);
});


Route::middleware(['tenant'])->post('/reset-password/user', function (Request $request) {
    $request->validate([
        'token' => 'required',
        'email' => 'required|email',
        'password' => 'required|string|min:8|confirmed',
    ]);

    $status = Password::broker('employees')->reset(
        $request->only('email', 'password', 'password_confirmation', 'token'),
        function ($user, $password) {
            $user->forceFill(['password' => bcrypt($password)])->save();
        }
    );

    return response()->json(['message' => __($status)], $status === Password::PASSWORD_RESET ? 200 : 400);
});


Route::middleware(['tenant'])->post('/reset-password/admin', function (Request $request) {
    $request->validate([
        'token' => 'required',
        'email' => 'required|email',
        'password' => 'required|string|min:8|confirmed',
    ]);

    $status = Password::broker('users')->reset(
        $request->only('email', 'password', 'password_confirmation', 'token'),
        function ($admin, $password) {
            $admin->forceFill(['password' => bcrypt($password)])->save();
        }
    );

    return response()->json(['message' => __($status)], $status === Password::PASSWORD_RESET ? 200 : 400);
});

Route::middleware(['tenant'])->get('/phpinfo', function () {
    phpinfo();
})->name('phpinfo');
