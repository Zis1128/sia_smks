import { useEffect, useState, useRef } from 'react'

interface Props {
  schoolLogo?: string | null
  appTitle?:   string
  schoolName?: string
  onComplete?: () => void
}

export default function SplashScreen({
  schoolLogo,
  appTitle   = 'SIA',
  schoolName = 'SMKS Islam YPI 2',
  onComplete,
}: Props) {
  const [pct,      setPct]      = useState(0)
  const [stepIdx,  setStepIdx]  = useState(0) // step yang sedang aktif
  const [visible,  setVisible]  = useState(true)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const steps = [
    'Autentikasi pengguna',
    'Memuat konfigurasi',
    'Menyiapkan dashboard',
    'Siap digunakan',
  ]

  useEffect(() => {
    // Progress bar naik bertahap
    intervalRef.current = setInterval(() => {
      setPct(p => {
        if (p >= 88) return p
        const inc = p < 30 ? 3 : p < 60 ? 2 : 0.8
        return Math.min(p + inc, 88)
      })
    }, 50)

    // Step 0 → 1 (600ms)
    const t1 = setTimeout(() => setStepIdx(1), 600)
    // Step 1 → 2 (1100ms)
    const t2 = setTimeout(() => setStepIdx(2), 1100)
    // Step 2 → 3 + complete progress (1800ms)
    const t3 = setTimeout(() => {
      setStepIdx(3)
      setPct(100)
      if (intervalRef.current) clearInterval(intervalRef.current)
    }, 1800)
    // Fade out (2300ms)
    const t4 = setTimeout(() => setVisible(false), 2300)
    // onComplete (2800ms)
    const t5 = setTimeout(() => onComplete?.(), 2800)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
      clearTimeout(t1); clearTimeout(t2)
      clearTimeout(t3); clearTimeout(t4); clearTimeout(t5)
    }
  }, [])

  return (
    <div style={{
      position:   'fixed',
      inset:      0,
      zIndex:     9999,
      display:    'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#0f172a',
      transition: visible ? 'none' : 'opacity 0.5s ease-in-out',
      opacity:    visible ? 1 : 0,
      pointerEvents: visible ? 'all' : 'none',
    }}>

      {/* Grid background */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.04,
        backgroundImage:
          'linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />

      {/* Pulse rings */}
      {[300, 200].map((size, i) => (
        <div key={i} style={{
          position:    'absolute',
          width:       size,
          height:      size,
          borderRadius: '50%',
          border:      '1px solid rgba(59,130,246,0.15)',
          animation:   `ringPulse 3s ease-in-out ${i * 0.5}s infinite`,
        }} />
      ))}

      {/* Main content */}
      <div style={{
        position:      'relative',
        zIndex:        10,
        display:       'flex',
        flexDirection: 'column',
        alignItems:    'center',
        gap:           20,
        animation:     'contentIn 0.8s cubic-bezier(0.34,1.56,0.64,1) both',
      }}>

        {/* Logo box */}
        <div style={{
          width:         88,
          height:        88,
          borderRadius:  24,
          background:    'rgba(255,255,255,0.08)',
          border:        '1px solid rgba(255,255,255,0.15)',
          display:       'flex',
          alignItems:    'center',
          justifyContent:'center',
          boxShadow:     '0 0 0 8px rgba(59,130,246,0.08), 0 0 0 16px rgba(59,130,246,0.04)',
          animation:     'logoPulse 2s ease-in-out 0.8s infinite',
          flexShrink:    0,
        }}>
          {schoolLogo ? (
            <img src={schoolLogo} alt="Logo" style={{ width: 56, height: 56, objectFit: 'contain' }} />
          ) : (
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none"
              stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 14l9-5-9-5-9 5 9 5z" />
              <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            </svg>
          )}
        </div>

        {/* Title */}
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#fff', fontSize: 36, fontWeight: 500, letterSpacing: 2, margin: 0 }}>
            {appTitle}
          </p>
          <p style={{ color: '#93c5fd', fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', margin: '4px 0 0' }}>
            {schoolName}
          </p>
        </div>

        {/* Progress bar */}
        <div style={{ width: 200, position: 'relative' }}>
          <div style={{
            height: 2, background: 'rgba(255,255,255,0.1)',
            borderRadius: 99, overflow: 'hidden',
          }}>
            <div style={{
              height:     '100%',
              borderRadius: 99,
              background: 'linear-gradient(90deg, #3b82f6, #818cf8)',
              width:      `${pct}%`,
              transition: pct === 100 ? 'width 0.3s ease' : 'width 0.1s linear',
            }} />
          </div>
          <span style={{
            position: 'absolute', right: 0, top: 6,
            fontSize: 11, color: 'rgba(255,255,255,0.3)',
            fontVariantNumeric: 'tabular-nums',
          }}>
            {Math.round(pct)}%
          </span>
        </div>

        {/* Step list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 200 }}>
          {steps.map((label, i) => {
            const isDone    = i < stepIdx
            const isActive  = i === stepIdx
            const isPending = i > stepIdx

            return (
              <div key={i} style={{
                display:   'flex',
                alignItems: 'center',
                gap:        8,
                opacity:    isPending ? 0.3 : 1,
                transition: 'opacity 0.3s ease',
                animation:  i === 0 ? 'stepIn 0.4s ease 0.6s both' :
                            i === 1 ? 'stepIn 0.4s ease 1.0s both' :
                            i === 2 ? 'stepIn 0.4s ease 1.4s both' :
                                      'stepIn 0.4s ease 1.8s both',
              }}>
                {/* Icon */}
                <div style={{
                  width:          14,
                  height:         14,
                  borderRadius:   '50%',
                  flexShrink:     0,
                  display:        'flex',
                  alignItems:     'center',
                  justifyContent: 'center',
                  background:     isDone ? '#22c55e' : isPending ? 'rgba(255,255,255,0.1)' : 'transparent',
                  border:         isActive ? '1.5px solid #3b82f6' : 'none',
                  animation:      isActive ? 'spin 1s linear infinite' : 'none',
                  fontSize:       9,
                  color:          'white',
                }}>
                  {isDone && '✓'}
                </div>

                {/* Label */}
                <span style={{
                  fontSize:    11,
                  color:       isActive ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.45)',
                  letterSpacing: 0.3,
                  transition:  'color 0.3s ease',
                }}>
                  {label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Tagline */}
      <p style={{
        position:      'absolute',
        bottom:        20,
        fontSize:      10,
        letterSpacing: 3,
        textTransform: 'uppercase',
        color:         'rgba(255,255,255,0.15)',
        animation:     'fadeIn 1s ease 1s both',
      }}>
        Sistem Informasi Akademik
      </p>

      <style>{`
        @keyframes ringPulse {
          0%,100% { transform: scale(1); opacity: 0.3; }
          50%      { transform: scale(1.05); opacity: 0.6; }
        }
        @keyframes contentIn {
          from { transform: scale(0.5) translateY(30px); opacity: 0; }
          to   { transform: scale(1) translateY(0); opacity: 1; }
        }
        @keyframes logoPulse {
          0%,100% { box-shadow: 0 0 0 8px rgba(59,130,246,0.08), 0 0 0 16px rgba(59,130,246,0.04); }
          50%      { box-shadow: 0 0 0 12px rgba(59,130,246,0.12), 0 0 0 24px rgba(59,130,246,0.06); }
        }
        @keyframes stepIn {
          from { opacity: 0; transform: translateX(-8px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>
    </div>
  )
}