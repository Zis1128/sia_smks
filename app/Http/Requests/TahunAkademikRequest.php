<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TahunAkademikRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('tahun_akademik')?->id;

        return [
            'tahun'           => ['required', 'string', 'regex:/^\d{4}\/\d{4}$/'],
            'semester'        => ['required', 'in:1,2'],
            'tanggal_mulai'   => ['required', 'date'],
            'tanggal_selesai' => ['required', 'date', 'after:tanggal_mulai'],
            'keterangan'      => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'tahun.required'           => 'Tahun wajib diisi.',
            'tahun.regex'              => 'Format tahun harus YYYY/YYYY. Contoh: 2025/2026.',
            'semester.required'        => 'Semester wajib dipilih.',
            'semester.in'              => 'Semester harus 1 (Ganjil) atau 2 (Genap).',
            'tanggal_mulai.required'   => 'Tanggal mulai wajib diisi.',
            'tanggal_selesai.required' => 'Tanggal selesai wajib diisi.',
            'tanggal_selesai.after'    => 'Tanggal selesai harus setelah tanggal mulai.',
        ];
    }
}