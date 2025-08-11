<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DeleteOldTaskRecords extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'task:delete-old-records';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Delete records from tbltaskrunning older than 90 days, limited to 5000 records';

    /**
     * Execute the console command.
     *
     * @return void
     */
    public function handle()
    {
        $date = Carbon::now()->subDays(90); // Get the date 90 days ago

        $deletedCount = DB::table('tbltaskrunning')
            ->where('created_at', '<', $date)
            ->limit(5000)  // Limit to 5000 records
            ->delete();

        $this->info("Deleted $deletedCount old records from tbltaskrunning.");
    }
}
