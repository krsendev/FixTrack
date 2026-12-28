<?php

namespace App\Http\Requests\Technician;

use Illuminate\Foundation\Http\FormRequest;

class SubmitDiagnosisRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isTechnician() ?? false;
    }

    public function rules(): array
    {
        return [
            'diagnosis_notes' => ['required', 'string', 'min:5'],
            'estimated_cost' => ['required', 'numeric', 'min:0'],
            'estimated_completion_at' => ['nullable', 'date'],
        ];
    }
}
