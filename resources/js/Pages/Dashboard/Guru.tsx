import { Head } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { StatCard } from '@/components/ui/stat-card'
import { ClipboardCheck, Calendar, Users, BookOpen } from 'lucide-react'
import { usePage } from '@inertiajs/react'
import type { PageProps } from '@/types'

export default function GuruDashboard() {
  const { auth } = usePage<PageProps>().props
  return (
    <AppLayout title="Dashboard">
      <Head title="Dashboard Guru" />
      <PageHeader title={`Selamat datang, ${auth.user?.name?.split(' ')[0]}`}
        description={new Date().toLocaleDateString('id-ID',{weekday:'long',day:'2-digit',month:'long',year:'numeric'})} />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard title="Status Absensi"   value="—" description="Hari ini" icon={ClipboardCheck} color="green" />
        <StatCard title="Jadwal Hari Ini"  value="—" description="Jam mengajar" icon={Calendar} color="blue" />
        <StatCard title="Total Siswa"      value="—" description="Yang diajar" icon={Users} color="violet" />
        <StatCard title="Mata Pelajaran"   value="—" description="Yang diampu" icon={BookOpen} color="amber" />
      </div>
      <div className="bg-white rounded-xl border border-gray-100 p-6 text-center">
        <p className="text-sm text-gray-500">Gunakan menu di sidebar untuk navigasi fitur lengkap.</p>
      </div>
    </AppLayout>
  )
}