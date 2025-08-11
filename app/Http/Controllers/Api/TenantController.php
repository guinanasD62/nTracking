<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\AccessRole;
use App\Models\Tenant;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Artisan;

class TenantController extends Controller
{

    public function index(Request $request)
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }
        
        $hasAccess = AccessRole::where('userid', $user->id)
            ->where('role', 'CREATE_TENANT')
            ->exists();

        if (!$hasAccess) {
            return response()->json(['error' => 'Forbidden: No permission to view tenant'], 403);
        }
        
        $tenants = Tenant::all();

        return response()->json([
            'data' => $tenants,
            'message' => 'Success'
        ], 200);
    }

    private function generateConsonantCode($name) {
        $consonants = preg_replace('/[aeiou\s\W\d]/i', '', $name);
        $code = strtoupper(substr($consonants, 0, 4));
        return str_pad($code, 4, 'X');
    }

    private function generateUniqueTenantCode($name) {
        $baseCode = $this->generateConsonantCode($name);
        $code = $baseCode;
        $counter = 1;

        while (Tenant::where('code', $code)->exists()) {
            $suffix = (string)$counter;
            $code = substr($baseCode, 0, 4 - strlen($suffix)) . $suffix;
            $counter++;
        }

        return $code;
    }

    public function store(Request $request)
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }
        
        $hasAccess = AccessRole::where('userid', $user->id)
            ->where('role', 'CREATE_TENANT')
            ->exists();

        if (!$hasAccess) {
            return response()->json(['error' => 'Forbidden: No permission to create tenant'], 403);
        }
        
        $random = sprintf('%03d', random_int(0, 999));
        $code = $this->generateUniqueTenantCode($request->name);
        $dbUser = $code;
        $dbPass = "Develop@{$random}{$code}";

        $request->validate([
            'name' => 'required|string|unique:tenants,name|max:255',
            'employee_count' => 'required|integer|min:10',
            'email' => 'required|email|unique:users,email|max:255',
            'password' => 'required|string|min:8|max:255',
        ]);

        $dbName = 'tenant_' . strtolower($code);

        $tenant = Tenant::create([
            'name' => $request->name,
            'employee_count' => $request->employee_count,
            'code' => $code,
            'database' => $dbName,
            'db_username' => $code,
            'db_password' => $dbPass,
        ]);
        
        try {
            DB::statement("CREATE DATABASE IF NOT EXISTS `$dbName`");

            $userExists = DB::selectOne("SELECT 1 FROM mysql.user WHERE user = ?", [$dbUser]);

            if (!$userExists) {
                DB::statement("CREATE USER IF NOT EXISTS '$dbUser'@'%' IDENTIFIED BY '$dbPass'");
                DB::statement("GRANT ALL PRIVILEGES ON `$dbName`.* TO '$dbUser'@'%'");
                DB::statement("FLUSH PRIVILEGES");
            }

        } catch (\Exception $e) {
            $tenant->delete();
            return response()->json(['error' => 'Failed to create tenant DB: '.$e->getMessage()], 500);
        }
        
        Config::set('database.connections.tenant', [
            'driver'    => 'mysql',
            'host'      => env('DB_HOST', '127.0.0.1'),
            'port'      => env('DB_PORT', '3306'),
            'database'  => $dbName,
            'username'  => $dbUser,
            'password'  => $dbPass,
            'charset'   => 'utf8mb4',
            'collation' => 'utf8mb4_unicode_ci',
        ]);
        //DB::purge('tenant');
        
        try {
            Artisan::call('migrate', [
                '--database' => 'tenant',
                '--path' => '/database/migrations/tenant',
                '--force' => true,
            ]);
        } catch (\Exception $e) {
            $tenant->delete();
            DB::statement("DROP DATABASE `$dbName`");
            return response()->json(['error' => 'Migration failed: '.$e->getMessage()], 500);
        }

        DB::connection('tenant')->table('users')->insert([
            'id' => 1,
            'name' => "Admin {$request->name}",
            'email' => $request->email,
            'department' => 'Admin',
            'type' => 'manager',
            'password' => bcrypt($request->password),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        
        try {
            Artisan::call('db:seed', [
                '--database' => 'tenant',
                '--class' => 'Database\\Seeders\\Tenant\\CategoriesSeeder',
                '--force' => true,
            ]);
        } catch (\Exception $e) {
           return response()->json(['error' => 'Seeding failed: '.$e->getMessage()], 500);
        }

        return response()->json([
            'message' => 'Tenant, database, migration, and seeding complete.',
            'tenant' => $tenant,
        ], 201);
    }

    public function verify(Request $request)
    {
        $tenant = Tenant::select('name', 'code', 'employee_count')
                        ->where('code', $request->code)
                        ->first();

        if (!$tenant) {
            return response()->json([
                'message' => 'Tenant not found'
            ], 404);
        }

        return response()->json([
            'data' => $tenant,
            'message' => 'Success'
        ], 200);
    }
}
