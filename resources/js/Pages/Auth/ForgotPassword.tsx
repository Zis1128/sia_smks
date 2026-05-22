import { Head, Link, useForm } from '@inertiajs/react'
import { FormEvent } from 'react'
import { ArrowLeft, Mail, GraduationCap } from 'lucide-react'

interface Props {
  status?: string
}

export default function ForgotPassword({ status }: Props) {
  const { data, setData, post, processing, errors } = useForm({ email: '' })

  function submit(e: FormEvent) {
    e.preventDefault()
    post('/forgot-password')
  }

  return (
    <>
      <Head title="Lupa Password" />
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="font-semibold text-gray-900">SIA SMKS Islam YPI 2</span>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="mb-6">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                <Mail className="w-6 h-6 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Lupa password?</h2>
              <p className="text-gray-500 mt-1 text-sm">
                Masukkan email kamu dan kami akan mengirimkan link reset password.
              </p>
            </div>

            {status && (
              <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">
                {status}
              </div>
            )}

            <form onSubmit={submit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                <input
                  type="email"
                  value={data.email}
                  onChange={(e) => setData('email', e.target.value)}
                  placeholder="nama@email.com"
                  autoFocus
                  className={`w-full h-11 px-4 rounded-lg border text-sm outline-none transition-all
                    ${errors.email
                      ? 'border-red-400 bg-red-50 focus:ring-2 focus:ring-red-200'
                      : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                    }`}
                />
                {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>}
              </div>

              <button
                type="submit"
                disabled={processing}
                className="w-full h-11 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {processing
                  ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : 'Kirim Link Reset Password'
                }
              </button>
            </form>
          </div>

          <div className="mt-4 text-center">
            <Link href="/login" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
              <ArrowLeft className="w-4 h-4" />
              Kembali ke login
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}