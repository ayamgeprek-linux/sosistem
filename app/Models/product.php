<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Product extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'products';
    
    protected $fillable = [
        'barcode', 'name', 'size', 'stock_system', 'price', 'category', 'rak', 'created_by'
    ];
    
    protected $casts = [
        'stock_system' => 'integer',
        'price' => 'integer',
    ];
    
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    
    public function opnameItems()
    {
        return $this->hasMany(OpnameItem::class, 'product_id');
    }
}