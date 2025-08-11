<?php

namespace Database\Seeders\Tenant;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CategoriesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $centralTeam = DB::connection('mysql')->table('teams')->where('id', 35)->first();

        if ($centralTeam) {
            DB::connection('tenant')->table('teams')->insert((array) $centralTeam);
        }

        $centralManager = DB::connection('mysql')->table('manager_team_access')->where([['team_id', '=', 35],['manager_id', '=', 1]])->first();

        if ($centralManager) {
            DB::connection('tenant')->table('manager_team_access')->insert((array) $centralManager);
        }

        $centralRecords = DB::connection('mysql')
            ->table('tblapp_categories_team')
            ->where(function($query) {
                $query->where('id', 6)
                      ->orWhere('team_id', 35);
            })
            ->get();

        foreach ($centralRecords as $record) {
            DB::connection('tenant')->table('tblapp_categories_team')->insert((array) $record);
        }

        $centralWidgets = DB::connection('mysql')->table('widgets')->get();

        if ($centralWidgets->isNotEmpty()) {
            DB::connection('tenant')->table('widgets')->insert($centralWidgets->map(function ($item) {
                return (array) $item;
            })->toArray());
        }

    }
}
