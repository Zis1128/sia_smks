<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class KelasRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

   public function rules(): array
{
    // Ambil ID kelas saat update (PUT/PATCH)
    $kelasId = null;
    if ($this->isMethod('PUT') || $this->isMethod('PATCH')) {
        $route   = $this->route('kelas');
        $kelasId = $route instanceof \App\Models\Kelas
            ? $route->id
            : (int) $route;
    }

    // Build unique rule
    $uniqueNama = Rule::unique('kelas', 'nama')
        ->where('tahun_akademik_id', $this->tahun_akademik_id);

    if ($kelasId) {
        $uniqueNama = $uniqueNama->ignore($kelasId);
    }

    return [
        'nama'              => ['required', 'string', 'max:50'],
        'tingkat' => ['required', 'in:10,11,12'],
        'jurusan_id'        => ['required', 'exists:jurusan,id'],
        'tahun_akademik_id' => ['required', 'exists:tahun_akademik,id'],
        'wali_kelas_id'     => ['nullable', 'exists:users,id'],
        'kapasitas'         => ['required', 'integer', 'min:1', 'max:100'],
        'is_active'         => ['boolean'],
    ];
}

    public function messages(): array
    {
        return [
            'nama.required'             => 'Nama kelas wajib diisi.',
            'nama.unique'               => 'Nama kelas sudah ada di tahun akademik ini.',
            'tingkat.required'          => 'Tingkat kelas wajib dipilih.',
            'tingkat.in'                => 'Tingkat harus X, XI, atau XII.',
            'jurusan_id.required'       => 'Jurusan wajib dipilih.',
            'tahun_akademik_id.required'=> 'Tahun akademik wajib dipilih.',
            'kapasitas.required'        => 'Kapasitas kelas wajib diisi.',
            'kapasitas.min'             => 'Kapasitas minimal 1 siswa.',
            'kapasitas.max'             => 'Kapasitas maksimal 50 siswa.',
        ];
    }
}