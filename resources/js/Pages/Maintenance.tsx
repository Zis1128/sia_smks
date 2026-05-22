import { Head } from '@inertiajs/react'
import { GraduationCap, Settings, Clock, Mail, Phone } from 'lucide-react'

interface Props {
  school_name?: string
  contact_email?: string
  contact_phone?: string
}

export default function Maintenance({
  school_name = 'SMKS Islam YPI 2 Way Jepara',
  contact_email = '',
  contact_phone = '',
}: Props) {
  return (
    <>
      <Head title="Maintenance — SIA" />

      <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)' }}>

        {/* Animated background circles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #3b82f6, transparent)', animation: 'pulse 4s ease-in-out infinite' }} />
          <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #6366f1, transparent)', animation: 'pulse 4s ease-in-out infinite 2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-5"
            style={{ background: 'radial-gradient(circle, #38bdf8, transparent)' }} />

          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
              backgroundSize: '60px 60px'
            }} />
        </div>

        {/* Content */}
        <div className="relative z-10 w-full max-w-lg mx-auto px-6 text-center">

          {/* Logo
          <div className="flex items-center justify-center gap-3 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
            <span className="text-white font-semibold text-lg">SIA</span>
          </div> */}

          {/* Animated gear icon */}
          <div className="flex items-center justify-center mb-8">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-sm">
                <Settings
                  className="w-12 h-12 text-blue-400"
                  style={{ animation: 'spin 8s linear infinite' }}
                />
              </div>
              {/* Orbit dots */}
              <div className="absolute inset-0 rounded-full"
                style={{ animation: 'spin 3s linear infinite' }}>
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-blue-400" />
              </div>
              <div className="absolute inset-0 rounded-full"
                style={{ animation: 'spin 5s linear infinite reverse' }}>
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-indigo-400" />
              </div>
            </div>
          </div>

          {/* Text */}
          <h1 className="text-3xl font-bold text-white mb-3">
            Sedang Dalam Pemeliharaan
          </h1>
          <p className="text-blue-200 text-base leading-relaxed mb-8">
            Sistem Informasi Akademik sedang dalam proses pemeliharaan untuk meningkatkan performa dan pengalaman pengguna. Mohon bersabar, kami akan segera kembali.
          </p>

          {/* Status card */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-400 flex-shrink-0"
                style={{ animation: 'pulse 2s ease-in-out infinite' }} />
              <span className="text-amber-300 text-sm font-semibold">Maintenance sedang berlangsung</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Status Sistem',  value: 'Maintenance', color: 'text-amber-400' },
                { label: 'Estimasi',       value: 'Segera',      color: 'text-green-400' },
              ].map(s => (
                <div key={s.label} className="bg-white/5 rounded-xl p-3 text-left">
                  <p className="text-white/50 text-xs mb-1">{s.label}</p>
                  <p className={`text-sm font-semibold ${s.color}`}>{s.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Contact */}
          {(contact_email || contact_phone) && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
              {contact_email && (
                <a href={`mailto:${contact_email}`}
                  className="flex items-center gap-2 text-blue-300 hover:text-white text-sm transition-colors">
                  <Mail className="w-4 h-4" />
                  {contact_email}
                </a>
              )}
              {contact_phone && (
                <a href={`tel:${contact_phone}`}
                  className="flex items-center gap-2 text-blue-300 hover:text-white text-sm transition-colors">
                  <Phone className="w-4 h-4" />
                  {contact_phone}
                </a>
              )}
            </div>
          )}

          {/* Progress bar */}
          <div className="mb-8">
            <div className="h-1 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full rounded-full"
                style={{
                  width: '70%',
                  background: 'linear-gradient(90deg, #3b82f6, #6366f1)',
                  animation: 'progress 3s ease-in-out infinite alternate'
                }} />
            </div>
          </div>

          {/* Footer */}
          <p className="text-white/30 text-xs">
            © {new Date().getFullYear()} {school_name}
          </p>
        </div>

        {/* CSS Animations */}
        <style>{`
          @keyframes progress {
            from { width: 40%; }
            to   { width: 85%; }
          }
          @keyframes spin {
            from { transform: rotate(0deg); }
            to   { transform: rotate(360deg); }
          }
          @keyframes pulse {
            0%, 100% { opacity: 0.5; transform: scale(1); }
            50%       { opacity: 1;   transform: scale(1.05); }
          }
        `}</style>
      </div>
    </>
  )
}