<?php

namespace App\Console;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;

class Kernel extends ConsoleKernel
{
    /**
     * Define the application's command schedule.
     *
     * @param  \Illuminate\Console\Scheduling\Schedule  $schedule
     * @return void
     */
    protected function schedule(Schedule $schedule)
    {
        // $schedule->command('inspire')->hourly();
        $schedule->command('app:logout')->daily();
        $schedule->command('app:dupe-login')->dailyAt('11:00');
        $schedule->command('app:run-analytics-apps')->dailyAt('4:00');
        $schedule->command('app:run-analytics-apps-team')->dailyAt('4:30');
        $schedule->command('app:run-analytics-apps-team-current-day')->hourly();
        $schedule->command('app:run-analytics-hourly-apps-team')->dailyAt('5:00');
        $schedule->command('app:run-analytics-hourly-apps-team-current-day')->hourly();
        $schedule->command('app:run-utilization-per-user')->cron('30 5,12,17,23 * * *');
        $schedule->command('app:run-utilization-current-day-team1')->dailyAt('9:30');
        $schedule->command('app:occupancy-report')->dailyAt('8:30');
        $schedule->command('app:version-update')->everyThirtyMinutes()->days([1, 2, 3, 4, 5, 6]);
        $schedule->command('check:active-status')->everyMinute();
        $schedule->command('task:delete-old-records')->cron('3,10,17,24,31,38,45,52 * * * *');
    }

    /**
     * Register the commands for the application.
     *
     * @return void
     */
    protected function commands()
    {
        $this->load(__DIR__ . '/Commands');

        require base_path('routes/console.php');
    }
}
