<?php

namespace App\Models;

use Illuminate\Database\Capsule\Manager;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TicketStatus extends Model
{
    use HasFactory;

    protected $table = 'tbl_tickets_status';

    protected $fillable = [
        'name',
    ];

    public function status()
    {
        return $this->belongsTo(Tickets::class, 'name' , 'id');
    }
}
