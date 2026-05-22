import { Head } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { StatCard } from '@/components/ui/stat-card'
import { Users, ClipboardCheck, BookOpen, Calendar } from 'lucide-react'
import { usePage } from '@inertiajs/react'
import type { PageProps } from '@/types'

export default function WakaDashboard() {
  const { auth } = usePage<PageProps>().props
  return (
    <AppLayout title="Dashboard">
      <Head title="Dashboard Waka Kurikulum" />
      <PageHeader title={`Selamat datang, ${auth.user?.name?.split(' ')[0]}`}
        description="Dashboard Waka Kurikulum" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard title="Guru Hadir"      value="—" description="Hari ini" icon={Users} color="green" />
        <StatCard title="Kelas Aktif"     value="—" description="Tahun ini" icon={ClipboardCheck} color="blue" />
        <StatCard title="Mata Pelajaran"  value="—" description="Terdaftar" icon={BookOpen} color="violet" />
        <StatCard title="Jadwal Aktif"    value="—" description="Minggu ini" icon={Calendar} color="amber" />
      </div>
      <div className="bg-white rounded-xl border border-gray-100 p-6 text-center">
        <p className="text-sm text-gray-500">Gunakan menu di sidebar untuk navigasi fitur lengkap.</p>
      </div>
    </AppLayout>
  )
}