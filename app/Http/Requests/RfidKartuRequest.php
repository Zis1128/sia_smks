<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RfidKartuRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('rfid_kartu')?->id;

        return [
            'uid' => [
                'required', 'string', 'max:50',
                Rule::unique('rfid_kartu', 'uid')->ignore($id),
            ],
            'user_type'   => ['required', 'in:siswa,guru'],
            'user_id'     => ['required', 'exists:users,id'],
            'issued_at'   => ['required', 'date'],
            'expired_at'  => ['nullable', 'date', 'after:issued_at'],
            'status'      => ['required', 'in:aktif,nonaktif,hilang,rusak'],
            'keterangan'  => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'uid.required'       => 'UID kartu wajib diisi.',
            'uid.unique'         => 'UID kartu sudah terdaftar.',
            'user_type.required' => 'Tipe pengguna wajib dipilih.',
            'user_id.required'   => 'Pengguna wajib dipilih.',
            'issued_at.required' => 'Tanggal terbit wajib diisi.',
            'expired_at.after'   => 'Tanggal kadaluarsa harus setelah tanggal terbit.',
        ];
    }
}
