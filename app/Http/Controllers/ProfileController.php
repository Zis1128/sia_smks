<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function index(): Response
    {
        $user  = auth()->user();
        $roles = $user->getRoleNames()->toArray();
        $role  = $roles[0] ?? 'user';

        $profile = null;

        if ($user->siswa) {
            $siswa   = $user->siswa->load('kelas.jurusan');
            $profile = [
                'type'          => 'siswa',
                'nis'           => $siswa->nis,
                'nisn'          => $siswa->nisn,
                'nama_lengkap'  => $siswa->nama_lengkap,
                'jenis_kelamin' => $siswa->jenis_kelamin,
                'tanggal_lahir' => $siswa->tanggal_lahir?->format('Y-m-d'),
                'tempat_lahir'  => $siswa->tempat_lahir,
                'alamat'        => $siswa->alamat,
                'no_hp'         => $siswa->no_hp,
                'no_hp_ortu'    => $siswa->no_hp_ortu,
                'kelas'         => $siswa->kelas?->nama,
                'jurusan'       => $siswa->kelas?->jurusan?->nama,
                'status'        => $siswa->status,
            ];
        } elseif ($user->guru) {
            $guru    = $user->guru;
            $profile = [
                'type'          => 'guru',
                'nip'           => $guru->nip,
                'nama_lengkap'  => $guru->nama_lengkap,
                'jenis_kelamin' => $guru->jenis_kelamin,
                'jabatan'       => $guru->jabatan,
                'no_hp'         => $guru->no_hp,
                'status'        => $guru->status,
            ];
        }

        return Inertia::render('Profile/Index', [
            'user' => [
                'id'     => $user->id,
                'name'   => $user->name,
                'email'  => $user->email,
                'phone'  => $user->phone,
                'photo'  => $user->photo ? asset('storage/' . $user->photo) : null,
                'roles'  => $roles,
            ],
            'profile' => $profile,
        ]);
    }

    public function updateAccount(Request $request): RedirectResponse
    {
        $user = auth()->user();

        $request->validate([
            'name'  => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', Rule::unique('users','email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:20'],
        ]);

        $user->update([
            'name'  => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
        ]);

        // Sync nama ke profil siswa/guru
        $user->siswa?->update(['nama_lengkap' => $request->name]);
        $user->guru?->update(['nama_lengkap'  => $request->name]);

        return back()->with('success', 'Data akun berhasil diperbarui.');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $request->validate([
            'current_password' => ['required'],
            'password'         => ['required', 'min:8', 'confirmed'],
        ]);

        $user = auth()->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return back()->withErrors(['current_password' => 'Password saat ini tidak sesuai.']);
        }

        $user->update(['password' => Hash::make($request->password)]);

        return back()->with('success', 'Password berhasil diubah.');
    }

    public function updatePhoto(Request $request): RedirectResponse
    {
        $request->validate([
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $user = auth()->user();

        // Hapus foto lama
        if ($user->photo) {
            Storage::disk('public')->delete($user->photo);
        }

        $path = $request->file('photo')->store('photos', 'public');
        $user->update(['photo' => $path]);

        return back()->with('success', 'Foto profil berhasil diperbarui.');
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $user = auth()->user();

        if ($user->siswa) {
            $request->validate([
                'no_hp'         => ['nullable', 'string', 'max:20'],
                'no_hp_ortu'    => ['nullable', 'string', 'max:20'],
                'alamat'        => ['nullable', 'string', 'max:500'],
                'tempat_lahir'  => ['nullable', 'string', 'max:50'],
                'tanggal_lahir' => ['nullable', 'date'],
            ]);

            $user->siswa->update($request->only([
                'no_hp', 'no_hp_ortu', 'alamat',
                'tempat_lahir', 'tanggal_lahir',
            ]));
        }

        if ($user->guru) {
            $request->validate([
                'no_hp'  => ['nullable', 'string', 'max:20'],
                'jabatan'=> ['nullable', 'string', 'max:100'],
            ]);

            $user->guru->update($request->only(['no_hp', 'jabatan']));

            // Sync ke user phone
            if ($request->no_hp) {
                $user->update(['phone' => $request->no_hp]);
            }
        }

        return back()->with('success', 'Profil berhasil diperbarui.');
    }
}
