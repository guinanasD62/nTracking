<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\DB;
use App\Models\Tenant;

class IdentifyTenant
{
    public function handle(Request $request, Closure $next)
    {
        $tenantCode = $request->header('X-Tenant-ID');

        if (!$tenantCode) {
            return $next($request);
        }

        $tenant = Tenant::where('code', $tenantCode)->first();

        if (!$tenant) {
            return response()->json(['error' => 'Tenant not found'], 404);
        }

        // Dynamically set the tenant connection
        Config::set('database.connections.tenant', [
            'driver'    => 'mysql',
            'host'      => env('DB_HOST', '127.0.0.1'),
            'port'      => env('DB_PORT', '3306'),
            'database'  => $tenant->database,
            'username'  => $tenant->db_username,
            'password'  => $tenant->db_password,
            'charset'   => 'utf8mb4',
            'collation' => 'utf8mb4_unicode_ci',
        ]);
        
        DB::setDefaultConnection('tenant');

        // Optional: bind the connection to be used elsewhere
        app()->bind('TenantConnection', fn () => DB::connection('tenant'));

        return $next($request);
    }
}
