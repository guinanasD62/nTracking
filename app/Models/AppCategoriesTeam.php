<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use DateTimeInterface;

class AppCategoriesTeam extends Model
{
    use HasFactory;

    protected $table = 'tblapp_categories_team'; // Point to the new table

    protected $fillable = [
        'name',
        'description',
        'is_productive',
        'header_name',
        'icon',
        'abbreviation',
        'priority_id',
        'update_status',
        'reason',
        'edited_by',
        'created_at',
        'updated_at',
        'team_id',
    ];

    protected $hidden = [
        'update_status',
    ];

    protected function serializeDate(DateTimeInterface $date)
    {
        return $date->timezone('Asia/Singapore')->format('Y-m-d H:i:s');
    }

    // Define your relationships
    public function runningapps()
    {
        return $this->hasMany(RunningApps::class, 'category_id');
    }
}
