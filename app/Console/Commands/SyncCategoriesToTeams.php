<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\AppCategoriesTeam;

class SyncCategoriesToTeams extends Command
{
    protected $signature = 'categories:sync';
    protected $description = 'Ensure all unique category names exist for all team IDs.';

    public function handle()
    {
        // Fetch all categories
        $categories = AppCategoriesTeam::all();

        // Get all unique category names
        $uniqueCategories = $categories->pluck('name')->unique();

        // Get all unique team IDs
        $teamIds = $categories->pluck('team_id')->unique();

        $newRecords = 0;

        foreach ($teamIds as $teamId) {
            foreach ($uniqueCategories as $categoryName) {
                // Check if the category already exists for the team
                $exists = AppCategoriesTeam::where('name', $categoryName)
                    ->where('team_id', $teamId)
                    ->exists();

                // If not, create a new record
                if (!$exists && $categoryName != 'Others') {
                    $shortCode = strtoupper(substr($categoryName, 0, 2));
                    $shortName = explode(' :', $categoryName)[0];
                    AppCategoriesTeam::create([
                        'name' => $categoryName,
                        'description' => $categoryName,
                        'is_productive' => 1,
                        'header_name' => $shortName,
                        'abbreviation' => $shortCode,
                        'priority_id' => 3,
                        'edited_by' => 1,
                        'team_id' => $teamId,
                    ]);
                    $newRecords++;
                    $this->info("Category: " . $categoryName . " has been added for team " . $teamId);
                }
            }
        }

        $this->info("Sync completed. $newRecords new records added.");
    }
}
