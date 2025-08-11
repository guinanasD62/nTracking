<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Employee;
use App\Models\RunningApps;
use App\Models\TrackRecords;
use App\Models\User;
use App\Models\AppCategoriesTeam;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Crypt;

use Carbon\Carbon;

class RunScriptsOnTenants extends Command
{

    protected $signature = 'app:run-scripts-on-tenants';
    protected $description = 'Logout Posting';

    public function handle()
    {

        $tenants = DB::connection('mysql') // or your central db connection
                    ->table('tenants')->get();

        foreach ($tenants as $tenant) {
            $original = Crypt::decryptString($tenant->db_password);
            $this->info("Connecting to tenant: {$tenant->name} password: {$original}");

            // Dynamically set the tenant DB connection
            Config::set('database.connections.tenant', [
                'driver' => 'mysql',
                'host' => '10.0.0.198',
                'port' => '3306',
                'database' => $tenant->database,
                'username' => $tenant->db_username,
                'password' => $original,
                'charset' => 'utf8mb4',
                'collation' => 'utf8mb4_unicode_ci',
            ]);

            DB::purge('tenant'); // Clear cached connection

            try {
                DB::connection('tenant')->getPdo(); // Test connection
                $this->info("Connected to {$tenant->database}");

                // Run your script on the tenant DB
                $this->runTenantScript($tenant);

            } catch (\Exception $e) {
                $this->error("Connection failed for {$tenant->database}: " . $e->getMessage());
            }
        }

        return 0;
    }

    protected function runTenantScript($tenant)
    {
        try {
            $apps = (new AppCategoriesTeam)->setConnection('tenant')->get();
            $this->info("Users from {$tenant->database}:");

            foreach ($apps as $app) {
                $this->line(" - ID: {$app->id}, TeamID: {$app->team_id}, Name: {$app->name}");
            }
        } catch (\Exception $e) {
            $this->error("Failed to fetch users from {$tenant->database}: " . $e->getMessage());
        }
    }
}
