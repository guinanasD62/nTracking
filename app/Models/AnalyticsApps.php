<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AnalyticsApps extends Model
{
    use HasFactory;

    // Specify the table name if it doesn't follow Laravel's convention
    protected $table = 'tbl_analytics_apps_usage';

    // Specify which columns are mass assignable
    protected $fillable = [
        'id',
        'date',
        'teamid',
        'userid',
        'date',
        'appid1',
        'hrs1',
        'percent1',
        'appid2',
        'hrs2',
        'percent2',
        'appid3',
        'hrs3',
        'percent3',
        'appid4',
        'hrs4',
        'percent4',
        'appid5',
        'hrs5',
        'percent5',
        'created_at',
        'updated_at',
    ];

    protected $hidden = [
        'created_at',
        'updated_at',
    ];

    // Define your relationships
    public function employee()
    {
        return $this->belongsTo(Employee::class, 'userid');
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

    public function category4()
    {
        return $this->belongsTo(AppCategoriesTeam::class, 'appid4');
    }

    public function category5()
    {
        return $this->belongsTo(AppCategoriesTeam::class, 'appid5');
    }
}
