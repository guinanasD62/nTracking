<?php

namespace App\Models;

use Illuminate\Database\Capsule\Manager;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TicketPriority extends Model
{
    use HasFactory;

    protected $table = 'tbl_tickets_priority';

    protected $fillable = [
        'name',
        'hours',
    ];

    public function priority()
    {
        return $this->belongsTo(Tickets::class, 'name' , 'id');
    }
}
