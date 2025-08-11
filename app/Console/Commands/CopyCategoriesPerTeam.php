<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\AppCategoriesTeam;
use App\Models\Employee;
use App\Models\RunningApps;

class CopyCategoriesPerTeam extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:copy-categories-per-team {paramdate}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Copy categories from one team and assign to another team';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        // $teamid = $this->argument('teamid');

        $paramdate = $this->argument('paramdate');
        try {
            // Fetch all categories for team_id = 1

            $transactions = RunningApps::where('date', $paramdate)
                ->get();

            foreach ($transactions as $transaction)
            {
                $this->info('ID: ' . $transaction->id . ' Description: ' . $transaction->description);

                $teamId = Employee::where('id', $transaction->userid)->pluck('team_id');

                $categories = AppCategoriesTeam::where('team_id', $teamId)
                        ->orderBy('priority_id', 'ASC')
                        ->orderBy('id', 'ASC')
                        ->get();
                
                $category_id = 6;
                foreach ($categories as $category) {
                    if (str_contains(strtolower($transaction->description), strtolower($category->name))) {
                        $category_id = $category->id;
                        break;
                    }
                }
                
                $transaction->category_id = $category_id;
                $transaction->save();

                // break;
            }




            // $categoriestemplate = AppCategoriesTeam::where('team_id', '=', 1)->get();

            // foreach ($categoriestemplate as $category) {
            //     // Create a new instance for the new team
            //     $newCategory = $category->replicate(); // Clone the current record
            //     $newCategory->team_id = $teamid; // Set the new team ID
            //     $newCategory->save(); // Save the new record
            // }

            // $this->info('Categories copied to team ' . $teamid . ' successfully!');
        } catch (\Throwable $th) {
            // Handle any errors
            $this->error('Error: ' . $th->getMessage());
        }
    }
}
