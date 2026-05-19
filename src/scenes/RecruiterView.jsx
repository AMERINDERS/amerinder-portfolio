import { useState, useLayoutEffect, useRef } from 'react'
import emailjs from '@emailjs/browser'
import { useIsMobile } from '../hooks/useIsMobile'
import ResumeButton from '../components/ResumeButton'

const NAV_LINKS = [
  { label: 'About',      id: 'about'      },
  { label: 'Stack',      id: 'stack'      },
  { label: 'Experience', id: 'experience' },
  { label: 'Work',       id: 'work'       },
  { label: 'Connect',    id: 'connect'    },
]

const STACK = [
  { category: 'Cloud & Infra', skills: ['AWS', 'Azure DevOps', 'Docker'] },
  { category: 'Databases',     skills: ['SQL Server'] },
  { category: 'Backend',       skills: ['Node.js', 'Java', '.NET', 'C'] },
  { category: 'Frontend',      skills: ['React', 'Angular'] },
]

const EXPERIENCE = [
  {
    id: 'yen',
    period: 'Apr 2026 — Present',
    company: 'Young Engineers Niagara',
    role: 'Coding & Robotics Instructor',
    detail: 'Designing and delivering coding and robotics curriculum for students aged 7–17. Built project-based learning programs covering block coding, C, and Arduino with hardware integration and robotics kits. Managing classroom sessions and iterating on curriculum based on outcomes.',
  },
  {
    id: 'mps',
    period: 'Jan 2025 — May 2026',
    company: 'Ministry of Public Service & Business Delivery',
    role: 'Junior Technical Analyst',
    detail: 'Ran demos for client stakeholders, showcasing team features each sprint and taking feedback. Gave detailed pointers to the team on findings and improvements. Spent 4 months as a manual tester before moving into development — building and fixing features on a government website using .NET, Angular, SQL Server, and Azure DevOps. Also emceed and organized 2 branch meetings with over 300 participants each.',
  },
]

const PROJECTS = [
  { num: '01', name: 'Asteroid Dashboard',  desc: 'Realtime asteroid trajectory tracker. NASA API ingestion, threat ranking, orbital map.' },
  { num: '02', name: 'Number Classifier',   desc: 'Neural network built from scratch. Classifies handwritten digits without ML frameworks.' },
  { num: '03', name: 'Evolution Simulator', desc: 'Genetic algorithm simulation. Populations evolve via selection, crossover, and mutation.' },
  { num: '04', name: 'Job Hunt Tracker',    desc: 'Dashboard for tracking applications, interview stages, and follow-ups.' },
  { num: '05', name: 'Automotive AI Agent', desc: 'Automation workflow for automotive shops. Handles scheduling, intake, and follow-up autonomously.' },
]

const VALIDATORS = {
  name:     v => v.trim()                                        ? null : 'Name is required',
  email:    v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())   ? null : 'Enter a valid email address',
  interest: v => v                                               ? null : 'Select an area of interest',
  message:  v => v.trim().length >= 10                          ? null : 'Message must be at least 10 characters',
}

function validate(formData) {
  const errors = {}
  let isValid = true
  for (const [key, fn] of Object.entries(VALIDATORS)) {
    const msg = fn(formData[key])
    if (msg) { errors[key] = msg; isValid = false }
  }
  return { errors, isValid }
}

const Divider = () => (
  <div style={{ height: 1, background: 'rgba(237,232,227,0.07)', margin: '0' }} />
)

