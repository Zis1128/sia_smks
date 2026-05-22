<?php

namespace App\Http\Requests;

use App\Models\JadwalPelajaran;
use Illuminate\Foundation\Http\FormRequest;

class JadwalPelajaranRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'kelas_id'          => ['required', 'exists:kelas,id'],
            'mata_pelajaran_id' => ['required', 'exists:mata_pelajaran,id'],
            'guru_id'           => ['required', 'exists:users,id'],
            'tahun_akademik_id' => ['required', 'exists:tahun_akademik,id'],
            'hari'              => ['required', 'in:Senin,Selasa,Rabu,Kamis,Jumat,Sabtu'],
            'jam_mulai'         => ['required', 'date_format:H:i'],
            'jam_selesai'       => ['required', 'date_format:H:i', 'after:jam_mulai'],
            'ruang'             => ['nullable', 'string', 'max:30'],
        ];
    }

    public function messages(): array
    {
        return [
            'kelas_id.required'          => 'Kelas wajib dipilih.',
            'mata_pelajaran_id.required' => 'Mata pelajaran wajib dipilih.',
            'guru_id.required'           => 'Guru pengampu wajib dipilih.',
            'tahun_akademik_id.required' => 'Tahun akademik wajib dipilih.',
            'hari.required'              => 'Hari wajib dipilih.',
            'jam_mulai.required'         => 'Jam mulai wajib diisi.',
            'jam_selesai.required'       => 'Jam selesai wajib diisi.',
            'jam_selesai.after'          => 'Jam selesai harus setelah jam mulai.',
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $excludeId = $this->route('jadwal')?->id;

            // Cek konflik guru
            if (JadwalPelajaran::hasGuruConflict(
                $this->guru_id, $this->hari,
                $this->jam_mulai, $this->jam_selesai,
                $this->tahun_akademik_id, $excludeId
            )) {
                $validator->errors()->add('guru_id',
                    'Guru ini sudah memiliki jadwal di hari dan jam yang sama.'
                );
            }

            // Cek konflik kelas
            if (JadwalPelajaran::hasKelasConflict(
                $this->kelas_id, $this->hari,
                $this->jam_mulai, $this->jam_selesai,
                $this->tahun_akademik_id, $excludeId
            )) {
                $validator->errors()->add('kelas_id',
                    'Kelas ini sudah memiliki jadwal di hari dan jam yang sama.'
                );
            }
        });
    }
}
