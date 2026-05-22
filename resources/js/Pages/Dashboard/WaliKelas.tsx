import { Head } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { StatCard } from '@/components/ui/stat-card'
import { ClipboardCheck, Users, FileText, Megaphone } from 'lucide-react'
import { usePage } from '@inertiajs/react'
import type { PageProps } from '@/types'

export default function WaliKelasDashboard() {
  const { auth } = usePage<PageProps>().props
  return (
    <AppLayout title="Dashboard">
      <Head title="Dashboard Wali Kelas" />
      <PageHeader title={`Selamat datang, ${auth.user?.name?.split(' ')[0]}`}
        description="Dashboard Wali Kelas" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard title="Hadir Hari Ini"   value="—" description="Siswa kelas saya" icon={ClipboardCheck} color="green" />
        <StatCard title="Total Siswa"      value="—" description="Di kelas saya" icon={Users} color="blue" />
        <StatCard title="Izin Pending"     value="—" description="Menunggu approval" icon={FileText} color="amber" />
        <StatCard title="Pengumuman"       value="—" description="Belum dibaca" icon={Megaphone} color="violet" />
      </div>
      <div className="bg-white rounded-xl border border-gray-100 p-6 text-center">
        <p className="text-sm text-gray-500">Gunakan menu di sidebar untuk navigasi fitur lengkap.</p>
      </div>
    </AppLayout>
  )
}