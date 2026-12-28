<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ServiceCatalog extends Model
{
    protected $fillable = [
        'device_category_id',
        'name', 
        'base_price', 
        'estimated_duration_hours',
        'description' 
    ];

    protected function casts(): array
    {
        return [
            'base_price' => 'decimal:2',
            'estimated_duration_hours' => 'integer',
        ];
    }

    public function deviceCategory(): BelongsTo
    {
        return $this->belongsTo(DeviceCategory::class);
    }

    public function serviceOrderItems(): HasMany
    {
        return $this->hasMany(ServiceOrderItem::class);
    }
}
