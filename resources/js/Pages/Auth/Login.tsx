import { Head, Link, useForm } from '@inertiajs/react'
import { FormEvent, useState } from 'react'
import { Eye, EyeOff, LogIn, GraduationCap, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  canResetPassword: boolean
  status?: string
  error?: string 
  sosmed: {
    instagram: string; facebook: string
    youtube: string; tiktok: string; twitter: string
  }
}

export default function Login({ canResetPassword, status, sosmed, error }: Props) {
  const [showPassword, setShowPassword] = useState(false)

  const { data, setData, post, processing, errors, reset } = useForm({
    email:    '',
    password: '',
    remember: false,
  })

  function submit(e: FormEvent) {
    e.preventDefault()
    post('/login', {
      onFinish: () => reset('password'),
    })
  }

  return (
    <>
      <Head title="Login" />

      <div className="min-h-screen flex">
        {/* Left panel — branding */}
        <div
          className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden"
          style={{ backgroundColor: '#1e3a5f' }}>

          {/* ✅ Banner — absolute, cover penuh */}
          <img
            src="/images/login-banner.png"
            alt="Banner"
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Overlay gelap biar teks terbaca */}
          <div className="absolute inset-0 bg-navy-900/50" style={{ backgroundColor: 'rgba(30,58,95,0.5)' }} />

          {/* Semua konten pakai relative z-10 */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md p-2">
              <img src="/images/LOGOYPI.png" alt="Logo Sekolah" className="w-full h-full object-contain" />
            </div>
            <span className="text-white font-semibold text-lg">SMK ISLAM YPI 2 WAY JEPARA</span>
          </div>

          <div className="relative z-10">
            <h1 className="text-4xl font-bold text-white leading-tight mb-4">
              Sistem Informasi<br />Akademik
            </h1>
            <p className="text-blue-200 text-lg leading-relaxed mb-8">
              Platform terpadu untuk manajemen akademik, absensi RFID, pembayaran SPP &amp; DU, dan komunikasi sekolah.
            </p>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Jurusan', value: '6' },
                { label: 'Fitur',   value: '40+' },
                { label: 'Role',    value: '8' },
              ].map(stat => (
                <div key={stat.label} className="rounded-xl p-4" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-blue-300 text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-blue-400 text-sm">
            © {new Date().getFullYear()} SMKS Islam YPI 2 Way Jepara
          </p>
        </div>

        {/* Right panel — form */}
        <div className="flex-1 flex items-center justify-center p-6 bg-gray-50">
          <div className="w-full max-w-md">

            {/* Mobile logo */}
            <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-gray-900 text-lg">SIA SMKS Islam YPI 2</span>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900">Selamat datang</h2>
                <p className="text-gray-500 mt-1 text-sm">Masuk ke akun kamu untuk melanjutkan</p>
              </div>

              {/* Status message */}
              {status && (
                <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">
                  {status}
                </div>
              )}

              {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
              )}

              <form onSubmit={submit} className="space-y-5">
                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    placeholder="nama@email.com"
                    autoComplete="username"
                    autoFocus
                    className={`w-full h-11 px-4 rounded-lg border text-sm outline-none transition-all
                      ${errors.email
                        ? 'border-red-400 bg-red-50 focus:ring-2 focus:ring-red-200'
                        : 'border-gray-300 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                      }`}
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-sm font-medium text-gray-700">
                      Password
                    </label>
                    {canResetPassword && (
                      <Link
                        href="/forgot-password"
                        className="text-xs text-blue-600 hover:text-blue-700 hover:underline"
                      >
                        Lupa password?
                      </Link>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={data.password}
                      onChange={(e) => setData('password', e.target.value)}
                      placeholder="Masukkan password"
                      autoComplete="current-password"
                      className={`w-full h-11 px-4 pr-11 rounded-lg border text-sm outline-none transition-all
                        ${errors.password
                          ? 'border-red-400 bg-red-50 focus:ring-2 focus:ring-red-200'
                          : 'border-gray-300 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                        }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPassword
                        ? <EyeOff className="w-4 h-4" />
                        : <Eye className="w-4 h-4" />
                      }
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1.5 text-xs text-red-600">{errors.password}</p>
                  )}
                </div>

                {/* Remember me */}
                <div className="flex items-center gap-2">
                  <input
                    id="remember"
                    type="checkbox"
                    checked={data.remember}
                    onChange={(e) => setData('remember', e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <label htmlFor="remember" className="text-sm text-gray-600 cursor-pointer select-none">
                    Ingat saya selama 7 hari
                  </label>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={processing}
                  className="w-full h-11 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {processing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Masuk...
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      Masuk
                    </>
                  )}
                </button>
              </form>

              {/* Sosial Media Sekolah */}
                <div className="mt-6 p-4 rounded-lg bg-gray-50 border border-gray-200">
                  <p className="text-xs font-medium text-gray-600 mb-3">Ikuti kami di sosial media</p>
                  <div className="flex flex-col gap-2">
                    {[
                      {
                        name:      'Instagram',
                        handle:    sosmed.instagram,        // ← dari props/setting
                        url:       sosmed.instagram,        // ← dari props/setting
                        color:     'hover:bg-pink-50 hover:border-pink-200',
                        textColor: 'text-pink-600',
                        icon: (
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                          </svg>
                        ),
                      },
                      {
                        name:      'Facebook',
                        handle:    sosmed.facebook,         // ← dari props/setting
                        url:       sosmed.facebook,         // ← dari props/setting
                        color:     'hover:bg-blue-50 hover:border-blue-200',
                        textColor: 'text-blue-600',
                        icon: (
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                          </svg>
                        ),
                      },
                      {
                        name:      'YouTube',
                        handle:    sosmed.youtube,          // ← dari props/setting
                        url:       sosmed.youtube,          // ← dari props/setting
                        color:     'hover:bg-red-50 hover:border-red-200',
                        textColor: 'text-red-600',
                        icon: (
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                          </svg>
                        ),
                      },
                      {
                        name:      'TikTok',
                        handle:    sosmed.tiktok,           // ← dari props/setting
                        url:       sosmed.tiktok,           // ← dari props/setting
                        color:     'hover:bg-gray-100 hover:border-gray-300',
                        textColor: 'text-gray-800',
                        icon: (
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.75a4.85 4.85 0 01-1.01-.06z"/>
                          </svg>
                        ),
                      },
                    ]
                    .filter(s => s.url && s.url.trim() !== '')  // ← hanya tampil kalau URL diisi di setting
                    .map(s => (
                      <a key={s.name} href={s.url} target="_blank" rel="noreferrer"
                        className={cn(
                          'flex items-center gap-3 p-2.5 rounded-lg border border-transparent transition-all',
                          s.color
                        )}>
                        <div className={cn('flex-shrink-0', s.textColor)}>{s.icon}</div>
                        <div>
                          <p className={cn('text-xs font-semibold', s.textColor)}>{s.name}</p>
                          <p className="text-[10px] text-gray-400 truncate max-w-[180px]">{s.handle}</p>
                        </div>
                        <svg className="w-3 h-3 text-gray-400 ml-auto flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                    ))}
                  </div>
                </div>
            </div>

            <p className="text-center text-xs text-gray-400 mt-6">
              SMKS Islam YPI 2 Way Jepara — Sistem Informasi Akademik
            </p>
          </div>
        </div>
      </div>
    </>
  )
}