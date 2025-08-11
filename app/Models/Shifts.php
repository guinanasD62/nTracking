<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Shifts extends Model
{
    use HasFactory;

    protected $table = 'tbl_shift_info';

    protected $fillable = [
        'id',
        'user_id',
        'valid_from',
        'valid_to',
        'start_time',
        'duration',
        'type',
        'added_by',
        'created_at',
        'updated_at',
    ];


    public function schedules()
    {
        return $this->hasMany(ShiftSchedule::class, 'shift_id', 'id');
    }
}
