<?php

namespace App\Http\Controllers\Api;

use App\Events\ReportExported;
use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\SignupRequest;

use App\Http\Requests\EmployeeLoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\AppCategories;
use App\Models\Employee;
use App\Models\ExportHistory;
use App\Models\Images;
use App\Models\Position;
use App\Models\Team;
use App\Models\TrackRecords;
use App\Models\User;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\PersonalAccessToken;
use Storage;
use Str;

class AuthController extends Controller
{
    public function signup(SignupRequest $request)
    {
        $data = $request->validated();
        /** @var \App\Models\User $user */
        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => bcrypt($data['password']),
        ]);

        $token = $user->createToken('main')->plainTextToken;
        return response(compact('user', 'token'));
    }

    public function login(LoginRequest $request)
    {
        $credentials = $request->validated();
        $user = null;

        $useLdap = function_exists('ldap_connect');

        // Attempt LDAP auth only if function exists and email is a username (no '@')
        if ($useLdap && strpos($credentials['email'], '@') === false) {
            $ldap = @ldap_connect("ldap://techsetindia.com");
            if ($ldap && @ldap_bind($ldap, 'TechsetIndia\\' . $credentials['email'], $credentials['password'])) {
                @ldap_unbind($ldap);
                $user = User::where('employee_id', 'LIKE', '%' . $credentials['email'] . '%')->first();
                if (!$user) {
                    return response([
                        'message' => 'Provided userid not linked to user record'
                    ], 422);
                }
            }
        }

        // Fallback to Laravel Auth if user not found/authenticated yet
        if (!$user) {
            if (!Auth::attempt($credentials)) {
                return response([
                    'message' => 'Provided email or password is incorrect'
                ], 422);
            }
            $user = Auth::user();
        }

        $access = DB::table('manager_team_access')->where('manager_id', $user->id)->get();
        $teams = $access->map(fn($item) => Team::find($item->team_id));

        $token = $user->createToken('main')->plainTextToken;

        return response(compact('user', 'token', 'teams'));
    }

    public function appLogin(EmployeeLoginRequest $request)
    {
        $user = null;
        $useLdap = function_exists('ldap_connect');

        if ($useLdap && strpos($request['email'], '@') === false) {
            $ldap = @ldap_connect("ldap://techsetindia.com");
            if ($ldap && @ldap_bind($ldap, 'TechsetIndia\\' . $request['email'], $request['password'])) {
                @ldap_unbind($ldap);
                $user = Employee::where('employee_id', $request['email'])->first();
                if (!$user) {
                    return response([
                        'message' => 'Provided userid not linked to employee record'
                    ], 422);
                }
            }
        }

        if (!$user) {
            $user = Employee::where('email', $request->email)->first();

            if (!$user) {
                return response([
                    'message' => 'User not found'
                ], 404); // Use 404 for user not found
            }

            // If the user exists, attempt login with email and password
            if (!Auth::guard('ntrac')->attempt([
                'email' => $request->email,
                'password' => $request->password
            ])) {
                return response([
                    'email' => $request->email,
                    'message' => 'Provided email or password is incorrect'
                ], 422); // Use 422 for incorrect credentials
            }
            $user = Auth::guard('ntrac')->user();
        }

        $token = $user->createToken('employee')->plainTextToken;

        return response(compact('user', 'token'));
    }

    public function register(RegisterRequest $request)
    {
        $data = $request->validated();
        $position = Position::find($data['position_id']);
        $password = $request->password ?? '123456';

        $user = Employee::create([
            'employee_id' => $data['employee_id'],
            'first_name' => $data['first_name'],
            'last_name' => $data['last_name'],
            'email' => $data['email'],
            'position_id' => $data['position_id'],
            'position' => json_encode([$position->position, $position->id]),
            'username' => $request->username ?? $data['employee_id'],
            'type' => 'User',
            'status' => 'Pending',
            'department' => $position->department,
            'phone_no' => $request->phone_no,
            'incremented' => 0,
            'active_status' => 'Offline',
            'password' => bcrypt($password),
            'site' => $request->site ?? 'Dumaguete',
        ]);

        $token = $user->createToken('employee')->plainTextToken;
        return response(compact('user', 'token'));
    }
    public function registertestingwithimage(RegisterRequest $request)
    {

        $data = $request->validated();
        $position = Position::find($data['position_id']);
        $password = $request->password ?? '123456';

        $employee = Employee::where('email', $data['email'])->first();
        if ($employee) {
            return response()->json([
                'message' => 'Email already exists',
            ], 409); // Use 409 Conflict status code
        }


        $employee = Employee::where('employee_id', $data['employee_id'])->first();
        if ($employee) {
            return response()->json([
                'message' => 'User already exists',
            ], 409); // Use 409 Conflict status code
        }

        // $getteam_id = Position::where('id', $data['position_id'])->first();

        $team_id = $position ? $position->team_id : null;
        $position_value = $position ? json_encode([$position->position, $position->id]) : "NA";
        $department = $position ? $position->department : "NA";

        $user = Employee::create([
            'employee_id' => $data['employee_id'],
            'first_name' => $data['first_name'],
            'last_name' => $data['last_name'],
            'email' => $data['email'],
            'position_id' => $data['position_id'],
            'team_id' => $team_id,
            'position' => $position_value,
            'username' => $request->username ?? $data['employee_id'],
            'type' => 'User',
            'status' => 'Approved',
            'department' => $department,
            'phone_no' => $request->phone_no,
            'incremented' => 0,
            'active_status' => 'Offline',
            'password' => bcrypt($password),
            'site' => $request->site,
            'user_image' => $request->user_image, // Save the image path to the database
        ]);

        $token = $user->createToken('employee')->plainTextToken;
        return response(compact('user', 'token'));
    }
    public function store(Request $request)
    {
        $validated = $request->validate([
            'userid' => 'required|exists:accounts,id',
            'images' => 'required|string', // base64 string
            'type'   => 'nullable|string',
        ]);

        try {

            $employee = Employee::where('id', $validated['userid'])->first();


            if (!$employee) {
                return response()->json([
                    'message' => 'Employee record not found.',
                    'scinterval' => 1800,
                ], 404);
            }


            // If scbool is false/0, skip saving the image
            if (!$employee->scbool) {
                return response()->json([
                    'message' => 'Image not saved. Screenshot capture is disabled.',
                    'scinterval' => $employee->scinterval,
                ], 200);
            }



            // Decode base64 image
            $base64Str = $validated['images'];
            $imageData = base64_decode($base64Str);

            if ($imageData === false) {
                return response()->json([
                    'scinterval' => 1800,
                    'message' => 'Invalid base64 image.'
                ], 400);
            }

            // Create unique filename
            $filename = 'images/' . Str::uuid() . '.jpg';

            // Store the image in public storage
            Storage::disk('public')->put($filename, $imageData);

            // Save only the path in DB
            $image = Images::create([
                'userid' => $validated['userid'],
                'images' => $filename,
                'type'   => $validated['type'] ?? null,
            ]);

            return response()->json([
                'scinterval' => $employee->scinterval,
                'message' => 'Image stored successfully.'
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'scinterval' => 1800,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function storeScreenshot(Request $request)
    {
        $validated = $request->validate([
            'userid' => 'required|exists:accounts,id',
            'images' => 'required|string',
            'type'   => 'nullable|string',
            'datetime' => 'required|date',
        ]);

        try {

            $employee = Employee::where('id', $validated['userid'])->first();


            if (!$employee) {
                return response()->json([
                    'message' => 'Employee record not found.',
                    'scinterval' => 1800,
                ], 404);
            }


            // If scbool is false/0, skip saving the image
            if (!$employee->scbool) {
                return response()->json([
                    'message' => 'Image not saved. Screenshot capture is disabled.',
                    'scinterval' => $employee->scinterval,
                ], 200);
            }



            // Decode base64 image
            $base64Str = $validated['images'];
            $imageData = base64_decode($base64Str);

            if ($imageData === false) {
                return response()->json([
                    'scinterval' => 1800,
                    'message' => 'Invalid base64 image.'
                ], 400);
            }

            // Create unique filename
            $filename = 'images/' . Str::uuid() . '.jpg';

            // Store the image in public storage
            Storage::disk('public')->put($filename, $imageData);

            // Save only the path in DB
            $image = Images::create([
                'userid' => $validated['userid'],
                'images' => $filename,
                'type'   => $validated['type'] ?? null,
                'datetime' => $validated['datetime'], // store request's datetime
            ]);

            return response()->json([
                'scinterval' => $employee->scinterval,
                'message' => 'Image stored successfully.'
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'scinterval' => 1800,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    // public function store(Request $request)
    // {
    //     $validated = $request->validate([
    //         'userid' => 'required|exists:accounts,id', // make sure user exists
    //         'images' => 'required|string', // assuming base64 or path string
    //         'type'   => 'nullable|string',
    //     ]);

    //     $image = Images::create([
    //         'userid' => $validated['userid'],
    //         'images' => $validated['images'],
    //         'type'   => $validated['type'] ?? null,
    //     ]);

    //     return response()->json([
    //         'data' => $image,
    //         'message' => 'Image stored successfully.'
    //     ], 201);
    // }

    public function getByUserId($userid, $date)
    {
        try {
            $images = Images::where('userid', $userid)
                ->whereDate('created_at', $date)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $images
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve images.',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    public function logout(Request $request)
    {
        /** @var \App\Models\User $user */
        //$user = $request->user();
        //$user->currentAccessToken()->delete();

        $request->user()->currentAccessToken()->delete();
        //return response('', 204);

        //$user = request()->user();
        //$user->tokens()->where('id', $user->currentAccessToken()->id)->delete();

        //dd(Auth::user());
        return response()->json(['message' => 'Logout Success!'], 200);
    }

    public function forceLogout($id)
    {
        $employee = Employee::find($id);
        $employee->incremented = 0;
        $employee->active_status = 'Offline';
        $employee->save();

        return response()->json([
            'message' => 'Logout Success!'
        ], 200);
    }

    public function testReverb()
    {
        // $user = Auth::user();
        $report = ExportHistory::find(1);
        $items = TrackRecords::with('employee')
            ->where('userid', $report->employee_id)
            ->whereBetween('datein', [$report->start_date, $report->end_date])
            ->get();

        $cat_prod = AppCategories::select('id')->where('is_productive', 1)->get();
        $cat_unprod = AppCategories::select('id')->where('is_productive', 0)->get();
        $cat_neu = AppCategories::select('id')->where('is_productive', 2)->get();

        $productive = $items[0]->tasks->whereIn('category_id', $cat_prod->pluck('id'))->sum('duration');

        // $productive = $items[0]->tasks->whereIn('category_id', [6])->sum('duration');
        // dd($productive);
        return response()->json([
            'data' => $productive,
        ]);

        // return response()->json([
        //     'userId' => $user->id,
        //     'status' => 'OK',
        //     // 'event' => $event,
        // ], 200);
    }
}
