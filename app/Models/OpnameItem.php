<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class OpnameItem extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'opname_items';
    
    protected $fillable = [
        'session_id', 'product_id', 'stock_physical', 'note'
    ];
    
    protected $casts = [
        'stock_physical' => 'integer',
    ];
    
    public function session()
    {
        return $this->belongsTo(OpnameSession::class, 'session_id');
    }
    
    public function product()
    {
        return $this->belongsTo(Product::class, 'product_id');
    }
}