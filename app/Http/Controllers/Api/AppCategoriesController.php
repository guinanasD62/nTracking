<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\AppCategories;
use App\Models\RunningApps;
use App\Models\AppCategoriesTeam;
use Carbon\Carbon;
use Illuminate\Support\Facades\Validator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redis;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Log;

class AppCategoriesController extends Controller
{
    private $disabled_categories = [90];
    private $disabled_categories_team = [6];
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $categories = AppCategories::whereNotIn('id', $this->disabled_categories)
            ->orderBy('priority_id', 'ASC')
            ->orderBy('id', 'ASC')
            ->get();

        // Redis::set('categories', $categories, 'EX', 21600);
        Redis::setex('categories', 21600, $categories->toJson());
        return response()->json([
            'data' => $categories,
            'message' => 'Successfully retrieved all categories',
        ]);
    }

    public function indexTeam(Request $request)
    {
           $team_id = $request->get('team_id');
           if (!$team_id) {
            return response()->json([
                'message' => 'team_id parameter is required.',
            ], 400);
        }
//
        $categories = AppCategoriesTeam::where('team_id', $team_id)
            ->whereNotIn('id', $this->disabled_categories_team)
            ->orderBy('priority_id', 'ASC')
            ->orderBy('id', 'ASC')
            ->get();

        // Redis::set('categories', $categories, 'EX', 21600);
        Redis::setex('categories', 21600, $categories->toJson());
        return response()->json([
            'data' => $categories,
            'message' => 'Successfully retrieved all categories',
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            // return $request->all();
            $request->validate([
                'name' => 'required|string|max:255|unique:tblapp_categories,name',
                'header_name' => 'required|string|max:255',
                'is_productive' => 'required|in:0,1,2',
                'priority_id' => 'required|in:0,1,2,3',
            ]);

            $category = AppCategories::create([
                'name' => $request->name,
                'header_name' => $request->header_name,
                'is_productive' => $request->is_productive,
                'priority_id' => $request->priority_id,
                'abbreviation' => $request->abbreviation ?? strtoupper(substr($request->name, 0, 2)),
                'description' => $request->description,
            ]);

            $message = 'Successfully created category ' . $category->name;
            if ($request->apply_changes) {
                $update = RunningApps::whereIn('category_id', [6])
                    ->whereDate('created_at', '>=', Carbon::now()->subDays(7))
                    ->where('description', 'LIKE', "%{$request->name}%")
                    ->update([
                        'category_id' => $category->id,
                    ]);
                $message = "Successfully updated {$update} apps to category {$category->name}";
            }
        } catch (\Throwable $th) {
            return response()->json([
                'error' => $th->getMessage(),
            ], 400);
        }
        return response()->json([
            'data' => $category,
            'message' => $message,
        ]);
    }

    public function storeTeam(Request $request)
    {
        try {
            $request->validate([
                'name' => [
                    'required',
                    'string',
                    'max:255',
                    Rule::unique('tblapp_categories_team', 'name')
                        ->where('team_id', $request->team_id),
                ],
                'header_name' => 'required|string|max:255',
                'is_productive' => 'required|in:0,1,2',
                'priority_id' => 'required|in:0,1,2,3',
                'team_id' => 'required|integer|exists:teams,id',
            ]);
   
            $category = AppCategoriesTeam::create([
                'name'          => $request->name,
                'header_name'   => $request->header_name,
                'is_productive' => $request->is_productive,
                'priority_id'   => $request->priority_id,
                'abbreviation'  => $request->abbreviation ?? strtoupper(substr($request->name, 0, 2)),
                'description'   => $request->description,
                'icon'          => $request->icon,
                'update_status' => $request->update_status,
                'reason'        => $request->reason,
                'edited_by'     => $request->edited_by ?? auth()->id(),
                'team_id'       => $request->team_id,
            ]);
   
            // Update categories in Redis
            $categories = AppCategoriesTeam::where('team_id', $request->team_id)
                        ->orderBy('priority_id', 'ASC')
                        ->orderBy('id', 'ASC')
                        ->get();

            Redis::set('categories'. $request->team_id, json_encode($categories), 'EX', 21600);


            $message = "Successfully created category '{$category->name}' for team ID {$category->team_id}.";
   
            // If apply_changes is true, we do long work:
            if ($request->apply_changes) {
                set_time_limit(0);
                // 2) Allow script to keep running after the connection is closed:
                ignore_user_abort(true);
   
                // 3) Send an immediate response:
                $responseData = [
                    'data'    => $category,
                    'message' => 'The updating process is continuing in the background.',
                ];
                $json = json_encode($responseData);
   
                // Return status 200, and set headers
                header('Content-Type: application/json');
                header("Content-Length: " . strlen($json));
                header('Connection: close'); // Important: close the connection
                http_response_code(200);
   
                // Send the JSON and flush buffers
                echo $json;
   
                ob_flush();
                flush();
   
                // The client has the response now; the server keeps running:
   
                // 4) Perform your long-running chunk updates:
                $teams = Employee::where('team_id', $request->team_id)
                    ->pluck('id')
                    ->toArray();
   
                $updatedCount = 0;
                $datetoday = Carbon::now();
                $startOfWeek = $datetoday->copy()->startOfWeek();
                $twoweeksbefore = $startOfWeek->subDays(7); 

                RunningApps::where('category_id', 6)
                    ->whereDate('date', '>=', $startOfWeek->toDateString())
                    ->where('description', 'LIKE', "%{$request->name}%")
                    ->whereIn('userid', $teams)
                    ->chunkById(1000, function ($apps) use ($category, &$updatedCount) {
                        foreach ($apps as $app) {
                            $app->update(['category_id' => $category->id]);
                            $updatedCount++;
                        }
                        \Log::info("Processed a chunk in storeTeam", ['updatedSoFar' => $updatedCount]);
                    });
   
                $message = "Successfully updated {$updatedCount} apps to category '{$category->name}' for team ID {$category->team_id}.";
 
                \Log::info("Successfully updated {$updatedCount} apps to category '{$category->name}' for team ID {$category->team_id}.");
                // 5) Since the user already got a response, there's no more return here
                exit;
            }
   
            return response()->json([
                'data' => $category,
                'message' => $message,
            ]);
   
        } catch (ValidationException $e) {
            return response()->json([
                'message' => $e->getMessage(),
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Throwable $th) {
            return response()->json([
                'error' => $th->getMessage(),
            ], 400);
        }
    }
    

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        try {
            Validator::validate(['id' => $id], [
                'id' => 'required|exists:tblapp_categories,id',
            ]);
            $category = AppCategories::findOrFail($id);
        } catch (\Throwable $th) {
            return response()->json([
                'error' => $th->getMessage(),
            ], 400);
        }

        return response()->json([
            'data' => $category,
            'message' => 'Successfully retrieved category',
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        try {
            $category = AppCategories::findOrFail($id);
            $category->update($request->all());
        } catch (\Throwable $th) {
            return response()->json([
                'error' => $th->getMessage(),
            ], 400);
        }

        return response()->json([
            'message' => 'Successfully updated category',
        ]);
    }

    public function updateCatTeam(Request $request, string $id)
    {
        try {
            $category = AppCategoriesTeam::where('id', $id)
            ->where('team_id', $request->team_id)
            ->firstOrFail();

            $category->update($request->all());

            return response()->json([
                'message' => 'Successfully updated category',
            ]);
        } catch (\Throwable $th) {
            return response()->json([
                'error' => $th->getMessage(),
            ], 400);
        }

        return response()->json([
            'message' => 'Successfully updated category',
        ]);
    }
    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            Validator::validate(['id' => $id], [
                'id' => 'required|exists:tblapp_categories,id',
            ]);
            AppCategories::destroy($id);
        } catch (\Throwable $th) {
            return response()->json([
                'error' => $th->getMessage(),
            ], 400);
        }

        return response()->json([
            'message' => 'Successfully deleted category'
        ]);
    }
}
