<?php

namespace App\Http\Requests\Technician;

use Illuminate\Foundation\Http\FormRequest;

class StoreServiceItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isTechnician() ?? false;
    }

    public function rules(): array
    {
        return [
            'service_catalog_id' => ['nullable', 'exists:service_catalogs,id'],
            'description' => ['required_without:service_catalog_id', 'nullable', 'string', 'max:255'],
            'fee' => ['required_without:service_catalog_id', 'nullable', 'numeric', 'min:0'],
        ];
    }
}
