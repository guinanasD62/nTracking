<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Crypt;

class Tenant extends Model
{
    use HasFactory;
	
	protected $fillable = [
        'name',
		'code',
		'employee_count',
        'database',
        'db_username',
        'db_password',
    ];
	
	public function setDbPasswordAttribute($value)
	{
		$this->attributes['db_password'] = Crypt::encryptString($value);
	}

	public function getDbPasswordAttribute($value)
	{
		return Crypt::decryptString($value);
	}
}
