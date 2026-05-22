<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class JurusanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $jurusanId = $this->route('jurusan')?->id;

        return [
            'kode' => [
                'required', 'string', 'max:10',
                Rule::unique('jurusan', 'kode')
                    ->ignore($jurusanId)
                    ->whereNull('deleted_at'),
            ],
            'nama'                => ['required', 'string', 'max:100'],
            'deskripsi'           => ['nullable', 'string', 'max:500'],
            'kompetensi_keahlian' => ['nullable', 'string', 'max:100'],
            'kepala_jurusan_id'   => ['nullable', 'exists:users,id'],
            'foto'                => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,svg', 'max:1024'],
            'is_active'           => ['boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'kode.required'    => 'Kode jurusan wajib diisi.',
            'kode.unique'      => 'Kode jurusan sudah digunakan.',
            'kode.max'         => 'Kode jurusan maksimal 10 karakter.',
            'nama.required'    => 'Nama jurusan wajib diisi.',
            'foto.image'       => 'File harus berupa gambar.',
            'foto.max'         => 'Ukuran gambar maksimal 2MB.',
        ];
    }
}