export default function RecruiterView() {
  const isMobile = useIsMobile()
  const [expanded,      setExpanded]      = useState(null)
  const [hoveredCard,   setHoveredCard]   = useState(null)
  const [hoveredNav,    setHoveredNav]    = useState(null)
  const [hoveredBtn,    setHoveredBtn]    = useState(null)
  const [hoveredSubmit, setHoveredSubmit] = useState(false)
  const [formData,      setFormData]      = useState({ name: '', email: '', interest: '', message: '' })
  const [submitted,     setSubmitted]     = useState(false)
  const [sectionOffset, setSectionOffset] = useState(0)
  const [errors,        setErrors]        = useState({})
  const [sending,       setSending]       = useState(false)
  const [submitError,   setSubmitError]   = useState('')
  const [honeypot,      setHoneypot]      = useState('')
  const [cooldownEnd,   setCooldownEnd]   = useState(0)
  const mountTime = useRef(null)

  useLayoutEffect(() => {
    mountTime.current = Date.now()
    function measure() {
      const header = document.querySelector('[data-main-header]')
      if (header) setSectionOffset(header.getBoundingClientRect().height)
    }
    measure()
  }, [])

  function scrollTo(id) {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  async function handleSubmit() {
    if (honeypot) { setSubmitted(true); setTimeout(() => setSubmitted(false), 4000); return }
    if (Date.now() - (mountTime.current ?? 0) < 3000) { setSubmitted(true); setTimeout(() => setSubmitted(false), 4000); return }
    if (Date.now() < cooldownEnd) return

    const { errors: errs, isValid } = validate(formData)
    if (!isValid) { setErrors(errs); return }

    setErrors({})
    setSending(true)
    setSubmitError('')

    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          from_name:  formData.name.trim(),
          from_email: formData.email.trim(),
          interest:   formData.interest,
          message:    formData.message.trim(),
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      )
      setSubmitted(true)
      setFormData({ name: '', email: '', interest: '', message: '' })
      setCooldownEnd(Date.now() + 60_000)
      setTimeout(() => setSubmitted(false), 5000)
    } catch {
      setSubmitError('Something went wrong. Try emailing directly.')
    } finally {
      setSending(false)
    }
  }

  const card = {
    background: 'rgba(237,232,227,0.03)',
    border: '1px solid rgba(237,232,227,0.07)',
    borderRadius: 16,
    padding: 32,
  }

  const sectionLabel = {
    fontFamily: "'Geist Mono', monospace",
    fontSize: 10,
    letterSpacing: '0.3em',
    color: 'rgba(255,255,255,0.75)',
    textTransform: 'uppercase',
    marginBottom: 24,
  }

  const displaySize = isMobile ? '18vw' : '13vw'

  return (
    <div
      className="no-scrollbar"
      style={{ position: 'absolute', inset: 0, overflowY: 'auto', background: '#0f0f0d' }}
    >

      {/* Header */}
      <div data-main-header style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(15,15,13,0.88)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(237,232,237,0.06)',
        padding: isMobile ? '0 24px' : '0 56px',
        height: 64,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <span className="mono" style={{ fontSize: 12, letterSpacing: '0.22em', color: '#ffffff' }}>
          AMERINDER.SINGH
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 0 : 32 }}>
          {!isMobile && NAV_LINKS.map(item => (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              onMouseEnter={() => setHoveredNav(item.id)}
              onMouseLeave={() => setHoveredNav(null)}
              style={{
                fontFamily: "'Geist Mono', monospace",
                fontSize: 11, letterSpacing: '0.16em',
                color: hoveredNav === item.id ? '#d4ff57' : 'rgba(255,255,255,0.82)',
                cursor: 'pointer', background: 'none', border: 'none', padding: 0,
                transition: 'color 200ms',
              }}
            >
              {item.label}
            </button>
          ))}
          <ResumeButton />
        </div>
      </div>

      {/* Hero */}
      <div style={{ padding: isMobile ? '72px 24px 64px' : '96px 56px 80px' }}>
        <div style={{ fontSize: displaySize, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 0.9, color: '#ffffff' }}>BUILDING</div>
        <div style={{ fontSize: displaySize, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 0.9, color: 'transparent', WebkitTextStroke: isMobile ? '1px rgba(255,255,255,0.28)' : '2px rgba(255,255,255,0.28)' }}>THINGS</div>
        <div style={{ fontSize: displaySize, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 0.9, color: '#d4ff57' }}>END TO END.</div>
        <div style={{ marginTop: 40, fontSize: 16, lineHeight: 1.7, color: 'rgba(255,255,255,0.85)', maxWidth: 480 }}>
          Full stack developer. Coding instructor.<br />Previously in government tech.
        </div>
      </div>

      <Divider />

      {/* About + Stack Bento */}
      <div id="about" style={{ padding: isMobile ? '64px 24px' : '64px 56px', scrollMarginTop: sectionOffset }}>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 16, marginBottom: 16 }}>
          <div style={card}>
            <div style={sectionLabel}>ABOUT</div>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.8, color: 'rgba(255,255,255,0.85)' }}>
              I build things end to end. Currently teaching coding and robotics to students aged 7–17 at Young Engineers Niagara — covering block coding, C, and Arduino. Before that, Ministry of Public Service & Business Delivery — running demos for client stakeholders each sprint, manual testing for 4 months, then moved into development building and fixing features on a government website using .NET, Angular, SQL Server, and Azure DevOps. Also emceed and organized 2 branch meetings with over 300 participants each. I care about systems that actually work, code that ships, and problems worth solving.
            </p>
          </div>
          <div style={{ ...card, background: 'rgba(212,255,87,0.04)', border: '1px solid rgba(212,255,87,0.12)' }}>
            <div style={{ ...sectionLabel, color: 'rgba(212,255,87,0.4)' }}>CURRENTLY</div>
            <div style={{ marginTop: 16 }}>
              <div className="serif" style={{ fontStyle: 'italic', fontSize: 34, color: '#ffffff', lineHeight: 1.1 }}>Coding &</div>
              <div className="serif" style={{ fontStyle: 'italic', fontSize: 34, color: '#ffffff', lineHeight: 1.1 }}>Robotics</div>
              <div className="serif" style={{ fontStyle: 'italic', fontSize: 34, color: '#d4ff57', lineHeight: 1.1 }}>Instructor</div>
            </div>
            <div className="mono" style={{ fontSize: 11, color: 'rgba(255,255,255,0.72)', letterSpacing: '0.16em', marginTop: 16 }}>
              Young Engineers Niagara
            </div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr', gap: 16 }}>
          <div id="stack" style={{ ...card, scrollMarginTop: sectionOffset }}>
            <div style={sectionLabel}>CORE STACK</div>
            {STACK.map((group, i) => (
              <div key={group.category}>
                <div className="mono" style={{ fontSize: 10, color: 'rgba(255,255,255,0.75)', letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: i === 0 ? 0 : 20, marginBottom: 10 }}>
                  {group.category}
                </div>
                <div>
                  {group.skills.map(skill => (
                    <span key={skill} className="mono" style={{ display: 'inline-block', margin: '0 6px 6px 0', padding: '4px 10px', border: '1px solid rgba(212,255,87,0.18)', borderRadius: 6, background: 'rgba(212,255,87,0.05)', fontSize: 11, color: 'rgba(212,255,87,0.75)', letterSpacing: '0.06em' }}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{ background: 'rgba(212,255,87,0.05)', border: '1px solid rgba(212,255,87,0.15)', borderRadius: 16, padding: 32, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 200 }}>
            <div>
              <div style={{ ...sectionLabel, color: 'rgba(212,255,87,0.4)', marginBottom: 0 }}>STATUS</div>
              <div className="serif" style={{ fontStyle: 'italic', fontSize: 26, color: '#ffffff', lineHeight: 1.3, marginTop: 16 }}>Open to new opportunities</div>
            </div>
            <div className="mono" style={{ fontSize: 11, color: 'rgba(212,255,87,0.5)', letterSpacing: '0.12em' }}>St. Catharines, ON</div>
          </div>
        </div>
      </div>

      <Divider />

      {/* Experience */}
      <div id="experience" style={{ padding: isMobile ? '64px 24px' : '64px 56px', scrollMarginTop: sectionOffset }}>
        <div style={sectionLabel}>PROFESSIONAL JOURNEY</div>
        {EXPERIENCE.map(entry => (
          <div key={entry.id} style={{ borderTop: '1px solid rgba(237,232,227,0.07)', padding: '32px 0' }}>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '180px 1fr', gap: 24, alignItems: 'start' }}>
              <div className="mono" style={{ fontSize: 12, color: 'rgba(255,255,255,0.72)', letterSpacing: '0.1em', paddingTop: isMobile ? 0 : 4 }}>
                {entry.period}
              </div>
              <div>
                <div style={{ fontSize: isMobile ? 22 : 28, fontWeight: 700, color: '#ffffff', letterSpacing: '-0.01em' }}>{entry.company}</div>
                <div className="mono" style={{ fontSize: 12, color: '#d4ff57', letterSpacing: '0.1em', marginTop: 6 }}>{entry.role}</div>
                <button
                  onClick={() => setExpanded(prev => prev === entry.id ? null : entry.id)}
                  onMouseEnter={() => setHoveredBtn(entry.id)}
                  onMouseLeave={() => setHoveredBtn(null)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: "'Geist Mono', monospace", fontSize: 10, letterSpacing: '0.18em', color: hoveredBtn === entry.id ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.75)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginTop: 16, transition: 'color 200ms' }}
                >
                  {expanded === entry.id ? 'COLLAPSE ↑' : 'DETAILS ↓'}
                </button>
                <div style={{ overflow: 'hidden', maxHeight: expanded === entry.id ? '300px' : '0', opacity: expanded === entry.id ? 1 : 0, transition: 'max-height 400ms ease, opacity 300ms ease' }}>
                  <div style={{ padding: '20px 0 0', fontSize: 14, lineHeight: 1.8, color: 'rgba(255,255,255,0.85)', maxWidth: 600 }}>{entry.detail}</div>
                </div>
              </div>
            </div>
          </div>
        ))}
        <div style={{ borderBottom: '1px solid rgba(237,232,227,0.07)' }} />
      </div>

      <Divider />

      {/* Selected Work */}
      <div id="work" style={{ padding: isMobile ? '64px 24px' : '64px 56px', scrollMarginTop: sectionOffset }}>
        <div style={sectionLabel}>SELECTED WORK</div>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: 16, marginTop: 32 }}>
          {PROJECTS.map(p => (
            <div
              key={p.num}
              onMouseEnter={() => setHoveredCard(p.num)}
              onMouseLeave={() => setHoveredCard(null)}
              style={{ ...card, minHeight: isMobile ? 180 : 220, cursor: 'pointer', transition: 'border-color 240ms, background 240ms', border: hoveredCard === p.num ? '1px solid rgba(212,255,87,0.25)' : '1px solid rgba(237,232,227,0.07)', background: hoveredCard === p.num ? 'rgba(212,255,87,0.03)' : 'rgba(237,232,227,0.03)' }}
            >
              <div className="mono" style={{ fontSize: 10, color: 'rgba(212,255,87,0.45)', letterSpacing: '0.2em' }}>{p.num}</div>
              <div className="serif" style={{ fontStyle: 'italic', fontSize: 22, color: '#ffffff', margin: '10px 0 12px', lineHeight: 1.2 }}>{p.name}</div>
              <div style={{ fontSize: 13, lineHeight: 1.65, color: 'rgba(255,255,255,0.82)' }}>{p.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <Divider />

      {/* Connect */}
      <div id="connect" style={{ padding: isMobile ? '64px 24px' : '64px 56px', scrollMarginTop: sectionOffset }}>
        <div style={sectionLabel}>CONNECT</div>
        <div style={{ fontSize: isMobile ? '10vw' : '6vw', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 0.95, color: '#ffffff', marginBottom: isMobile ? 48 : 64 }}>
          LET'S BUILD SOMETHING
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? 48 : 80, alignItems: 'start' }}>
          <div>
            <div style={{ fontSize: 18, lineHeight: 1.6, color: 'rgba(255,255,255,0.88)', marginBottom: 32 }}>Interested in full stack, cloud infra, or teaching tech?</div>
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.82)', lineHeight: 1.7 }}>Based in St. Catharines, Ontario.</div>
              <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.82)', lineHeight: 1.7 }}>Open to remote opportunities.</div>
            </div>
            <a href="mailto:amerindersingh1904@gmail.com" style={{ fontFamily: "'Geist Mono', monospace", fontSize: 13, color: '#d4ff57', textDecoration: 'none', borderBottom: '1px solid rgba(212,255,87,0.3)', paddingBottom: 2, display: 'inline-block' }}
              onMouseEnter={e => e.currentTarget.style.borderBottomColor = '#d4ff57'}
              onMouseLeave={e => e.currentTarget.style.borderBottomColor = 'rgba(212,255,87,0.3)'}
            >
              amerindersingh1904@gmail.com
            </a>
          </div>
          <div>
            <input
              placeholder="What's your name?"
              value={formData.name}
              onChange={e => { setFormData(p => ({ ...p, name: e.target.value })); if (errors.name) setErrors(p => ({ ...p, name: null })) }}
              style={{ width: '100%', boxSizing: 'border-box', background: 'none', border: 'none', borderBottom: `1px solid ${errors.name ? 'rgba(255,107,107,0.6)' : 'rgba(237,232,227,0.12)'}`, padding: '12px 0', fontFamily: "'Geist', sans-serif", fontSize: 14, color: '#ffffff', outline: 'none', marginBottom: errors.name ? 6 : 28 }}
              onFocus={e => e.target.style.borderBottomColor = errors.name ? 'rgba(255,107,107,0.8)' : 'rgba(212,255,87,0.5)'}
              onBlur={e => e.target.style.borderBottomColor = errors.name ? 'rgba(255,107,107,0.6)' : 'rgba(237,232,227,0.12)'}
            />
            {errors.name && <div style={{ fontSize: 11, color: '#ff6b6b', marginBottom: 16, fontFamily: "'Geist Mono', monospace", letterSpacing: '0.06em' }}>{errors.name}</div>}

            <input
              placeholder="Your email address"
              type="email"
              value={formData.email}
              onChange={e => { setFormData(p => ({ ...p, email: e.target.value })); if (errors.email) setErrors(p => ({ ...p, email: null })) }}
              style={{ width: '100%', boxSizing: 'border-box', background: 'none', border: 'none', borderBottom: `1px solid ${errors.email ? 'rgba(255,107,107,0.6)' : 'rgba(237,232,227,0.12)'}`, padding: '12px 0', fontFamily: "'Geist', sans-serif", fontSize: 14, color: '#ffffff', outline: 'none', marginBottom: errors.email ? 6 : 28 }}
              onFocus={e => e.target.style.borderBottomColor = errors.email ? 'rgba(255,107,107,0.8)' : 'rgba(212,255,87,0.5)'}
              onBlur={e => e.target.style.borderBottomColor = errors.email ? 'rgba(255,107,107,0.6)' : 'rgba(237,232,227,0.12)'}
            />
            {errors.email && <div style={{ fontSize: 11, color: '#ff6b6b', marginBottom: 16, fontFamily: "'Geist Mono', monospace", letterSpacing: '0.06em' }}>{errors.email}</div>}

            <div style={{ marginBottom: errors.interest ? 6 : 28 }}>
              <div className="mono" style={{ fontSize: 10, letterSpacing: '0.2em', color: errors.interest ? 'rgba(255,107,107,0.7)' : 'rgba(255,255,255,0.72)', marginBottom: 12 }}>I'M INTERESTED IN:</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {['Full Stack', 'Cloud & Infra', 'Teaching', 'Something else'].map(pill => {
                  const selected = formData.interest === pill
                  return (
                    <button key={pill}
                      onClick={() => { setFormData(p => ({ ...p, interest: pill })); setErrors(p => ({ ...p, interest: null })) }}
                      style={{ padding: '6px 16px', borderRadius: 999, border: selected ? '1px solid rgba(212,255,87,0.6)' : '1px solid rgba(237,232,227,0.22)', background: selected ? 'rgba(212,255,87,0.1)' : 'transparent', color: selected ? '#d4ff57' : 'rgba(255,255,255,0.85)', fontFamily: "'Geist Mono', monospace", fontSize: 11, letterSpacing: '0.1em', cursor: 'pointer', transition: 'all 200ms' }}
                    >
                      {pill}
                    </button>
                  )
                })}
              </div>
            </div>
            {errors.interest && <div style={{ fontSize: 11, color: '#ff6b6b', marginBottom: 16, fontFamily: "'Geist Mono', monospace", letterSpacing: '0.06em' }}>{errors.interest}</div>}

            <textarea
              placeholder="Tell me about what you're working on..."
              value={formData.message}
              onChange={e => { setFormData(p => ({ ...p, message: e.target.value })); if (errors.message) setErrors(p => ({ ...p, message: null })) }}
              rows={4}
              style={{ width: '100%', boxSizing: 'border-box', background: 'none', border: 'none', borderBottom: `1px solid ${errors.message ? 'rgba(255,107,107,0.6)' : 'rgba(237,232,227,0.12)'}`, padding: '12px 0', fontFamily: "'Geist', sans-serif", fontSize: 14, color: '#ffffff', outline: 'none', marginBottom: errors.message ? 6 : 36, resize: 'none' }}
              onFocus={e => e.target.style.borderBottomColor = errors.message ? 'rgba(255,107,107,0.8)' : 'rgba(212,255,87,0.5)'}
              onBlur={e => e.target.style.borderBottomColor = errors.message ? 'rgba(255,107,107,0.6)' : 'rgba(237,232,227,0.12)'}
            />
            {errors.message && <div style={{ fontSize: 11, color: '#ff6b6b', marginBottom: 24, fontFamily: "'Geist Mono', monospace", letterSpacing: '0.06em' }}>{errors.message}</div>}

            {/* Honeypot — invisible to humans, bots fill it */}
            <input value={honeypot} onChange={e => setHoneypot(e.target.value)} tabIndex={-1} aria-hidden="true" autoComplete="off" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />

            <button
              onClick={handleSubmit}
              disabled={sending || submitted}
              onMouseEnter={() => setHoveredSubmit(true)}
              onMouseLeave={() => setHoveredSubmit(false)}
              style={{ width: '100%', padding: '16px 0', background: hoveredSubmit && !sending && !submitted ? '#d4ff57' : '#ede8e3', color: '#0c0a10', borderRadius: 999, border: 'none', cursor: sending || submitted ? 'default' : 'pointer', fontFamily: "'Geist Mono', monospace", fontSize: 13, fontWeight: 600, letterSpacing: '0.2em', opacity: sending || submitted ? 0.7 : 1, transform: hoveredSubmit && !sending && !submitted ? 'scale(1.01)' : 'scale(1)', transition: 'background 240ms, transform 200ms, opacity 200ms' }}
            >
              {sending ? 'SENDING...' : submitted ? 'MESSAGE SENT ✓' : 'SEND MESSAGE'}
            </button>
            {submitError && (
              <div style={{ marginTop: 12, fontSize: 12, color: '#ff6b6b', fontFamily: "'Geist Mono', monospace", textAlign: 'center', letterSpacing: '0.06em' }}>
                {submitError}
              </div>
            )}
          </div>
        </div>
      </div>

      <Divider />

      {/* Footer */}
      <div style={{ padding: isMobile ? '32px 24px' : '32px 56px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="mono" style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', letterSpacing: '0.18em' }}>AMERINDER.SINGH</span>
        <span className="mono" style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', letterSpacing: '0.18em' }}>{new Date().getFullYear()}</span>
      </div>

    </div>
  )
}
