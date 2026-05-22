import { Head, Link } from '@inertiajs/react'
import { ShieldX } from 'lucide-react'

interface Props {
  message?: string
}

export default function Error403({ message }: Props) {
  return (
    <>
      <Head title="403 - Akses Ditolak" />
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-6">
            <ShieldX className="w-10 h-10 text-red-500" />
          </div>
          <h1 className="text-6xl font-bold text-gray-900 mb-2">403</h1>
          <h2 className="text-xl font-semibold text-gray-700 mb-3">Akses Ditolak</h2>
          <p className="text-gray-500 mb-8">
            {message || 'Kamu tidak memiliki izin untuk mengakses halaman ini.'}
          </p>
          <div className="flex gap-3 justify-center">
            <Link
              href="/"
              className="px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Kembali ke Dashboard
            </Link>
            <Link
              href="/login"
              className="px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Login Ulang
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}