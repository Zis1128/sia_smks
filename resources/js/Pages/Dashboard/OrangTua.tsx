import { Head, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { StatCard } from '@/components/ui/stat-card'
import { ClipboardCheck, ReceiptText, Bell, Megaphone } from 'lucide-react'
import { usePage } from '@inertiajs/react'
import type { PageProps } from '@/types'

export default function OrangTuaDashboard() {
  const { auth } = usePage<PageProps>().props
  return (
    <AppLayout title="Dashboard">
      <Head title="Dashboard Orang Tua" />
      <PageHeader title={`Selamat datang, ${auth.user?.name?.split(' ')[0]}`}
        description="Pantau kehadiran dan tagihan anak Anda" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <StatCard title="Absensi Anak Hari Ini" value="—" description="Belum ada data" icon={ClipboardCheck} color="green" />
        <StatCard title="Tagihan Belum Lunas"   value="—" description="Segera bayar"   icon={ReceiptText}    color="amber" />
        <StatCard title="Notifikasi"            value="0" description="Belum dibaca"   icon={Bell}           color="blue" />
        <StatCard title="Pengumuman"            value="0" description="Terbaru"        icon={Megaphone}      color="violet" />
      </div>
      <div className="bg-white rounded-xl border border-gray-100 p-6 text-center">
        <p className="text-sm text-gray-500">Gunakan menu di sidebar untuk navigasi fitur lengkap.</p>
        <div className="flex flex-wrap gap-3 justify-center mt-4">
          <button onClick={() => router.visit('/orang-tua/absensi')}
            className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
            <ClipboardCheck className="w-4 h-4" /> Lihat Absensi Anak
          </button>
          <button onClick={() => router.visit('/orang-tua/tagihan')}
            className="flex items-center gap-2 h-9 px-4 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50">
            <ReceiptText className="w-4 h-4" /> Lihat Tagihan
          </button>
        </div>
      </div>
    </AppLayout>
  )
}