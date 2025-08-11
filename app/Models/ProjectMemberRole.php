<?php

namespace App\Models;

use Illuminate\Database\Capsule\Manager;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProjectMemberRole extends Model
{
    use HasFactory;

    protected $table = 'tbl_project_member_role';

    protected $fillable = [
        'name',
    ];

    public function projects()
    {
        return $this->belongsTo(Tickets::class, 'name' , 'id');
    }
}
