import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import emailjs from '@emailjs/browser'
import { useIsMobile } from '../hooks/useIsMobile'
import ResumeButton from '../components/ResumeButton'
import './DevView.css'

const NAV_LINKS = [
  { label: '~/about',    id: 'dv-about'    },
  { label: '~/stack',    id: 'dv-stack'    },
  { label: '~/projects', id: 'dv-projects' },
  { label: '~/log',      id: 'dv-log'      },
  { label: '~/contact',  id: 'dv-contact'  },
]

const CONTACT_LINKS = [
  { lbl: 'EMAIL · BEST',      val: 'amerindersingh1904@gmail.com',          href: 'mailto:amerindersingh1904@gmail.com'                       },
  { lbl: 'GITHUB · CODE',     val: 'github.com/AMERINDERS',                 href: 'https://github.com/AMERINDERS'                             },
  { lbl: 'LINKEDIN',          val: '/in/amerinder-singh-077877295',          href: 'https://www.linkedin.com/in/amerinder-singh-077877295/'    },
  { lbl: 'CALENDAR · 30 MIN', val: 'cal.com/amerinder',                     href: '#'                                                         },
]

const VALIDATORS = {
  name:     v => v.trim()                                      ? null : 'Name is required',
  email:    v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? null : 'Enter a valid email address',
  interest: v => v                                             ? null : 'Select an area of interest',
  message:  v => v.trim().length >= 10                        ? null : 'Message must be at least 10 characters',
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

export default function DevView() {
  const isMobile   = useIsMobile()
  const graphRef   = useRef(null)
  const htopRef    = useRef(null)
  const htopBtnRef = useRef(null)

  const mountTime = useRef(null)

  const [hoveredNav,    setHoveredNav]    = useState(null)
  const [sectionOffset, setSectionOffset] = useState(0)
  const [formData,      setFormData]      = useState({ name: '', email: '', interest: '', message: '' })
  const [errors,        setErrors]        = useState({})
  const [sending,       setSending]       = useState(false)
  const [submitted,     setSubmitted]     = useState(false)
  const [submitError,   setSubmitError]   = useState('')
  const [honeypot,      setHoneypot]      = useState('')
  const [cooldownEnd,   setCooldownEnd]   = useState(0)

  useLayoutEffect(() => {
    mountTime.current = Date.now()
    function measure() {
      const header = document.querySelector('[data-main-header]')
      if (header) setSectionOffset(header.getBoundingClientRect().height)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  useEffect(() => {
    // Contribution graph
    const g = graphRef.current
    if (g) {
      g.innerHTML = ''
      const cells = 26 * 7
      for (let i = 0; i < cells; i++) {
        const intensity = Math.random()
        const i2 = i % 13 < 2 ? intensity * 0.2 : intensity
        const a = i < cells * 0.15 ? 0.06 : 0.06 + i2 * 0.55
        const el = document.createElement('i')
        el.style.cssText = `aspect-ratio:1; background:rgba(248,200,120,${a.toFixed(3)}); border-radius:2px;`
        g.appendChild(el)
      }
    }

    // Htop toggle — starts collapsed
    const shell = htopRef.current
    const btn   = htopBtnRef.current
    if (shell && btn) {
      shell.classList.add('collapsed')
      const toggle = () => shell.classList.toggle('collapsed')
      btn.addEventListener('click', toggle)
      return () => btn.removeEventListener('click', toggle)
    }
  }, [])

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

  function scrollTo(id) {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="dv-wrap">

      {/* ── Top bar ── */}
      <header className="dv-topbar" data-main-header>
        <div className="brand mono">
          AMERINDER.DEV<span className="cur"></span>
        </div>

        {!isMobile && (
          <nav>
            {NAV_LINKS.map(item => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                onMouseEnter={() => setHoveredNav(item.id)}
                onMouseLeave={() => setHoveredNav(null)}
                style={{
                  fontFamily: "'Geist Mono', monospace",
                  fontSize: 11, letterSpacing: '0.16em',
                  color: hoveredNav === item.id ? 'var(--amber)' : 'var(--ink-3)',
                  cursor: 'pointer', background: 'none', border: 'none', padding: 0,
                  transition: 'color 200ms',
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="open">
            <span className="d"></span>OPEN TO ROLES
          </span>
          <ResumeButton />
        </div>
      </header>

      <div className="dv-page">

        {/* ── Hero ── */}
        <section className="dv-hero" id="dv-about" style={{ scrollMarginTop: sectionOffset }}>
          <div className="crumb mono">$ cat ~/about.md</div>
          <h1 className="serif">
            amerinder —<br />
            builds <em>things</em> end&nbsp;to&nbsp;end.
          </h1>
          <p className="lede">
            Software developer and coding instructor. Currently teaching the next generation
            of engineers at Young Engineers Niagara — running coding and robotics programs
            that turn curiosity into real technical skill. Previously in government tech,
            working across data systems and delivery pipelines.
          </p>
          <div className="badges">
            <span className="dv-badge solid"><b>●</b> open to opportunities</span>
            <span className="dv-badge"><b>loc</b> St. Catharines, ON · remote</span>
            <span className="dv-badge"><b>now</b> Young Engineers Niagara</span>
            <span className="dv-badge"><b>stack</b> .NET · Angular · SQL Server</span>
          </div>
        </section>

        {/* ── README ── */}
        <div className="dv-sec-head">
          <div className="path mono">
            <span className="dim">~/</span>README<span className="amber">.md</span>
          </div>
          <div className="meta">UPDATED RECENTLY</div>
        </div>

        <section className="dv-readme">
          <div className="body">
            <p>
              I build things end to end. Not just the frontend, not just the API —
              the whole path from blank repo to something a real user touches.
              I'm happiest when the problem is still undefined and the solution
              space is wide open.
            </p>
            <p>
              Currently teaching coding and robotics to students aged 7–17 at
              <b> Young Engineers Niagara</b>. Before that, <b>Ministry of Public
              Service and Business Delivery</b> — running demos for client
              stakeholders, showcasing team features each sprint, taking feedback
              and giving detailed pointers to the team. Spent 4 months as a manual
              tester (Jan 2025 – Apr 2025), then moved into development: building
              and fixing features on a government website using <b>.NET</b>,{' '}
              <b>Angular</b>, <b>SQL Server</b>, and <b>Azure DevOps</b>. Also
              responsible for emceeing and organizing 2 branch meetings with over
              300 participants each. I care about code that <em>ships</em>, systems
              that actually work, and problems worth solving.
            </p>

            <h3>WHAT I DO WELL</h3>
            <ul>
              <li><b>full stack</b> .NET, Angular, React end to end</li>
              <li><b>data systems</b> SQL Server, Azure DevOps, Docker, AWS</li>
              <li><b>cloud infra</b> Azure DevOps pipelines, AWS, containerisation</li>
              <li><b>teaching</b> breaking down complex systems for any audience</li>
              <li><b>building 0→1</b> from idea to working product</li>
            </ul>

            <h3>WHAT I DON'T</h3>
            <ul>
              <li><b>pure research</b> I need a user at the other end</li>
              <li><b>enterprise bloat</b> I prefer small teams moving fast</li>
            </ul>
          </div>

          <aside>
            <div className="ahead mono">SIGNAL</div>
            <div className="stat"><span className="k">years coding</span><span className="v amber">5+</span></div>
            <div className="stat"><span className="k">projects shipped</span><span className="v">12+</span></div>
            <div className="stat"><span className="k">students taught</span><span className="v">200+</span></div>
            <div className="stat"><span className="k">prod outages caused</span><span className="v">0</span></div>
            <div className="stat"><span className="k">location</span><span className="v">St. Catharines, ON</span></div>
            <div className="graph" ref={graphRef}></div>
            <div className="glabel"><span>1y AGO</span><span>TODAY</span></div>
          </aside>
        </section>

        {/* ── Stack ── */}
        <div className="dv-sec-head" id="dv-stack" style={{ scrollMarginTop: sectionOffset }}>
          <div className="path mono">
            <span className="dim">~/</span>stack<span className="amber">/</span>
          </div>
          <div className="meta">CORE · DAILY DRIVERS · 4 GROUPS</div>
        </div>

        {[
          {
            label: 'CLOUD & INFRA',
            subtitle: 'where it runs',
            tiles: [
              { g: 'g-f', ab: 'AW', name: 'AWS',         sub: 'EC2, S3, Lambda' },
              { g: 'g-b', ab: 'Az', name: 'Azure DevOps', sub: 'pipelines' },
              { g: 'g-e', ab: 'Dk', name: 'Docker',       sub: 'obviously' },
            ],
          },
          {
            label: 'DATABASES',
            subtitle: 'where the data lives',
            tiles: [
              { g: 'g-d', ab: 'SS', name: 'SQL Server',    sub: 'SSMS' },
            ],
          },
          {
            label: 'BACKEND',
            subtitle: 'the business end',
            tiles: [
              { g: 'g-c', ab: 'Nd', name: 'Node.js',      sub: 'Express, APIs' },
              { g: 'g-a', ab: 'Jv', name: 'Java',          sub: 'Spring' },
              { g: 'g-g', ab: 'Nt', name: '.NET',          sub: 'C#' },
              { g: 'g-d', ab: 'C',  name: 'C',             sub: 'Arduino' },
            ],
          },
          {
            label: 'FRONTEND',
            subtitle: 'where users live',
            tiles: [
              { g: 'g-h', ab: 'Re', name: 'React',         sub: 'hooks, vite' },
              { g: 'g-f', ab: 'Ng', name: 'Angular',        sub: 'TypeScript' },
            ],
          },
        ].map(group => (
          <div className="dv-stack-grp" key={group.label}>
            <div className="ghead mono">
              {group.label}
              <small className="serif">{group.subtitle}</small>
            </div>
            <div className="dv-stack-grid">
              {group.tiles.map(t => (
                <div className="dv-tile" key={t.name}>
                  <div className={`glyph ${t.g}`}>{t.ab}</div>
                  <div className="name mono">
                    {t.name}
                    <small>{t.sub}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* ── Projects ── */}
        <div className="dv-sec-head" id="dv-projects" style={{ scrollMarginTop: sectionOffset }}>
          <div className="path mono">
            <span className="dim">$</span> ls{' '}
            <span className="amber">~/projects/</span> --pinned
          </div>
          <div className="meta">5 SELECTED · ALL MINE</div>
        </div>

        <div className="dv-repo-grid">

          {/* Featured */}
          <article className="dv-repo featured">
            <span className="pin">★ PINNED</span>
            <div className="ftshot">
              <svg preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="st-feat" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <rect width="14" height="14" fill="#0a080d" />
                    <line x1="0" y1="0" x2="0" y2="14" stroke="#15131a" strokeWidth="10" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#st-feat)" />
              </svg>
              <div className="ph">
                <div className="big">ast</div>
                <div>[ LIVE ORBITAL MAP ]</div>
              </div>
            </div>
            <div className="ftbody">
              <div className="rtop">
                <span className="ico">&lt;&gt;</span>
                <span className="nm"><span className="owner">amerinder</span><span className="slash">/</span>asteroid-dashboard</span>
                <span className="author"><span className="d"></span>AUTHOR</span>
              </div>
              <div className="tagline">realtime asteroid tracker, ranked by threat.</div>
              <div className="desc">
                Data ingested from the <code>NASA NeoWs API</code>, ranked by threat level,
                visualised on a <code>Google Earth</code>-style orbital map. Trajectories
                update in realtime as new close-approach data comes in.
              </div>
              <div className="meta-row">
                <span className="lang"><span className="ld" style={{background:'#3178c6'}}></span>TypeScript</span>
                <span className="star">–</span>
                <span className="when">active</span>
                <span className="spacer"></span>
              </div>
              <div className="links">
                <a className="lk primary" href="#">▶ live demo <span className="arr">→</span></a>
                <a className="lk" href="#">{'{ }'} source <span className="arr">→</span></a>
              </div>
            </div>
          </article>

          {/* Card 2 */}
          <article className="dv-repo">
            <div className="rtop">
              <span className="ico">&lt;&gt;</span>
              <span className="nm"><span className="owner">amerinder</span><span className="slash">/</span>number-classifier</span>
              <span className="author"><span className="d"></span>AUTHOR</span>
            </div>
            <div className="tagline">neural net from scratch. no frameworks.</div>
            <div className="desc">
              Classifies handwritten digits using a neural network built without
              <code>ML libraries</code>. Forward pass, backprop, weight updates —
              all written by hand to understand what the frameworks hide.
            </div>
            <div className="meta-row">
              <span className="lang"><span className="ld" style={{background:'#3572A5'}}></span>Python</span>
              <span className="star">–</span>
              <span className="when">complete</span>
            </div>
            <div className="links">
              <a className="lk" href="#">{'{ }'} source <span className="arr">→</span></a>
            </div>
          </article>

          {/* Card 3 */}
          <article className="dv-repo">
            <div className="rtop">
              <span className="ico">&lt;&gt;</span>
              <span className="nm"><span className="owner">amerinder</span><span className="slash">/</span>evolution-sim</span>
              <span className="author"><span className="d"></span>AUTHOR</span>
            </div>
            <div className="tagline">populations that evolve. genetic algorithms.</div>
            <div className="desc">
              Genetic algorithm simulation. Populations evolve across generations
              using <code>selection</code>, <code>crossover</code>, and <code>mutation</code>.
              Watch fitness scores climb in realtime.
            </div>
            <div className="meta-row">
              <span className="lang"><span className="ld" style={{background:'#3572A5'}}></span>Python</span>
              <span className="star">–</span>
              <span className="when">complete</span>
            </div>
            <div className="links">
              <a className="lk" href="#">{'{ }'} source <span className="arr">→</span></a>
            </div>
          </article>

          {/* Card 4 */}
          <article className="dv-repo">
            <div className="rtop">
              <span className="ico">&lt;&gt;</span>
              <span className="nm"><span className="owner">amerinder</span><span className="slash">/</span>job-hunt-tracker</span>
              <span className="author"><span className="d"></span>AUTHOR</span>
            </div>
            <div className="tagline">track applications. survive the hunt.</div>
            <div className="desc">
              Personal dashboard for tracking job applications, interview stages,
              and follow-ups. Built during a job search —
              <code>dogfooded</code> immediately.
            </div>
            <div className="meta-row">
              <span className="lang"><span className="ld" style={{background:'#f1e05a'}}></span>JavaScript</span>
              <span className="star">–</span>
              <span className="when">active</span>
            </div>
            <div className="links">
              <a className="lk primary" href="#">▶ live <span className="arr">→</span></a>
              <a className="lk" href="#">{'{ }'} source <span className="arr">→</span></a>
            </div>
          </article>

          {/* Card 5 */}
          <article className="dv-repo">
            <div className="rtop">
              <span className="ico">&lt;&gt;</span>
              <span className="nm"><span className="owner">amerinder</span><span className="slash">/</span>auto-shop-agent</span>
              <span className="author"><span className="d"></span>AUTHOR</span>
            </div>
            <div className="tagline">AI agent workflow for automotive shops.</div>
            <div className="desc">
              Automation workflow agent for automotive shops. Handles
              <code>scheduling</code>, intake, and service follow-up without
              human input. Built on top of an <code>LLM</code> orchestration layer.
            </div>
            <div className="meta-row">
              <span className="lang"><span className="ld" style={{background:'#3178c6'}}></span>TypeScript</span>
              <span className="star">–</span>
              <span className="when">active</span>
            </div>
            <div className="links">
              <a className="lk" href="#">{'{ }'} source <span className="arr">→</span></a>
            </div>
          </article>

        </div>

        {/* ── Git Log ── */}
        <div className="dv-sec-head" id="dv-log" style={{ scrollMarginTop: sectionOffset }}>
          <div className="path mono">
            <span className="dim">$</span> git log{' '}
            <span className="amber">--graph --since="career"</span>
          </div>
          <div className="meta">2 ROLES · MOST RECENT FIRST</div>
        </div>

        <div className="dv-log">
          <article className="dv-commit">
            <div className="top">
              <span className="hash">a3f1b9c</span>
              <span className="when">Apr 2026 · current</span>
              <span className="files">curriculum, sessions, outcomes</span>
            </div>
            <div className="msg">
              <b>HEAD</b> Coding &amp; Robotics Instructor ·{' '}
              <span style={{fontStyle:'italic'}}>Young Engineers Niagara</span>
            </div>
            <div className="body">
              Designing and delivering coding and robotics curriculum for students
              aged 7–17. Built project-based learning programs covering{' '}
              <code>block coding</code>, <code>C</code>, and <code>Arduino</code>{' '}
              with hardware integration and robotics kits. Managing classroom sessions
              and iterating on curriculum based on student outcomes.
            </div>
            <div className="tags">
              <span className="ctag">curriculum design</span>
              <span className="ctag">robotics</span>
              <span className="ctag">C</span>
              <span className="ctag">Arduino</span>
              <span className="ctag">teaching</span>
            </div>
          </article>

          <article className="dv-commit muted">
            <div className="top">
              <span className="hash">7d22a04</span>
              <span className="when">Jan 2025 — May 2026 · manual testing, then dev</span>
              <span className="files">.NET, Angular, SQL Server, Azure DevOps</span>
            </div>
            <div className="msg">
              Junior Technical Analyst ·{' '}
              <span style={{fontStyle:'italic'}}>Ministry of Public Service &amp; Business Delivery</span>
            </div>
            <div className="body">
              Ran demos for client stakeholders, showcasing team features each
              sprint and taking feedback. Gave detailed pointers to the team on
              findings and improvements. Spent 4 months as a manual tester before
              moving into development — building and fixing features on a government
              website using <code>.NET</code>, <code>Angular</code>,{' '}
              <code>SQL Server</code>, and <code>Azure DevOps</code>. Also emceed
              and organized 2 branch meetings with over 300 participants each.
            </div>
            <div className="tags">
              <span className="ctag">.NET</span>
              <span className="ctag">Angular</span>
              <span className="ctag">SQL Server</span>
              <span className="ctag">Azure DevOps</span>
              <span className="ctag">QA testing</span>
            </div>
          </article>
        </div>

        {/* ── Contact ── */}
        <div className="dv-sec-head" id="dv-contact" style={{ scrollMarginTop: sectionOffset }}>
          <div className="path mono">
            <span className="dim">$</span> ./contact
            <span className="amber">.sh</span>
          </div>
          <div className="meta">FASTEST PATH FIRST</div>
        </div>

        <section className="dv-contact">
          <div className="left">
            <div><span className="c">~ </span><span className="p">amerinder@dev</span>:<span className="p">~</span>$ <span className="cmd">whoami</span></div>
            <div className="out">amerinder, open to new opportunities</div>
            <div style={{height:8}}></div>
            <div><span className="c">~ </span><span className="p">amerinder@dev</span>:<span className="p">~</span>$ <span className="cmd">cat preference.txt</span></div>
            <div className="out">.NET · Angular · SQL Server · Azure DevOps</div>
            <div className="out">small teams · real products · St. Catharines or remote</div>
            <div style={{height:8}}></div>
            <div><span className="c">~ </span><span className="p">amerinder@dev</span>:<span className="p">~</span>$ <span className="cmd">echo $REPLY_TIME</span></div>
            <div className="out">&lt; 48 hours, weekdays</div>
            <div style={{height:16}}></div>
            {CONTACT_LINKS.map(link => (
              <a className="dv-ctc" key={link.lbl} href={link.href}>
                <div style={{display:'flex',alignItems:'center',gap:14}}>
                  <div>
                    <div className="lbl">{link.lbl}</div>
                    <div className="val">{link.val}</div>
                  </div>
                </div>
                <div className="arrow">→</div>
              </a>
            ))}
          </div>

          <div className="right">
            <input
              placeholder="What's your name?"
              value={formData.name}
              onChange={e => { setFormData(p => ({ ...p, name: e.target.value })); if (errors.name) setErrors(p => ({ ...p, name: null })) }}
              style={{ width: '100%', boxSizing: 'border-box', background: 'none', border: 'none', borderBottom: `1px solid ${errors.name ? 'rgba(240,98,146,0.6)' : 'rgba(248,200,120,0.2)'}`, padding: '10px 0', fontFamily: "'Geist Mono', monospace", fontSize: 12, color: 'var(--ink)', outline: 'none', marginBottom: errors.name ? 6 : 22 }}
              onFocus={e => { e.target.style.borderBottomColor = errors.name ? 'rgba(240,98,146,0.8)' : 'var(--amber-line)' }}
              onBlur={e =>  { e.target.style.borderBottomColor = errors.name ? 'rgba(240,98,146,0.6)' : 'rgba(248,200,120,0.2)' }}
            />
            {errors.name && <div style={{ fontSize: 10, color: 'var(--rose)', marginBottom: 14, fontFamily: "'Geist Mono', monospace", letterSpacing: '0.06em' }}>{errors.name}</div>}

            <input
              placeholder="Your email address"
              type="email"
              value={formData.email}
              onChange={e => { setFormData(p => ({ ...p, email: e.target.value })); if (errors.email) setErrors(p => ({ ...p, email: null })) }}
              style={{ width: '100%', boxSizing: 'border-box', background: 'none', border: 'none', borderBottom: `1px solid ${errors.email ? 'rgba(240,98,146,0.6)' : 'rgba(248,200,120,0.2)'}`, padding: '10px 0', fontFamily: "'Geist Mono', monospace", fontSize: 12, color: 'var(--ink)', outline: 'none', marginBottom: errors.email ? 6 : 22 }}
              onFocus={e => { e.target.style.borderBottomColor = errors.email ? 'rgba(240,98,146,0.8)' : 'var(--amber-line)' }}
              onBlur={e =>  { e.target.style.borderBottomColor = errors.email ? 'rgba(240,98,146,0.6)' : 'rgba(248,200,120,0.2)' }}
            />
            {errors.email && <div style={{ fontSize: 10, color: 'var(--rose)', marginBottom: 14, fontFamily: "'Geist Mono', monospace", letterSpacing: '0.06em' }}>{errors.email}</div>}

            <div style={{ marginBottom: errors.interest ? 6 : 22 }}>
              <div style={{ fontFamily: "'Geist Mono', monospace", fontSize: 9.5, letterSpacing: '0.2em', color: errors.interest ? 'rgba(240,98,146,0.7)' : 'var(--ink-3)', marginBottom: 10 }}>I'M INTERESTED IN:</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {['Full Stack', 'Cloud & Infra', 'Teaching', 'Something else'].map(pill => {
                  const sel = formData.interest === pill
                  return (
                    <button key={pill}
                      onClick={() => { setFormData(p => ({ ...p, interest: pill })); setErrors(p => ({ ...p, interest: null })) }}
                      style={{ padding: '5px 14px', borderRadius: 999, border: sel ? '1px solid var(--amber-line)' : '1px solid var(--line-2)', background: sel ? 'var(--amber-soft)' : 'transparent', color: sel ? 'var(--amber)' : 'var(--ink-3)', fontFamily: "'Geist Mono', monospace", fontSize: 10, letterSpacing: '0.1em', cursor: 'pointer', transition: 'all 200ms' }}
                    >{pill}</button>
                  )
                })}
              </div>
            </div>
            {errors.interest && <div style={{ fontSize: 10, color: 'var(--rose)', marginBottom: 14, fontFamily: "'Geist Mono', monospace", letterSpacing: '0.06em' }}>{errors.interest}</div>}

            <textarea
              placeholder="Tell me about what you're working on..."
              value={formData.message}
              onChange={e => { setFormData(p => ({ ...p, message: e.target.value })); if (errors.message) setErrors(p => ({ ...p, message: null })) }}
              rows={4}
              style={{ width: '100%', boxSizing: 'border-box', background: 'none', border: 'none', borderBottom: `1px solid ${errors.message ? 'rgba(240,98,146,0.6)' : 'rgba(248,200,120,0.2)'}`, padding: '10px 0', fontFamily: "'Geist Mono', monospace", fontSize: 12, color: 'var(--ink)', outline: 'none', marginBottom: errors.message ? 6 : 28, resize: 'none' }}
              onFocus={e => { e.target.style.borderBottomColor = errors.message ? 'rgba(240,98,146,0.8)' : 'var(--amber-line)' }}
              onBlur={e =>  { e.target.style.borderBottomColor = errors.message ? 'rgba(240,98,146,0.6)' : 'rgba(248,200,120,0.2)' }}
            />
            {errors.message && <div style={{ fontSize: 10, color: 'var(--rose)', marginBottom: 20, fontFamily: "'Geist Mono', monospace", letterSpacing: '0.06em' }}>{errors.message}</div>}

            {/* Honeypot — invisible to humans, bots fill it */}
            <input value={honeypot} onChange={e => setHoneypot(e.target.value)} tabIndex={-1} aria-hidden="true" autoComplete="off" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />

            <button
              onClick={handleSubmit}
              disabled={sending || submitted}
              style={{ width: '100%', padding: '12px 0', background: 'var(--amber)', color: '#0c0a10', borderRadius: 999, border: 'none', cursor: sending || submitted ? 'default' : 'pointer', fontFamily: "'Geist Mono', monospace", fontSize: 11, fontWeight: 600, letterSpacing: '0.2em', opacity: sending || submitted ? 0.7 : 1, transition: 'opacity 200ms' }}
            >
              {sending ? 'SENDING...' : submitted ? 'MESSAGE SENT ✓' : '$ ./send_message.sh'}
            </button>
            {submitError && (
              <div style={{ marginTop: 10, fontSize: 11, color: 'var(--rose)', fontFamily: "'Geist Mono', monospace", textAlign: 'center', letterSpacing: '0.06em' }}>{submitError}</div>
            )}
          </div>
        </section>

      </div>{/* end .dv-page */}

      {/* ── Htop footer ── */}
      <div className="dv-htop-shell" ref={htopRef}>
        <button className="dv-htop-tab" ref={htopBtnRef} type="button">
          <span className="d"></span>
          <span>$ htop — what i'm running</span>
          <span className="chev">▾</span>
        </button>
        <div className="dv-htop-strip">
          <span className="s"><span className="lbl">uptime</span> <span className="v">2y 0d</span></span>
          <span className="s"><span className="lbl">load</span> <span className="v amber">0.88</span></span>
          <span className="s"><span className="lbl">focus</span> <span className="v green">young.engineers</span></span>
          <span className="s"><span className="lbl">last commit</span> <span className="v">today</span></span>
          <span className="spacer"></span>
          <span className="hint">CLICK TO EXPAND</span>
        </div>
        <div className="dv-htop">
          <div className="col">
            <h4>PROCESSES · THIS MONTH</h4>
            <div className="hrow"><span className="pid">001</span><span className="nm">robotics.curriculum <small>· primary</small></span><span className="bar"><i style={{width:'68%'}}></i></span><span className="pct">68%</span></div>
            <div className="hrow"><span className="pid">002</span><span className="nm">asteroid-dashboard (dev)</span><span className="bar"><i style={{width:'20%'}}></i></span><span className="pct">20%</span></div>
            <div className="hrow"><span className="pid">003</span><span className="nm">job-hunt-tracker</span><span className="bar"><i style={{width:'8%'}}></i></span><span className="pct">8%</span></div>
            <div className="hrow"><span className="pid">004</span><span className="nm">portfolio.ship</span><span className="bar"><i style={{width:'4%'}}></i></span><span className="pct">4%</span></div>
          </div>
          <div className="col">
            <h4>SYSTEM · LIVE</h4>
            <div className="hrow"><span className="pid">cpu</span><span className="nm">availability <small>· new roles</small></span><span className="bar green"><i style={{width:'90%'}}></i></span><span className="pct green">90%</span></div>
            <div className="hrow"><span className="pid">mem</span><span className="nm">curiosity buffer</span><span className="bar"><i style={{width:'95%'}}></i></span><span className="pct">95%</span></div>
            <div className="hrow"><span className="pid">net</span><span className="nm">reply latency <small>· 48h SLA</small></span><span className="bar green"><i style={{width:'98%'}}></i></span><span className="pct green">98%</span></div>
            <div className="hrow"><span className="pid">disk</span><span className="nm">coffee.intake <small>· over budget</small></span><span className="bar rose"><i style={{width:'110%'}}></i></span><span className="pct rose">110%</span></div>
          </div>
        </div>
      </div>

    </div>
  )
}
