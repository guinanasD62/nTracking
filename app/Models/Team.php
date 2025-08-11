<?php

namespace App\Models;

use Illuminate\Database\Capsule\Manager;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Team extends Model
{
    use HasFactory;

    protected $table = 'teams';

    protected $fillable = [
        'name', 
        'description',
        'manager_id',
        'member_count',
    ];

    public function manager()
    {
        return $this->belongsTo(User::class, 'manager_id' , 'id');
    }
}
