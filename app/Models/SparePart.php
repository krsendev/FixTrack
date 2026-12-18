<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SparePart extends Model
{
    protected $fillable = [
        'sku',
        'name',
        'stock',
        'unit_price',
        'min_stock_alert',
    ];

    protected function casts(): array
    {
        return [
            'stock' => 'integer',
            'unit_price' => 'decimal:2',
            'min_stock_alert' => 'integer',
        ];
    }

    public function isLowStock(): bool
    {
        return $this->stock <= $this->min_stock_alert;
    }

    public function serviceOrderItems(): HasMany
    {
        return $this->hasMany(ServiceOrderItem::class);
    }
}