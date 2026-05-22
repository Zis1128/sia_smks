import { Head, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { StatCard } from '@/components/ui/stat-card'
import { ClipboardCheck, ReceiptText, Calendar, Bell } from 'lucide-react'
import { usePage } from '@inertiajs/react'
import type { PageProps } from '@/types'

export default function SiswaDashboard() {
  const { auth } = usePage<PageProps>().props
  const nama = auth.user?.name?.split(' ')[0]

  return (
    <AppLayout title="Dashboard">
      <Head title="Dashboard Siswa" />
      <PageHeader
        title={`Halo, ${nama} 👋`}
        description={new Date().toLocaleDateString('id-ID', { weekday:'long', day:'2-digit', month:'long', year:'numeric' })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <StatCard title="Absensi Hari Ini" value="—"    description="Belum ada data"          icon={ClipboardCheck} color="green" />
        <StatCard title="Tagihan Aktif"    value="—"    description="Cek halaman tagihan"      icon={ReceiptText}    color="amber" />
        <StatCard title="Jadwal Hari Ini"  value="—"    description="Cek jadwal pelajaran"     icon={Calendar}       color="blue" />
        <StatCard title="Notifikasi"       value="0"    description="Belum ada notifikasi baru" icon={Bell}          color="violet" />
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6 text-center">
        <p className="text-sm text-gray-500">
          Selamat datang di <strong>SIA SMKS Islam YPI 2 Way Jepara</strong>.<br />
          Gunakan menu di sidebar untuk navigasi.
        </p>
        <div className="flex flex-wrap gap-3 justify-center mt-4">
          <button onClick={() => router.visit('/siswa/absensi')}
            className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
            <ClipboardCheck className="w-4 h-4" /> Lihat Absensi Saya
          </button>
          <button onClick={() => router.visit('/siswa/tagihan')}
            className="flex items-center gap-2 h-9 px-4 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50">
            <ReceiptText className="w-4 h-4" /> Lihat Tagihan
          </button>
        </div>
      </div>
    </AppLayout>
  )
}