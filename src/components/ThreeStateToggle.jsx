import { useState, useLayoutEffect } from 'react'
import { useIsMobile } from '../hooks/useIsMobile'

const COLORS = {
  welcome:   { text: '#ffffff',  bg: 'rgba(255,255,255,0.08)', shadow: 'inset 0 0 0 1px rgba(255,255,255,0.12)' },
  recruiter: { text: '#d4ff57',  bg: 'rgba(212,255,87,0.12)',  shadow: 'inset 0 0 0 1px rgba(212,255,87,0.5), 0 0 24px rgba(212,255,87,0.2)' },
  dev:       { text: '#ff8a3d',  bg: 'rgba(255,138,61,0.12)',  shadow: 'inset 0 0 0 1px rgba(255,138,61,0.5), 0 0 24px rgba(255,138,61,0.2)' },
}

const ITEMS = [
  { id: 'welcome',   label: 'Welcome',    sub: '00' },
  { id: 'recruiter', label: 'The Story',  sub: '01' },
  { id: 'dev',       label: 'The Source', sub: '02' },
]

export default function ThreeStateToggle({ view, setView }) {
  const isMobile = useIsMobile()
  const idx = ITEMS.findIndex(x => x.id === view)
  const activeColor = COLORS[view]

  const [pillTop, setPillTop] = useState(18)
  useLayoutEffect(() => {
    function measure() {
      const header = document.querySelector('[data-main-header]')
      setPillTop(header ? header.getBoundingClientRect().bottom + 8 : 18)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [view])

  return (
    <div id="nav-pill" style={{
      position: 'fixed',
      top: pillTop,
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 100,
      transition: 'top 280ms cubic-bezier(.2,.85,.2,1)',
    }}>
      <div style={styles.pill}>

        {/* Sliding indicator */}
        <div style={{
          position: 'absolute',
          top: 2,
          left: 0,
          height: 'calc(100% - 4px)',
          width: `calc(${100 / ITEMS.length}% - 4px)`,
          borderRadius: 999,
          background: activeColor.bg,
          boxShadow: activeColor.shadow,
          transform: `translateX(calc(${idx * 100}% + ${idx === 0 ? 2 : idx * 4 + 2}px))`,
          transition: 'transform 460ms cubic-bezier(.2,.85,.2,1), background 280ms ease, box-shadow 280ms ease',
          pointerEvents: 'none',
        }} />

        {/* Segments */}
        {ITEMS.map((item) => {
          const isActive = view === item.id
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: isMobile ? 6 : 10,
                padding: isMobile ? '8px 12px' : '10px 22px',
                borderRadius: 999,
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                minWidth: isMobile ? 0 : 168,
                flex: isMobile ? 1 : undefined,
                whiteSpace: 'nowrap',
                transition: 'color 240ms ease',
                color: isActive ? COLORS[item.id].text : 'rgba(255,255,255,0.78)',
              }}
            >
              {/* Number badge — hidden on mobile */}
              {!isMobile && (
                <span style={{
                  fontFamily: "'Geist Mono', monospace",
                  fontSize: 10,
                  letterSpacing: '0.18em',
                  opacity: 0.6,
                }}>
                  {item.sub}
                </span>
              )}

              {/* Label */}
              <span style={{
                fontSize: 13,
                letterSpacing: '0.02em',
                fontWeight: isActive ? 500 : 400,
                fontFamily: item.id === 'welcome'
                  ? "'Geist Mono', monospace"
                  : "'Geist', sans-serif",
              }}>
                {item.label}
              </span>
            </button>
          )
        })}

      </div>
    </div>
  )
}

const styles = {
  pill: {
    position: 'relative',
    display: 'flex',
    padding: 2,
    borderRadius: 999,
    background: 'rgba(12, 10, 16, 0.7)',
    border: '1px solid rgba(255,255,255,0.08)',
    backdropFilter: 'blur(20px) saturate(1.4)',
    WebkitBackdropFilter: 'blur(20px) saturate(1.4)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
  },
}