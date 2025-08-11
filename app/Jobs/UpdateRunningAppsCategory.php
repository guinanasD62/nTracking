<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class UpdateRunningAppsCategory implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    // Variables to store data passed from the controller
    public $categoryId;
    public $name;
    public $teamId;

    /**
    * We pass $categoryId, $name, and $teamId from the controller.
    *We find employees in that team, then chunk through RunningApps to avoid giant single queries or memory usage.
    *chunkById(2000, ...) fetches records in batches of 2,000 to be updated.
     */
    public function __construct($categoryId, $name, $teamId)
    {
        $this->categoryId = $categoryId;  // newly created category ID
        $this->name       = $name;        // user input name to match in description
        $this->teamId     = $teamId;      // the team ID we’re targeting
    }

    /**
     * Execute the job.
     */
    public function handle()
    {
        // 1. Get all employees for the given team
        $teamUserIds = Employee::where('team_id', $this->teamId)
            ->pluck('id')
            ->toArray();

        // 2. If no employees found, nothing to update
        if (empty($teamUserIds)) {
            return;
        }

        // 3. Perform the chunked update (over the last 7 days, category_id=6, description like %$this->name%)
        RunningApps::whereIn('category_id', [6])
            ->whereDate('date', '>=', Carbon::now()->subDays(7))
            ->where('description', 'LIKE', "%{$this->name}%")
            ->whereIn('userid', $teamUserIds)
            ->chunkById(2000, function($apps) {
                foreach ($apps as $app) {
                    $app->update(['category_id' => $this->categoryId]);
                }
            });
    }
}
