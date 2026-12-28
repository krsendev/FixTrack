<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateServiceCatalogRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    public function rules(): array
    {
        return [
            'device_category_id' => ['required', 'exists:device_categories,id'],
            'name' => ['required', 'string', 'max:150'],
            'base_price' => ['required', 'numeric', 'min:0'],
            'estimated_duration_hours' => ['required', 'integer', 'min:1', 'max:720'],
            'description' => ['nullable', 'string'],
        ];
    }
}
