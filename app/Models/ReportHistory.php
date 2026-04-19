<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class ReportHistory extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'report_histories';
    
    protected $fillable = [
        'filename', 'filepath', 'date_from', 'created_by'
    ];
    
    protected $casts = [
        'created_at' => 'datetime',
    ];
    
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}