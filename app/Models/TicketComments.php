<?php

namespace App\Models;

use Illuminate\Database\Capsule\Manager;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TicketComments extends Model
{
    use HasFactory;

    protected $table = 'tbl_tickets_comments';

    protected $fillable = [
        'ticket_id',
        'posted_by',
        'date_posted',
        'text',
    ];

    public function comments()
    {
        return $this->belongsTo(Tickets::class, 'ticketid' , 'id');
    }
}
