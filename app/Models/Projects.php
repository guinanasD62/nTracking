<?php

namespace App\Models;

use Illuminate\Database\Capsule\Manager;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Projects extends Model
{
    use HasFactory;

    protected $table = 'tbl_projects';

    protected $fillable = [
        'title',
        'description'
,       'emoji',
        'background_image',
    ];

    public function projects()
    {
        return $this->belongsTo(Tickets::class, 'name' , 'id');
    }
}
