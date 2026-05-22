import { Head } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { StatCard } from '@/components/ui/stat-card'
import { ReceiptText, Wallet, UserCheck, TrendingUp } from 'lucide-react'
import { usePage } from '@inertiajs/react'
import type { PageProps } from '@/types'

export default function BendaharaDashboard() {
  const { auth } = usePage<PageProps>().props
  return (
    <AppLayout title="Dashboard">
      <Head title="Dashboard Bendahara" />
      <PageHeader title={`Selamat datang, ${auth.user?.name?.split(' ')[0]}`}
        description="Dashboard Bendahara" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard title="Pemasukan Hari Ini"    value="Rp 0" description="SPP + DU"          icon={TrendingUp}  color="green" />
        <StatCard title="Tagihan Jatuh Tempo"   value="0"    description="Hari ini"           icon={ReceiptText} color="amber" />
        <StatCard title="Menunggu Verifikasi"   value="0"    description="Transfer masuk"     icon={UserCheck}   color="blue" />
        <StatCard title="Pemasukan Bulan Ini"   value="Rp 0" description="Total terkumpul"   icon={Wallet}      color="violet" />
      </div>
      <div className="bg-white rounded-xl border border-gray-100 p-6 text-center">
        <p className="text-sm text-gray-500">Gunakan menu di sidebar untuk navigasi fitur lengkap.</p>
      </div>
    </AppLayout>
  )
}