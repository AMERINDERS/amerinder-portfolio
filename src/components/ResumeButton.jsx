import { useState } from 'react'

export default function ResumeButton() {
  const [hovered, setHovered] = useState(false)
  return (
    <a
      href="/resume.pdf"
      download="Amerinder_Singh_Resume.pdf"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '8px 20px',
        background: hovered ? '#d4ff57' : '#ede8e3',
        color: '#0c0a10',
        borderRadius: 999,
        fontFamily: "'Geist Mono', monospace",
        fontSize: 11, fontWeight: 600, letterSpacing: '0.16em',
        textDecoration: 'none',
        transform: hovered ? 'scale(1.02)' : 'scale(1)',
        transition: 'background 200ms, transform 200ms',
        pointerEvents: 'auto',
        flexShrink: 0,
      }}
    >
      RESUME ↗
    </a>
  )
}
