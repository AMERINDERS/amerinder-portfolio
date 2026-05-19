import { useRef, useEffect, useState, useLayoutEffect } from 'react'

export default function WelcomeScene({ selected, onSelect, onConfirm }) {
  const canvasRef = useRef(null)
  const stateRef  = useRef({
    w: 0, h: 0, dpr: 1, t: 0,
    mouse: { x: -9999, y: -9999, active: false, down: false },
    dragging: null,
    orbs: {
      recruiter: { x: 0, y: 0, vx: 0, vy: 0, anchorX: 0, anchorY: 0, r: 110, hover: 0, hueColor: '#d4ff57' },
      dev:       { x: 0, y: 0, vx: 0, vy: 0, anchorX: 0, anchorY: 0, r: 110, hover: 0, hueColor: '#ff8a3d' },
    },
    particles: [],
    selected: null,
    initialized: false,
    isVertical: false,
  })
  const rafRef    = useRef(null)
  const labelsRef = useRef({ recruiter: null, dev: null })
  const ctaRef    = useRef(null)

  // Hero block top — sits just below the nav pill, measured dynamically
  const [heroTop, setHeroTop] = useState(120)
  useLayoutEffect(() => {
    function measure() {
      const pill = document.querySelector('#nav-pill')
      setHeroTop(pill ? pill.getBoundingClientRect().bottom + 28 : 120)
    }
    // rAF lets ThreeStateToggle's own useLayoutEffect settle first
    const raf = requestAnimationFrame(measure)
    window.addEventListener('resize', measure)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', measure) }
  }, [])

  // Sync selected prop into stateRef without re-render
  useEffect(() => { stateRef.current.selected = selected }, [selected])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')
    const s      = stateRef.current

    // ── Layout ──────────────────────────────────────────────────────────
    function layout() {
      const rect = canvas.parentElement.getBoundingClientRect()
      const dpr  = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width        = rect.width  * dpr
      canvas.height       = rect.height * dpr
      canvas.style.width  = rect.width  + 'px'
      canvas.style.height = rect.height + 'px'
      ctx.scale(dpr, dpr)

      s.w   = rect.width
      s.h   = rect.height
      s.dpr = dpr

      const r          = Math.max(48, Math.min(130, Math.min(rect.width, rect.height) * 0.12))
      const hGap       = rect.width * 0.23
      const isVertical = hGap < r * 1.5
      s.isVertical     = isVertical

      if (isVertical) {
        const vGap = Math.min(rect.height * 0.20, 160)
        const cy   = rect.height * 0.44
        s.orbs.recruiter.anchorX = rect.width / 2
        s.orbs.recruiter.anchorY = cy - vGap
        s.orbs.dev.anchorX       = rect.width / 2
        s.orbs.dev.anchorY       = cy + vGap
      } else {
        const clampedGap         = Math.min(hGap, 260)
        s.orbs.recruiter.anchorX = rect.width / 2 - clampedGap
        s.orbs.recruiter.anchorY = rect.height * 0.57
        s.orbs.dev.anchorX       = rect.width / 2 + clampedGap
        s.orbs.dev.anchorY       = rect.height * 0.57
      }
      s.orbs.recruiter.r = r
      s.orbs.dev.r       = r

      if (!s.initialized) {
        s.orbs.recruiter.x = s.orbs.recruiter.anchorX
        s.orbs.recruiter.y = s.orbs.recruiter.anchorY
        s.orbs.dev.x       = s.orbs.dev.anchorX
        s.orbs.dev.y       = s.orbs.dev.anchorY
        s.initialized      = true

        const count = Math.floor((rect.width * rect.height) / 9000)
        s.particles = Array.from({ length: count }, () => ({
          x:    Math.random() * rect.width,
          y:    Math.random() * rect.height,
          vx:   (Math.random() - 0.5) * 0.2,
          vy:   (Math.random() - 0.5) * 0.2,
          life: Math.random(),
          base: 0.4 + Math.random() * 0.6,
        }))
      }
    }

    // ── Input helpers ────────────────────────────────────────────────────
    function getXY(e) {
      if (e.touches && e.touches.length > 0)
        return { x: e.touches[0].clientX, y: e.touches[0].clientY }
      return { x: e.clientX, y: e.clientY }
    }

    function hitOrb(px, py) {
      for (const id of ['recruiter', 'dev']) {
        const o  = s.orbs[id]
        const dx = px - o.x
        const dy = py - o.y
        if (Math.sqrt(dx * dx + dy * dy) < o.r) return id
      }
      return null
    }

    function onDown(e) {
      const { x, y } = getXY(e)
      const hit = hitOrb(x, y)
      if (hit) {
        s.dragging = hit
        s.mouse.down = true
      }
    }

    function onMove(e) {
      const { x, y } = getXY(e)
      s.mouse.x      = x
      s.mouse.y      = y
      s.mouse.active = true
      if (s.dragging) {
        s.orbs[s.dragging].x = x
        s.orbs[s.dragging].y = y
      }
    }

    function onUp(e) {
      if (s.dragging) {
        const { x, y } = getXY(e.changedTouches ? { touches: e.changedTouches } : e)
        const hit = hitOrb(x, y)
        if (hit === s.dragging) onSelect(hit)
      }
      s.dragging   = null
      s.mouse.down = false
    }

    function onClick(e) {
      const { x, y } = getXY(e)
      const hit = hitOrb(x, y)
      if (hit) onSelect(hit)
    }

    canvas.addEventListener('mousedown',  onDown)
    canvas.addEventListener('touchstart', onDown, { passive: true })
    canvas.addEventListener('mousemove',  onMove)
    canvas.addEventListener('touchmove',  onMove, { passive: true })
    canvas.addEventListener('mouseup',    onUp)
    canvas.addEventListener('touchend',   onUp)
    canvas.addEventListener('click',      onClick)

    // ── Enter key ────────────────────────────────────────────────────────
    function onKeyDown(e) {
      if (e.key === 'Enter' && s.selected) onConfirm()
    }
    window.addEventListener('keydown', onKeyDown)

    // ── Resize ───────────────────────────────────────────────────────────
    function onResize() { layout() }
    window.addEventListener('resize', onResize)

    // ── Draw helpers ─────────────────────────────────────────────────────
    function drawOrb(orb, id) {
      const sel     = s.selected
      const isSel   = sel === id
      const isOther = sel && sel !== id
      const alpha   = isOther ? 0.35 : 1

      function hexToRgba(hex, a) {
        const r = parseInt(hex.slice(1, 3), 16)
        const g = parseInt(hex.slice(3, 5), 16)
        const b = parseInt(hex.slice(5, 7), 16)
        return `rgba(${r},${g},${b},${a})`
      }

      ctx.save()

      // Outer glow halo — drawn first so it sits behind everything
      ctx.globalAlpha = alpha * (isSel ? 0.5 : 0.18)
      const halo = ctx.createRadialGradient(orb.x, orb.y, orb.r * 0.5, orb.x, orb.y, orb.r * 2.4)
      halo.addColorStop(0, hexToRgba(orb.hueColor, 0.4))
      halo.addColorStop(1, hexToRgba(orb.hueColor, 0))
      ctx.beginPath()
      ctx.arc(orb.x, orb.y, orb.r * 2.4, 0, Math.PI * 2)
      ctx.fillStyle = halo
      ctx.fill()

      // Main sphere body — bright center fading to transparent edge
      ctx.globalAlpha = alpha
      const body = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r)
      body.addColorStop(0,    hexToRgba(orb.hueColor, 0.95))
      body.addColorStop(0.35, hexToRgba(orb.hueColor, 0.80))
      body.addColorStop(0.65, hexToRgba(orb.hueColor, 0.45))
      body.addColorStop(0.85, hexToRgba(orb.hueColor, 0.15))
      body.addColorStop(1,    hexToRgba(orb.hueColor, 0))
      ctx.beginPath()
      ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2)
      ctx.fillStyle = body
      ctx.fill()

      // Specular highlight — offset up-left, makes it look 3D
      const specX = orb.x - orb.r * 0.28
      const specY = orb.y - orb.r * 0.28
      const spec  = ctx.createRadialGradient(specX, specY, 0, specX, specY, orb.r * 0.55)
      spec.addColorStop(0,   'rgba(255,255,255,0.62)')
      spec.addColorStop(0.4, 'rgba(255,255,255,0.18)')
      spec.addColorStop(1,   'rgba(255,255,255,0)')
      ctx.beginPath()
      ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2)
      ctx.fillStyle = spec
      ctx.fill()

      // Selection ring with pulse
      if (isSel) {
        const pulse = 1 + Math.sin(s.t * 0.04) * 0.06
        ctx.beginPath()
        ctx.arc(orb.x, orb.y, orb.r * pulse + 8, 0, Math.PI * 2)
        ctx.strokeStyle = hexToRgba(orb.hueColor, 0.55)
        ctx.lineWidth   = 1.5
        ctx.stroke()
      }

      // Hover ring — subtle outline that appears on mouse proximity
      if (orb.hover > 0.05 && !isSel) {
        ctx.beginPath()
        ctx.arc(orb.x, orb.y, orb.r + 4, 0, Math.PI * 2)
        ctx.strokeStyle = hexToRgba(orb.hueColor, orb.hover * 0.4)
        ctx.lineWidth   = 1
        ctx.stroke()
      }

      ctx.restore()
    }

    function drawParticles() {
      const sel = s.selected
      for (const p of s.particles) {
        // Drift
        p.x += p.vx
        p.y += p.vy

        // Gentle attraction toward selected orb
        if (sel) {
          const orb = s.orbs[sel]
          const dx  = orb.x - p.x
          const dy  = orb.y - p.y
          const d   = Math.sqrt(dx * dx + dy * dy)
          if (d > 1) {
            p.vx += (dx / d) * 0.003
            p.vy += (dy / d) * 0.003
          }
          // Speed cap
          const spd = Math.sqrt(p.vx * p.vx + p.vy * p.vy)
          if (spd > 0.6) { p.vx *= 0.6 / spd; p.vy *= 0.6 / spd }
        }

        // Wrap edges
        if (p.x < 0) p.x += s.w
        if (p.x > s.w) p.x -= s.w
        if (p.y < 0) p.y += s.h
        if (p.y > s.h) p.y -= s.h

        const opacity = p.base * (0.3 + 0.12 * Math.sin(s.t * 0.02 + p.life * 10))
        ctx.beginPath()
        ctx.arc(p.x, p.y, 1 + Math.random() * 0.5, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${opacity})`
        ctx.fill()
      }
    }

    function updateHover() {
      const mx = s.mouse.x
      const my = s.mouse.y
      for (const id of ['recruiter', 'dev']) {
        const o  = s.orbs[id]
        const dx = mx - o.x
        const dy = my - o.y
        const inside = Math.sqrt(dx * dx + dy * dy) < o.r
        o.hover += (inside ? 1 : 0 - o.hover) * 0.12
      }
    }

    function updateLabels() {
      const sel = s.selected
      for (const id of ['recruiter', 'dev']) {
        const el  = labelsRef.current[id]
        const orb = s.orbs[id]
        if (!el) continue
        const isSel   = sel === id
        const isOther = sel && sel !== id

        el.style.left    = orb.x + 'px'
        el.style.top     = (orb.y + orb.r + 18) + 'px'
        el.style.opacity = isOther ? '0.3' : '1'
        el.style.transform = 'translateX(-50%)'

        const main = el.querySelector('.orb-label-main')
        if (main) main.style.color = isSel ? orb.hueColor : '#ffffff'
      }

      if (ctaRef.current) {
        ctaRef.current.style.opacity = sel ? '1' : '0'
      }
    }

    // ── Main loop ────────────────────────────────────────────────────────
    function tick() {
      s.t++
      ctx.clearRect(0, 0, s.w, s.h)

      // Physics
      for (const id of ['recruiter', 'dev']) {
        const orb = s.orbs[id]
        if (s.dragging === id) continue
        const dx = orb.anchorX - orb.x
        const dy = orb.anchorY - orb.y
        orb.vx += dx * 0.04
        orb.vy += dy * 0.04
        orb.vx *= 0.88
        orb.vy *= 0.88
        orb.x  += orb.vx
        orb.y  += orb.vy
      }

      updateHover()
      drawParticles()
      drawOrb(s.orbs.recruiter, 'recruiter')
      drawOrb(s.orbs.dev, 'dev')
      updateLabels()

      rafRef.current = requestAnimationFrame(tick)
    }

    layout()
    rafRef.current = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize',  onResize)
      window.removeEventListener('keydown', onKeyDown)
      canvas.removeEventListener('mousedown',  onDown)
      canvas.removeEventListener('touchstart', onDown)
      canvas.removeEventListener('mousemove',  onMove)
      canvas.removeEventListener('touchmove',  onMove)
      canvas.removeEventListener('mouseup',    onUp)
      canvas.removeEventListener('touchend',   onUp)
      canvas.removeEventListener('click',      onClick)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0 }} />

      {/* Hero heading */}
      <div style={{
        position: 'absolute',
        top: heroTop,
        left: '50%',
        transform: 'translateX(-50%)',
        textAlign: 'center',
        pointerEvents: 'none',
        userSelect: 'none',
        zIndex: 1,
      }}>
        <div style={{
          fontFamily: "'Geist Mono', monospace",
          fontSize: 10,
          letterSpacing: '0.24em',
          color: 'rgba(255,255,255,0.45)',
          marginBottom: 14,
        }}>
          WHO ARE YOU?
        </div>
        <div style={{
          fontFamily: "'Instrument Serif', serif",
          fontSize: 'clamp(40px, 5.5vw, 70px)',
          color: '#ffffff',
          lineHeight: 1.1,
          marginBottom: 14,
        }}>
          Pick a <em>tour</em>.
        </div>
        <div style={{
          fontFamily: "'Geist Mono', monospace",
          fontSize: 11,
          letterSpacing: '0.12em',
          color: 'rgba(255,255,255,0.48)',
          whiteSpace: 'nowrap',
        }}>
          Two ways to read the same person.
        </div>
      </div>

      {/* Orb labels */}
      {['recruiter', 'dev'].map(id => (
        <div
          key={id}
          ref={el => labelsRef.current[id] = el}
          style={{
            position: 'absolute',
            textAlign: 'center',
            pointerEvents: 'none',
            transition: 'opacity 240ms ease',
            userSelect: 'none',
          }}
        >
          <div style={{
            fontFamily: "'Geist Mono', monospace",
            fontSize: 10,
            letterSpacing: '0.2em',
            color: id === 'recruiter' ? 'rgba(212,255,87,0.7)' : 'rgba(255,138,61,0.7)',
            marginBottom: 8,
          }}>
            {id === 'recruiter' ? '01 / EDITORIAL' : '02 / IDE'}
          </div>
          <div
            className="orb-label-main"
            style={{
              fontFamily: "'Instrument Serif', serif",
              fontStyle: 'italic',
              fontSize: 26,
              lineHeight: 1.1,
              color: '#ffffff',
              transition: 'color 240ms ease',
              marginBottom: 8,
            }}
          >
            {id === 'recruiter' ? 'The Story' : 'The Source'}
          </div>
          <div style={{
            fontFamily: "'Geist', sans-serif",
            fontSize: 12,
            lineHeight: 1.5,
            color: 'rgba(255,255,255,0.6)',
            maxWidth: 180,
            margin: '0 auto',
          }}>
            {id === 'recruiter'
              ? <><span>For recruiters, PMs, designers.</span><br /><span>Plain English, big pictures.</span></>
              : <><span>For engineers. Code, stack, commits,</span><br /><span>system design.</span></>}
          </div>
        </div>
      ))}

      {/* Enter CTA */}
      <div
        ref={ctaRef}
        onClick={() => selected && onConfirm()}
        style={{
          position: 'absolute',
          bottom: '8%',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          opacity: 0,
          transition: 'opacity 320ms ease',
          cursor: 'pointer',
          pointerEvents: selected ? 'auto' : 'none',
          userSelect: 'none',
          whiteSpace: 'nowrap',
        }}
      >
        <div style={{
          padding: '14px 36px',
          background: selected === 'recruiter' ? '#d4ff57' : '#ff8a3d',
          color: '#0c0a10',
          borderRadius: 999,
          fontFamily: "'Geist Mono', monospace",
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: '0.16em',
          transition: 'background 200ms',
        }}>
          ENTER — {selected === 'recruiter' ? 'THE STORY' : 'THE SOURCE'} →
        </div>
        <div style={{
          fontFamily: "'Geist Mono', monospace",
          fontSize: 10,
          letterSpacing: '0.14em',
          color: 'rgba(255,255,255,0.38)',
        }}>
          or press Enter
        </div>
      </div>

      {/* Bottom status bar */}
      <div style={{
        position: 'absolute',
        bottom: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        fontFamily: "'Geist Mono', monospace",
        fontSize: 10,
        letterSpacing: '0.14em',
        color: 'rgba(255,255,255,0.4)',
        whiteSpace: 'nowrap',
        opacity: selected ? 1 : 0,
        transition: 'opacity 300ms ease',
        pointerEvents: 'none',
        userSelect: 'none',
      }}>
        {'↓ Selected: '}
        <span style={{ color: selected === 'recruiter' ? '#d4ff57' : '#ff8a3d', fontWeight: 600 }}>
          {selected === 'recruiter' ? 'The Story' : 'The Source'}
        </span>
        {'. Press '}
        <span style={{ border: '1px solid rgba(255,255,255,0.22)', borderRadius: 3, padding: '1px 5px' }}>
          Enter
        </span>
        {' to continue.'}
      </div>
    </div>
  )
}
