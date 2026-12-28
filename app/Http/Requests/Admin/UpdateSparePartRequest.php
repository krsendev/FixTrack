<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSparePartRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'sku' => strtoupper(trim((string) $this->input('sku', ''))),
        ]);
    }

    public function rules(): array
    {
        $sparePartId = $this->route('spare_part')?->id;

        return [
            'sku' => ['required', 'string', 'max:50', Rule::unique('spare_parts', 'sku')->ignore($sparePartId)],
            'name' => ['required', 'string', 'max:150'],
            'stock' => ['required', 'integer', 'min:0'],
            'unit_price' => ['required', 'numeric', 'min:0'],
            'min_stock_alert' => ['required', 'integer', 'min:0'],
        ];
    }
}
