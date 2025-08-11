<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ShiftSchedule extends Model
{
    use HasFactory;

    protected $table = 'tbl_shift_schedule';

    protected $fillable = [
        'id',
        'shift_id',
        'date_from',
        'date_to',
        'start_time',
        'end_time',
        'created_at',
        'updated_at',
    ];
}
