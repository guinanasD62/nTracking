<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Artisan;
use App\Models\Tenant;

class MigrateTenants extends Command
{
    protected $signature = 'tenants:migrate {--tenant=* : One or more tenant IDs to migrate}';

    protected $description = 'Run migrations for all or specific tenants';

    public function handle()
    {
        $tenantIds = $this->option('tenant');

        $tenants = $tenantIds
            ? Tenant::whereIn('id', $tenantIds)->get()
            : Tenant::all();

        if ($tenants->isEmpty()) {
            $this->warn('No tenants found to migrate.');
            return;
        }

        foreach ($tenants as $tenant) {
            $this->line("🔧 Migrating tenant: [{$tenant->id}] {$tenant->name}");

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

            \DB::purge('tenant');
            \DB::reconnect('tenant');

            Artisan::call('migrate', [
                '--database' => 'tenant',
                '--path' => '/database/migrations/tenant',
                '--force' => true,
            ]);

            $this->info("✅ Migrated: {$tenant->name}");
        }

        $this->info('🎉 Tenant migrations complete.');
    }
}
