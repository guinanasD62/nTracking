<?php

namespace App\Models;

use Illuminate\Database\Capsule\Manager;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Tickets extends Model
{
    use HasFactory;

    protected $table = 'tbl_tickets';

    protected $fillable = [
        'project_id',
        'created_by',
        'subject',
        'description',
        'priority',
        'status',
        'assignee',
        'date_created',
        'date_resolved',
        'date_due',
        'attachment',
    ];

    public function user()
    {
        return $this->belongsTo(Employee::class, 'created_by' , 'id');
    }

    public function status()
    {
        return $this->belongsTo(TicketStatus::class, 'status' , 'id');
    }

    public function priority()
    {
        return $this->belongsTo(TicketPriority::class, 'priority' , 'id');
    }
    public function assignee()
    {
        return $this->belongsTo(Employee::class, 'assignee', 'id');
    }

    

}
