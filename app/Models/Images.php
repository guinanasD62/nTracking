<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Images extends Model
{
    use HasFactory;

    protected $table = 'tbl_images';

    protected $fillable = [
        'id',
        'userid',
        'images',
        'type',
        'datetime',
        'updated_at',
        'created_at'
    ];

    public function employee()
    {
        return $this->belongsTo(Employee::class, 'userid');
    }
}
