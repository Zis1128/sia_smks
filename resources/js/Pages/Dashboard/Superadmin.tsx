import { Head } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { StatCard } from '@/components/ui/stat-card'
import {
  Users, GraduationCap, ClipboardCheck,
  ReceiptText, UserCheck, TrendingUp,
} from 'lucide-react'

export default function SuperadminDashboard() {
  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  })

  return (
    <AppLayout title="Dashboard">
      <Head title="Dashboard Superadmin" />

      <PageHeader
        title="Dashboard Superadmin"
        description={today}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
        <StatCard title="Total Siswa Aktif" value="487" description="Dari 6 jurusan" icon={GraduationCap} color="blue" trend={{ value: 3.2, label: 'dari tahun lalu' }} />
        <StatCard title="Total Guru" value="34" description="Termasuk staff TU" icon={Users} color="violet" />
        <StatCard title="Hadir Hari Ini" value="421" description="Dari 487 siswa (86.4%)" icon={ClipboardCheck} color="green" trend={{ value: 2.1, label: 'dari kemarin' }} />
        <StatCard title="Tagihan Belum Lunas" value="Rp 12.4jt" description="Dari 23 siswa" icon={ReceiptText} color="amber" />
        <StatCard title="Guru Hadir Hari Ini" value="31" description="Dari 34 guru (91.2%)" icon={UserCheck} color="cyan" />
        <StatCard title="Pembayaran Bulan Ini" value="Rp 48.6jt" description="SPP + DU" icon={TrendingUp} color="green" trend={{ value: 5.4, label: 'dari bulan lalu' }} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Kehadiran per Jurusan</h3>
          <div className="space-y-3">
            {[
              { jurusan: 'MP – Manajemen Perkantoran', hadir: 78, total: 89 },
              { jurusan: 'BR – Bisnis Ritel',           hadir: 65, total: 72 },
              { jurusan: 'AKL – Akuntansi & Keuangan', hadir: 91, total: 105 },
              { jurusan: 'FKK – Farmasi & Komunitas',  hadir: 58, total: 63 },
              { jurusan: 'AKC – Asisten Keperawatan',  hadir: 70, total: 80 },
              { jurusan: 'TSM – Teknik Sepeda Motor',  hadir: 59, total: 78 },
            ].map((item) => {
              const pct = Math.round((item.hadir / item.total) * 100)
              return (
                <div key={item.jurusan}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-gray-600 font-medium">{item.jurusan}</span>
                    <span className="text-gray-500">{item.hadir}/{item.total} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: pct >= 90 ? '#22c55e' : pct >= 75 ? '#3b82f6' : '#f59e0b' }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900">Tagihan Jatuh Tempo</h3>
            <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">5 tagihan</span>
          </div>
          <div className="space-y-2">
            {[
              { name: 'Muhammad Rizky', kelas: 'XI AKL 1', jumlah: 'Rp 250.000', jenis: 'SPP' },
              { name: 'Siti Aminah',    kelas: 'X MP 2',   jumlah: 'Rp 250.000', jenis: 'SPP' },
              { name: 'Budi Santosa',   kelas: 'XII TSM 1', jumlah: 'Rp 500.000', jenis: 'DU' },
              { name: 'Dewi Lestari',   kelas: 'X FKK 1',  jumlah: 'Rp 250.000', jenis: 'SPP' },
              { name: 'Ahmad Fauzi',    kelas: 'XI BR 1',   jumlah: 'Rp 250.000', jenis: 'SPP' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{item.name}</p>
                  <p className="text-xs text-gray-500">{item.kelas}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">{item.jumlah}</p>
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">{item.jenis}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
