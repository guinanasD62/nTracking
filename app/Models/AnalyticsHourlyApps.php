<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AnalyticsHourlyApps extends Model
{
    use HasFactory;

    // Specify the table name if it doesn't follow Laravel's convention
    protected $table = 'tbl_analytics_hourly_app';

    // Specify which columns are mass assignable
    protected $fillable = [
        'id',
        'date',
        'teamid',
        'userid',
        'numhour',
        'appid1',
        'hrs1',
        'percent1',
        'appid2',
        'hrs2',
        'percent2',
        'appid3',
        'hrs3',
        'percent3',
        'created_at',
        'updated_at',
    ];

    protected $hidden = [
        'created_at',
        'updated_at',
    ];

    // Define your relationships
    public function team()
    {
        return $this->belongsTo(Team::class, 'teamid');
    }

    public function category1()
    {
        return $this->belongsTo(AppCategoriesTeam::class, 'appid1');
    }

    public function category2()
    {
        return $this->belongsTo(AppCategoriesTeam::class, 'appid2');
    }

    public function category3()
    {
        return $this->belongsTo(AppCategoriesTeam::class, 'appid3');
    }

}
