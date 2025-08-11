<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Leave extends Model
{
    use HasFactory;

    protected $fillable = [
        'userid',        
        'type',
        'transaction_date',
        'start_date',
        'start_time',
        'end_date',
        'end_time',
        'source_api_data',
    ];
}
