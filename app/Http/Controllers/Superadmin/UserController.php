<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\WithPagination;
use App\Models\Guru;
use App\Models\Jurusan;
use App\Models\Kelas;
use App\Models\OrangTua;
use App\Models\Siswa;
use App\Models\TahunAkademik;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    use WithPagination;

    public function index(Request $request): Response
{
    $perPage = in_array((int) $request->per_page, [15, 25, 50, 100])
        ? (int) $request->per_page
        : 15;


    $users = User::with([
        'roles',
        'siswa.kelas',
        'guru',
    ])
        ->when($request->search, fn($q) =>
            $q->where('name', 'like', "%{$request->search}%")
              ->orWhere('email', 'like', "%{$request->search}%")
        )
        ->when($request->role, fn($q) =>
            $q->whereHas('roles', fn($r) => $r->where('name', $request->role))
        )
        ->latest()
        ->paginate($perPage)
        ->withQueryString();

    $tahunAktif = TahunAkademik::getAktif();

    // Transform data setelah paginate
    $transformed = $users->getCollection()->map(fn($user) => [
        'id'        => $user->id,
        'name'      => $user->name,
        'email'     => $user->email,
        'phone'     => $user->phone,
        'is_active' => $user->is_active,
        'roles'     => $user->roles->map(fn($r) => ['name' => $r->name])->values(),
        'siswa'     => $user->siswa ? [
            'id'            => $user->siswa->id,
            'nis'           => $user->siswa->nis,
            'nisn'          => $user->siswa->nisn,
            'nama_lengkap'  => $user->siswa->nama_lengkap,
            'kelas_id'      => $user->siswa->kelas_id,
            'jenis_kelamin' => $user->siswa->jenis_kelamin,
            'tanggal_lahir' => $user->siswa->tanggal_lahir?->format('Y-m-d'),
            'tempat_lahir'  => $user->siswa->tempat_lahir,
            'alamat'        => $user->siswa->alamat,
            'no_hp'         => $user->siswa->no_hp,
            'no_hp_ortu'    => $user->siswa->no_hp_ortu,
            'kelas'         => $user->siswa->kelas
                ? ['nama' => $user->siswa->kelas->nama] : null,
        ] : null,
        'guru' => $user->guru ? [
            'id'            => $user->guru->id,
            'nip'           => $user->guru->nip,
            'jabatan'       => $user->guru->jabatan,
            'jenis_kelamin' => $user->guru->jenis_kelamin,
        ] : null,
    ]);

    $users->setCollection($transformed);

    return Inertia::render('Superadmin/User/Index', [
        'users'   => $this->formatPagination($users),
        'roles'   => Role::orderBy('name')->get(['id', 'name']),
        'kelas'   => Kelas::with('jurusan')
            ->where('tahun_akademik_id', $tahunAktif?->id ?? 0)
            ->where('is_active', true)
            ->orderBy('tingkat')->orderBy('nama')
            ->get(['id','nama','tingkat','jurusan_id'])
            ->map(fn($k) => ['id' => $k->id, 'nama' => $k->nama, 'jurusan' => $k->jurusan?->kode]),
        'jurusan' => Jurusan::active()->orderBy('nama')->get(['id','kode','nama']),
        'filters' => $request->only(['search', 'role', 'status', 'per_page']),  // ← wajib ada
        // Tambah summary di return Inertia::render
'summary' => [
    'total'         => User::count(),
    'aktif'         => User::where('is_active', true)->count(),
    'nonaktif'      => User::where('is_active', false)->count(),
    'superadmin'    => User::role('superadmin')->count(),
    'guru'          => User::role('guru')->count(),
    'siswa'         => User::role('siswa')->count(),
    'orang_tua'     => User::role('orang_tua')->count(),
    'bendahara'     => User::role('bendahara')->count(),
    'wali_kelas'    => User::role('wali_kelas')->count(),
    'waka_kurikulum'=> User::role('waka_kurikulum')->count(),
],
    ]);
}

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name'          => ['required', 'string', 'max:100'],
            'email'         => ['required', 'email', 'unique:users,email'],
            'password'      => ['required', 'string', 'min:8'],
            'role'          => ['required', 'exists:roles,name'],
            'phone'         => ['nullable', 'string', 'max:20'],
            'nis'           => ['nullable', 'string', 'max:20', Rule::unique('siswa','nis')],
            'nisn'          => ['nullable', 'string', 'max:20'],
            'kelas_id'      => ['nullable', 'exists:kelas,id'],
            'jurusan_id'    => ['nullable', 'exists:jurusan,id'],
            'jenis_kelamin' => ['nullable', 'in:L,P'],
            'tanggal_lahir' => ['nullable', 'date'],
            'tempat_lahir'  => ['nullable', 'string', 'max:50'],
            'alamat'        => ['nullable', 'string', 'max:255'],
            'no_hp_siswa'   => ['nullable', 'string', 'max:20'],
            'nama_ortu'     => ['nullable', 'string', 'max:100'],
            'hubungan_ortu' => ['nullable', 'in:Ayah,Ibu,Wali'],
            'no_hp_ortu'    => ['nullable', 'string', 'max:20'],
            'email_ortu'    => ['nullable', 'email', Rule::unique('users','email')],
            'nip'           => ['nullable', 'string', 'max:30'],
            'jabatan'       => ['nullable', 'string', 'max:50'],
        ]);

        DB::beginTransaction();
        try {
            $user = User::create([
                'name'      => $request->name,
                'email'     => $request->email,
                'password'  => Hash::make($request->password),
                'phone'     => $request->phone,
                'is_active' => true,
            ]);
            $user->assignRole($request->role);

            if ($request->role === 'siswa') {
                $tahunAktif = TahunAkademik::getAktif();
                $jurusanId  = $request->jurusan_id;
                if ($request->kelas_id) {
                    $kelas     = Kelas::find($request->kelas_id);
                    $jurusanId = $kelas?->jurusan_id ?? $jurusanId;
                }

                $siswa = Siswa::create([
                    'user_id'       => $user->id,
                    'nis'           => $request->nis,
                    'nisn'          => $request->nisn,
                    'device_pin' => $request->nis,
                    'nama_lengkap'  => $request->name,
                    'kelas_id'      => $request->kelas_id,
                    'jurusan_id'    => $jurusanId,
                    'jenis_kelamin' => $request->jenis_kelamin,
                    'tanggal_lahir' => $request->tanggal_lahir,
                    'tempat_lahir'  => $request->tempat_lahir,
                    'alamat'        => $request->alamat,
                    'no_hp'         => $request->no_hp_siswa,
                    'no_hp_ortu'    => $request->no_hp_ortu,
                    'nama_ayah'     => $request->hubungan_ortu === 'Ayah' ? $request->nama_ortu : null,
                    'nama_ibu'      => $request->hubungan_ortu === 'Ibu'  ? $request->nama_ortu : null,
                    'status'        => 'aktif',
                ]);

                if ($request->filled('nama_ortu') && $request->filled('no_hp_ortu')) {
                    $this->createOrangTua($siswa, $request);
                }

            } elseif (in_array($request->role, ['guru','wali_kelas','waka_kurikulum','bendahara'])) {
                Guru::create([
                    'user_id'       => $user->id,
                    'nip'           => $request->nip,
                    'device_pin' => $request->nip ?? null,
                    'nama_lengkap'  => $request->name,
                    'jabatan'       => $request->jabatan,
                    'jenis_kelamin' => $request->jenis_kelamin,
                    'no_hp'         => $request->phone,
                    'status'        => 'aktif',
                ]);
            }

            DB::commit();
            return back()->with('success', "User {$request->name} berhasil dibuat.");

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Gagal: ' . $e->getMessage());
        }
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $request->validate([
            'name'          => ['required', 'string', 'max:100'],
            'email'         => ['required', 'email', Rule::unique('users','email')->ignore($user->id)],
            'phone'         => ['nullable', 'string', 'max:20'],
            'is_active'     => ['boolean'],
            'nis'           => ['nullable', 'string', 'max:20', Rule::unique('siswa','nis')->ignore($user->siswa?->id)],
            'kelas_id'      => ['nullable', 'exists:kelas,id'],
            'jurusan_id'    => ['nullable', 'exists:jurusan,id'],
            'jenis_kelamin' => ['nullable', 'in:L,P'],
            'tanggal_lahir' => ['nullable', 'date'],
            'tempat_lahir'  => ['nullable', 'string', 'max:50'],
            'alamat'        => ['nullable', 'string', 'max:255'],
            'no_hp_siswa'   => ['nullable', 'string', 'max:20'],
            'no_hp_ortu'    => ['nullable', 'string', 'max:20'],
            'nip'           => ['nullable', 'string', 'max:30'],
            'jabatan'       => ['nullable', 'string', 'max:50'],
        ]);

        DB::beginTransaction();
        try {
            $user->update([
                'name'      => $request->name,
                'email'     => $request->email,
                'phone'     => $request->phone,
                'is_active' => $request->boolean('is_active', true),
            ]);

            if ($request->filled('password')) {
                $user->update(['password' => Hash::make($request->password)]);
            }

            if ($user->siswa) {
                $jurusanId = $request->jurusan_id;
                if ($request->kelas_id) {
                    $kelas     = Kelas::find($request->kelas_id);
                    $jurusanId = $kelas?->jurusan_id ?? $jurusanId;
                }
                $user->siswa->update([
                    'nis'           => $request->nis ?? $user->siswa->nis,
                    'nama_lengkap'  => $request->name,
                    'kelas_id'      => $request->kelas_id ?? $user->siswa->kelas_id,
                    'jurusan_id'    => $jurusanId ?? $user->siswa->jurusan_id,
                    'jenis_kelamin' => $request->jenis_kelamin,
                    'tanggal_lahir' => $request->tanggal_lahir,
                    'tempat_lahir'  => $request->tempat_lahir,
                    'alamat'        => $request->alamat,
                    'no_hp'         => $request->no_hp_siswa,
                    'no_hp_ortu'    => $request->no_hp_ortu,
                ]);
            }

            if ($user->guru) {
                $user->guru->update([
                    'nama_lengkap'  => $request->name,
                    'nip'           => $request->nip,
                    'jabatan'       => $request->jabatan,
                    'jenis_kelamin' => $request->jenis_kelamin,
                    'no_hp'         => $request->phone,
                ]);
            }

            // Update roles jika dikirim (mode edit multi-role)
    if ($request->has('roles') && is_array($request->roles) && count($request->roles) > 0) {
        $user->syncRoles($request->roles);
    }

            DB::commit();
            return back()->with('success', 'User berhasil diperbarui.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Gagal: ' . $e->getMessage());
        }
    }
    
    

    public function destroy(User $user): RedirectResponse
    {
        if ($user->id === auth()->id()) {
            return back()->with('error', 'Tidak bisa menghapus akun sendiri.');
        }
        $user->delete();
        return back()->with('success', 'User berhasil dihapus.');
    }
    
    public function bulkDestroy(Request $request): RedirectResponse
    {
    $request->validate([
        'ids'   => ['required', 'array', 'min:1'],
        'ids.*' => ['integer', 'exists:users,id'],
    ]);

    // Pastikan tidak hapus diri sendiri
    $ids = collect($request->ids)
        ->filter(fn($id) => $id !== auth()->id())
        ->values()
        ->toArray();

    if (empty($ids)) {
        return back()->with('error', 'Tidak ada user yang dapat dihapus.');
    }

    $count = count($ids);
    User::whereIn('id', $ids)->delete();

    return back()->with('success', "{$count} user berhasil dihapus.");
    }

    public function toggleStatus(User $user): RedirectResponse
    {
        if ($user->id === auth()->id()) {
            return back()->with('error', 'Tidak bisa menonaktifkan akun sendiri.');
        }
        $user->update(['is_active' => !$user->is_active]);
        $status = $user->is_active ? 'diaktifkan' : 'dinonaktifkan';
        return back()->with('success', "User berhasil {$status}.");
    }

    public function assignKelas(Request $request, User $user): RedirectResponse
    {
        $request->validate(['kelas_id' => ['required', 'exists:kelas,id']]);

        if (!$user->siswa) {
            return back()->with('error', 'User ini bukan siswa.');
        }

        $kelas = Kelas::with('jurusan')->findOrFail($request->kelas_id);
        $user->siswa->update([
            'kelas_id'   => $kelas->id,
            'jurusan_id' => $kelas->jurusan_id,
        ]);

        return back()->with('success', "Siswa berhasil dipindahkan ke kelas {$kelas->nama}.");
    }

    private function createOrangTua(Siswa $siswa, Request $request): void
    {
        $ortUser = null;
        if ($request->filled('email_ortu') && !User::where('email', $request->email_ortu)->exists()) {
            $ortUser = User::create([
                'name'      => $request->nama_ortu,
                'email'     => $request->email_ortu,
                'password'  => Hash::make($request->no_hp_ortu ?? 'password123'),
                'phone'     => $request->no_hp_ortu,
                'is_active' => true,
            ]);
            $ortUser->assignRole('orang_tua');
        }

        OrangTua::create([
            'user_id'   => $ortUser?->id,
            'siswa_id'  => $siswa->id,
            'nama'      => $request->nama_ortu,
            'hubungan'  => $request->hubungan_ortu ?? 'Orang Tua',
            'no_hp'     => $request->no_hp_ortu,
            'no_hp_wa'  => $request->no_hp_ortu,
        ]);
    }
}