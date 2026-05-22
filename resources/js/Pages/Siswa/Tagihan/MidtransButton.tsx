import { useState } from 'react'
import { CreditCard, Loader2 } from 'lucide-react'
import axios from 'axios'

interface Props {
  tagihanId:  number
  sisaFormat: string
  snapUrl:    string
  clientKey:  string
}

declare global {
  interface Window {
    snap: {
      pay: (token: string, options: {
        onSuccess: (result: any) => void
        onPending: (result: any) => void
        onError:   (result: any) => void
        onClose:   () => void
      }) => void
    }
  }
}

function loadSnapScript(snapUrl: string, clientKey: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.snap) { resolve(); return }
    document.querySelectorAll('script[src*="snap.js"]').forEach(el => el.remove())
    const script = document.createElement('script')
    script.src   = snapUrl
    script.setAttribute('data-client-key', clientKey)
    script.onload  = () => setTimeout(() => resolve(), 500)
    script.onerror = () => reject(new Error('Gagal memuat Midtrans. Cek koneksi internet.'))
    document.head.appendChild(script)
  })
}

export default function MidtransButton({ tagihanId, sisaFormat, snapUrl, clientKey }: Props) {
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState<string | null>(null)

  async function handlePay() {
    setLoading(true)
    setError(null)

    try {
      // 1. Load Snap.js
      await loadSnapScript(snapUrl, clientKey)

      if (!window.snap) {
        throw new Error('Midtrans belum siap. Refresh halaman dan coba lagi.')
      }

      // 2. POST via axios — otomatis handle CSRF token
      const { data } = await axios.post('/siswa/pembayaran/midtrans/checkout', {
        tagihan_id: tagihanId,
      })

      // 3. Tampilkan popup Snap
      window.snap.pay(data.snap_token, {
        onSuccess: () => {
          setLoading(false)
          window.location.href = `/siswa/pembayaran/midtrans/finish?transaction_status=settlement&order_id=${data.order_id}`
        },
        onPending: () => {
          setLoading(false)
          window.location.href = `/siswa/pembayaran/midtrans/finish?transaction_status=pending&order_id=${data.order_id}`
        },
        onError: (result: any) => {
          setLoading(false)
          setError('Pembayaran gagal: ' + (result.status_message ?? 'Unknown error'))
        },
        onClose: () => {
          setLoading(false)
        },
      })

    } catch (err: any) {
      setLoading(false)
      const msg = err.response?.data?.error
             ?? err.response?.data?.message
             ?? err.message
             ?? 'Terjadi kesalahan.'
      setError(msg)
    }
  }

  return (
    <div>
      <button
        onClick={handlePay}
        disabled={loading}
        className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-50 transition-colors">
        {loading
          ? <><Loader2 className="w-4 h-4 animate-spin" /> Memproses...</>
          : <><CreditCard className="w-4 h-4" /> Bayar Online ({sisaFormat})</>
        }
      </button>
      {error && (
        <p className="mt-1.5 text-xs text-red-600 max-w-xs">{error}</p>
      )}
    </div>
  )
}