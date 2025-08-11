<?php

namespace App\Models;

use Illuminate\Database\Capsule\Manager;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProjectMembers extends Model
{
    use HasFactory;

    protected $table = 'tbl_project_members';

    protected $fillable = [
        'project_id',
        'userid',
        'roleid'
    ];

    public function projects()
    {
        return $this->belongsTo(Tickets::class, 'name' , 'id');
    }
    public function projectname()
    {
        return $this->belongsTo(Projects::class, 'project_id' , 'id');
    }
    public function employee()
    {
        return $this->belongsTo(Employee::class, 'userid' , 'id');
    }
    public function role()
    {
        return $this->belongsTo(ProjectMemberRole::class, 'roleid' , 'id');
    }

}
