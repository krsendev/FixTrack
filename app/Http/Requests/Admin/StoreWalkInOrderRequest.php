<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class StoreWalkInOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    public function rules(): array
    {
        return [
            'customer_id' => ['required', 'exists:users,id'],
            'technician_id' => ['nullable', 'exists:users,id'],
            'device_category_id' => ['required', 'exists:device_categories,id'],
            'device_brand' => ['required', 'string', 'max:100'],
            'device_model' => ['required', 'string', 'max:100'],
            'serial_number' => ['nullable', 'string', 'max:100'],
            'problem_description' => ['required', 'string', 'min:5'],
            'warranty_days' => ['nullable', 'integer', 'min:0', 'max:365'],
        ];
    }
}
