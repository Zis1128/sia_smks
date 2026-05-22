import { Head, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { CheckCircle2, XCircle, AlertTriangle, ArrowLeft, Users, CreditCard, Heart } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  result: {
    imported: string[]
    skipped:  string[]
    errors:   string[]
    summary:  { siswa: number; rfid: number; ortu: number }
  }
}

export default function ImportResult({ result }: Props) {
  return (
    <AppLayout title="Hasil Import Siswa">
      <Head title="Hasil Import" />
      <PageHeader title="Hasil Import Siswa" description="Ringkasan proses import data" />

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Siswa Berhasil', value: result.summary.siswa, icon: Users,      color: 'bg-green-50 text-green-600'  },
          { label: 'Kartu RFID',    value: result.summary.rfid,  icon: CreditCard,  color: 'bg-blue-50 text-blue-600'    },
          { label: 'Akun Ortu',     value: result.summary.ortu,  icon: Heart,       color: 'bg-pink-50 text-pink-600'    },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', s.color)}>
              <s.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Detail */}
      <div className="space-y-4">
        {/* Berhasil */}
        {result.imported.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-green-50 border-b border-green-100">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <h3 className="text-sm font-semibold text-green-800">
                Berhasil ({result.imported.length})
              </h3>
            </div>
            <div className="divide-y divide-gray-50 max-h-48 overflow-y-auto">
              {result.imported.map((item, i) => (
                <p key={i} className="px-4 py-2 text-xs text-gray-700">{item}</p>
              ))}
            </div>
          </div>
        )}

        {/* Dilewati */}
        {result.skipped.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-amber-50 border-b border-amber-100">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-semibold text-amber-800">
                Dilewati ({result.skipped.length})
              </h3>
            </div>
            <div className="divide-y divide-gray-50 max-h-48 overflow-y-auto">
              {result.skipped.map((item, i) => (
                <p key={i} className="px-4 py-2 text-xs text-gray-600">{item}</p>
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {result.errors.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border-b border-red-100">
              <XCircle className="w-4 h-4 text-red-600" />
              <h3 className="text-sm font-semibold text-red-800">
                Error ({result.errors.length})
              </h3>
            </div>
            <div className="divide-y divide-gray-50 max-h-48 overflow-y-auto">
              {result.errors.map((item, i) => (
                <p key={i} className="px-4 py-2 text-xs text-red-600">{item}</p>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6">
        <button onClick={() => router.visit('/superadmin/import-siswa')}
          className="flex items-center gap-2 h-10 px-5 rounded-xl border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Import
        </button>
      </div>
    </AppLayout>
  )
}