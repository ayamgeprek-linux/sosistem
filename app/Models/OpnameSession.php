<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class OpnameSession extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'opname_sessions';
    
    protected $fillable = [
        'crew_id', 'date', 'total_items', 'scanned_items', 'status'
    ];
    
    protected $casts = [
        'date' => 'date',
        'total_items' => 'integer',
        'scanned_items' => 'integer',
    ];
    
    public function crew()
    {
        return $this->belongsTo(User::class, 'crew_id');
    }
    
    public function items()
    {
        return $this->hasMany(OpnameItem::class, 'session_id');
    }
}