<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MataPelajaranRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('mata_pelajaran')?->id;

        return [
            'kode' => [
                'required', 'string', 'max:20',
                Rule::unique('mata_pelajaran', 'kode')
                    ->ignore($id)->whereNull('deleted_at'),
            ],
            'nama'           => ['required', 'string', 'max:100'],
            'jenis'          => ['required', 'in:umum,produktif,mulok'],
            'jurusan_id'     => ['nullable', 'exists:jurusan,id'],
            'jam_per_minggu' => ['required', 'integer', 'min:1', 'max:40'],
            'kkm'            => ['required', 'integer', 'min:0', 'max:100'],
            'deskripsi'      => ['nullable', 'string', 'max:500'],
            'is_active'      => ['boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'kode.required'          => 'Kode mata pelajaran wajib diisi.',
            'kode.unique'            => 'Kode mata pelajaran sudah digunakan.',
            'nama.required'          => 'Nama mata pelajaran wajib diisi.',
            'jenis.required'         => 'Jenis mata pelajaran wajib dipilih.',
            'jam_per_minggu.required'=> 'Jam per minggu wajib diisi.',
            'kkm.required'           => 'KKM wajib diisi.',
        ];
    }
}
