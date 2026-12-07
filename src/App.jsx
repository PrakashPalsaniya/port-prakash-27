import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { profile, projects, skillGroups, timeline, languages, stats } from './data'
import { MotionProvider, MotionToggle, Reveal, useMotion, usePointerLight } from './motion'

function Icon({ name = 'arrow', size = 20, ...props }) {
  const paths = {
    arrow: <><path d="M5 19 19 5M5 5h14v14" /></>,
    right: <><path d="M4 12h16m-6-6 6 6-6 6" /></>,
    down: <><path d="M12 4v16m-6-6 6 6 6-6" /></>,
    code: <><path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18" /></>,
    cpu: <><rect x="7" y="7" width="10" height="10" rx="2" /><rect x="10" y="10" width="4" height="4" rx=".5" /><path d="M9 3v4m6-4v4M9 17v4m6-4v4M3 9h4m-4 6h4m10-6h4m-4 6h4" /></>,
    database: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0" /></>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" /></>,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M15 8V4H4v11h4" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2" /></>,
    bolt: <path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z" />,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name] || paths.arrow}</svg>
}

function ExternalLink({ href, children, className = '', ...props }) {
  return <a href={href} target="_blank" rel="noreferrer" className={className} {...props}>{children}</a>
}

function ArcReactor({ layer }) {
  const glowId = `reactor-glow-${useId().replace(/:/g, '')}`
  return <g className="arc-reactor">
    {layer !== 'body' && <defs>
      <radialGradient id={glowId}>
        <stop offset="0" stopColor="#efffff" stopOpacity=".9" />
        <stop offset=".3" stopColor="#81f4ff" stopOpacity=".5" />
        <stop offset=".65" stopColor="#23d8f5" stopOpacity=".2" />
        <stop offset="1" stopColor="#23d8f5" stopOpacity="0" />
      </radialGradient>
    </defs>}
    {layer === 'field' && <g transform="translate(240 233)">
      <circle className="reactor-halo" r="143" fill={`url(#${glowId})`} />
      <circle className="reactor-ripple" r="99" />
      <circle className="reactor-ripple reactor-ripple-delayed" r="99" />
      <circle className="reactor-burst" r="65" />
      <circle className="reactor-burst reactor-burst-echo" r="65" />
      <g className="reactor-ring reactor-ring-outer">
        <circle r="123" pathLength="360" strokeDasharray="64 24 8 24" />
      </g>
      <g className="reactor-ring reactor-ring-inner">
        <circle r="112" pathLength="360" strokeDasharray="34 56 34 56" />
      </g>
      <g className="reactor-orbit">
        <circle className="reactor-orbit-trail" r="153" pathLength="360" strokeDasharray="18 162" />
        <circle className="satellite" cx="-153" r="3" />
        <circle className="satellite" cx="153" r="3" />
      </g>
      <circle className="reactor-housing" cy="4" r="84" />
    </g>}
    {layer === 'body' && <image className="reactor-image" href="/images/arc-reactor-cyan.webp" x="137" y="130" width="206" height="206" />}
    {layer === 'core' && <g transform="translate(240 233)">
      <circle className="reactor-core-glow" r="33" fill={`url(#${glowId})`} />
      <g className="reactor-turbine">
        <circle r="37" pathLength="360" strokeDasharray="2 13" />
      </g>
    </g>}
  </g>
}

function SystemVisual() {
  const { enabled } = useMotion()
  const [boosted, setBoosted] = useState(false)
  const boostTimer = useRef(null)
  const visualRef = useRef(null)
  useEffect(() => {
    if (!enabled) setBoosted(false)
    return () => clearTimeout(boostTimer.current)
  }, [enabled])
  const energize = () => {
    if (!enabled || boosted) return
    setBoosted(true)
    boostTimer.current = setTimeout(() => setBoosted(false), 1900)
  }
  useEffect(() => {
    const visual = visualRef.current
    const canTrackPointer = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let inView = !('IntersectionObserver' in window)
    let frame = null
    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }
    const writePosition = () => {
      visual.style.setProperty('--pointer-x', current.x.toFixed(4))
      visual.style.setProperty('--pointer-y', current.y.toFixed(4))
    }
    const animatePointer = () => {
      current.x += (target.x - current.x) * .12
      current.y += (target.y - current.y) * .12
      const settled = Math.abs(target.x - current.x) < .001 && Math.abs(target.y - current.y) < .001
      if (settled) { current.x = target.x; current.y = target.y }
      writePosition()
      frame = settled ? null : requestAnimationFrame(animatePointer)
    }
    const schedulePointer = () => { if (frame === null) frame = requestAnimationFrame(animatePointer) }
    const resetPointer = (immediate = false) => {
      target.x = 0
      target.y = 0
      visual.dataset.pointer = 'idle'
      if (immediate) {
        if (frame !== null) cancelAnimationFrame(frame)
        frame = null
        current.x = 0
        current.y = 0
        writePosition()
      } else schedulePointer()
    }
    const followPointer = event => {
      if (!enabled || event.pointerType !== 'mouse' || !canTrackPointer.matches || !inView || document.hidden) return
      // Measure the fixed panel, so the rotating scene cannot affect cursor input.
      const bounds = visual.getBoundingClientRect()
      target.x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1))
      target.y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1))
      visual.dataset.pointer = 'active'
      schedulePointer()
    }
    const releasePointer = () => resetPointer(!enabled)
    const updateMotion = () => {
      const running = enabled && inView && !document.hidden
      visual.dataset.motion = running ? 'running' : 'paused'
      if (!running || !canTrackPointer.matches) resetPointer(true)
    }
    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; updateMotion() })
      : null
    observer?.observe(visual)
    visual.addEventListener('pointermove', followPointer, { passive: true })
    visual.addEventListener('pointerleave', releasePointer)
    visual.addEventListener('pointercancel', releasePointer)
    window.addEventListener('blur', releasePointer)
    canTrackPointer.addEventListener('change', updateMotion)
    document.addEventListener('visibilitychange', updateMotion)
    updateMotion()
    return () => {
      observer?.disconnect()
      if (frame !== null) cancelAnimationFrame(frame)
      visual.removeEventListener('pointermove', followPointer)
      visual.removeEventListener('pointerleave', releasePointer)
      visual.removeEventListener('pointercancel', releasePointer)
      window.removeEventListener('blur', releasePointer)
      canTrackPointer.removeEventListener('change', updateMotion)
      document.removeEventListener('visibilitychange', updateMotion)
    }
  }, [enabled])
  return <div className="reactor-experience" data-boosted={boosted}>
    <div ref={visualRef} className="system-visual" role="img" aria-label="A glowing cyan arc reactor with circuits that connect APIs, AI workflows, and data systems.">
      <div className="system-scene" aria-hidden="true">
        <div className="system-grid" />
        <div className="system-pointer-light" />
        <svg className="system-wires system-circuits" viewBox="0 0 480 470">
          <circle cx="240" cy="233" r="153" className="orbit" />
          <circle cx="240" cy="233" r="114" className="orbit orbit-inner" />
          <path d="M100 115H158L208 200M350 108v62l-81 45M122 345h50l39-77" className="wire" />
          <path d="M100 115H111M350 108v11M122 345h11" className="wire-terminal" />
        </svg>
        {['field', 'body', 'core'].map(layer => <svg key={layer} className={`system-wires system-reactor-${layer}`} viewBox="0 0 480 470"><ArcReactor layer={layer} /></svg>)}
        <span className="reactor-label reactor-label-api"><Icon name="code" size={16} /> APIs</span>
        <span className="reactor-label reactor-label-ai"><Icon name="cpu" size={16} /> AI workflows</span>
        <span className="reactor-label reactor-label-data"><Icon name="database" size={16} /> Data systems</span>
      </div>
    </div>
    <div className="reactor-controls">
      <span className="reactor-caption">Arc Reactor</span>
      <button type="button" className="reactor-boost" onClick={energize} disabled={!enabled} aria-disabled={boosted || undefined}>
        <Icon name="bolt" size={14} /><span>{boosted ? 'Core energized' : 'Energize the core'}</span>
      </button>
      <span className="sr-only" role="status">{boosted ? 'Arc reactor energy burst activated.' : ''}</span>
    </div>
  </div>
}

function SectionHeading({ id, children }) {
  return <div className="section-heading"><h2 id={id}>{children}</h2></div>
}

const projectTags = {
  documind: ['Agentic RAG', 'Hybrid retrieval', 'SSE streaming'],
  finmate: ['Gemini AI', 'Redis caching', 'Telegram bot'],
  screenly: ['Live seat sync', 'Safe payments', 'Event queues'],
  pklinks: ['6 microservices', 'Cached redirects', 'Async analytics'],
}

function ProjectImage({ project, sizes, ...props }) {
  const { src, alt } = project.preview
  const stem = src.slice(0, -'.webp'.length)

  return <img src={src} srcSet={`${stem}-384.webp 384w, ${stem}-768.webp 768w, ${src} 1280w`}
    sizes={sizes} alt={alt} width="1280" height="800" decoding="async" {...props} />
}

function ProjectCard({ project, onOpen }) {
  const surfaceRef = useRef(null)
  usePointerLight(surfaceRef)
  return <Reveal as="article" className={`project-row project-${project.id}`}>
    <div ref={surfaceRef} className="project-visual">
      <button type="button" className="project-preview" tabIndex={-1} onClick={() => onOpen(project)} aria-label={`Read ${project.name} case study`}>
        <ProjectImage project={project} sizes="(max-width: 650px) calc(100vw - 66px), (max-width: 1350px) 47vw, 620px" loading="lazy" />
      </button>
    </div>
    <div className="project-info">
      <h3>{project.name}</h3>
      <p className="project-meta">{project.category} <span aria-hidden="true">·</span> {project.year}</p>
      <p className="project-tagline">{project.tagline}</p>
      <p className="project-summary">{project.story.contribution}</p>
      <ul className="project-tags" aria-label={`${project.name} highlights`}>{projectTags[project.id].map(tag => <li key={tag}>{tag}</li>)}</ul>
      <div className="project-actions">
        <button type="button" className="text-link" onClick={() => onOpen(project)} aria-label={`Read case study for ${project.name}`}>Case study <Icon name="right" size={17} /></button>
        <ExternalLink className="project-link" href={project.links.demo} aria-label={`${project.name} live demo`}>Live demo <Icon size={14} /></ExternalLink>
        <ExternalLink className="project-link" href={project.links.code} aria-label={`${project.name} source code`}>Source <Icon name="code" size={15} /></ExternalLink>
      </div>
    </div>
  </Reveal>
}

function ProjectDialog({ project, onClose }) {
  const { enabled } = useMotion()
  const dialogRef = useRef(null)
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    const opener = document.activeElement
    const overflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    dialog.querySelector('button')?.focus({ preventScroll: true })
    return () => { dialog.close(); document.body.style.overflow = overflow; if (opener?.isConnected) opener.focus({ preventScroll: true }) }
  }, [])
  const handleBackdrop = event => {
    if (event.target !== event.currentTarget) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose()
  }
  return createPortal(<dialog ref={dialogRef} className={`case-dialog project-${project.id}`} data-motion={enabled ? 'on' : 'off'} aria-labelledby="case-title" onCancel={event => { event.preventDefault(); onClose() }} onClick={handleBackdrop}>
    <div className="case-top"><span>Case study</span><button type="button" className="icon-link" onClick={onClose} aria-label="Close project details"><Icon name="close" /></button></div>
    <div className="case-intro"><h2 id="case-title">{project.name}</h2><p>{project.tagline}</p></div>
    <ProjectImage className="case-image" project={project} sizes="(max-width: 650px) calc(100vw - 64px), (max-width: 880px) calc(100vw - 112px), 768px" />
    <div className="case-body"><div className="case-story">{[['The problem', project.story.problem], ['What I built', project.story.contribution], ['The outcome', project.story.result]].map(([label, text]) => <section key={label}><h3>{label}</h3><p>{text}</p></section>)}</div><p className="case-description">{project.description}</p>
      <h3>Under the hood</h3><div className="architecture">{[['Request flow', project.architecture.flow], ['Background work', project.architecture.async], ['Services & storage', project.architecture.stores]].map(([label, nodes]) => <div className="architecture-row" key={label}><span>{label}</span><div>{nodes.map((node, index) => <div className="architecture-step" key={node}><b>{node}</b>{index < nodes.length - 1 && <Icon name="right" size={16} />}</div>)}</div></div>)}</div>
      <h3>Implementation details</h3><ul className="case-highlights">{project.highlights.map(item => <li key={item}><Icon name="check" size={18} /><span>{item}</span></li>)}</ul>
      <div className="case-metrics">{project.metrics.map(metric => <div key={metric.k}><strong>{metric.k}</strong><span>{metric.v}</span></div>)}</div>
      <h3>The stack</h3><div className="tags">{project.stack.map(item => <span key={item}>{item}</span>)}</div><div className="case-links"><ExternalLink className="button button-primary" href={project.links.demo}>Visit live project <Icon /></ExternalLink><ExternalLink className="button button-outline" href={project.links.code}>View source <Icon name="code" /></ExternalLink></div>
    </div>
  </dialog>, document.body)
}

function Contact() {
  const [emailName, emailDomain] = profile.email.split('@')
  const [copied, setCopied] = useState(false)
  const [message, setMessage] = useState('')
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copyEmail = async () => {
    clearTimeout(timer.current)
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setMessage('Email address copied.') }
    catch { setCopied(false); setMessage('Select the email address to copy it, or use the link to open your email app.') }
    timer.current = setTimeout(() => { setCopied(false); setMessage('') }, 5000)
  }
  return <section id="contact" className="contact-section section-wrap" tabIndex={-1} aria-labelledby="contact-title">
    <h2 id="contact-title">Let’s talk.</h2>
    <div className="contact-bottom">
      <div>
        <p>Open to SDE and backend internships, including remote roles.</p>
        <div className="email-row">
          <a href={`mailto:${profile.email}`}>{emailName}<wbr />@{emailDomain}</a>
          <button type="button" className="icon-link" onClick={copyEmail} aria-label="Copy email address"><Icon name={copied ? 'check' : 'copy'} size={18} /></button>
        </div>
        <p className="copy-status" role="status">{message}</p>
      </div>
      <div className="contact-details">
        <a href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a>
        <span><Icon name="pin" size={15} /> {profile.location}</span>
      </div>
    </div>
    <div className="contact-socials"><ExternalLink href={profile.github}>GitHub <Icon size={16} /></ExternalLink><ExternalLink href={profile.linkedin}>LinkedIn <Icon size={16} /></ExternalLink><a href={profile.resume} download>Resume <Icon name="download" size={16} /></a></div>
  </section>
}

const projectFilters = [
  { id: 'all', label: 'All projects', projects },
  { id: 'ai', label: 'AI & intelligence', projects: projects.filter(({ id }) => ['documind', 'finmate'].includes(id)) },
  { id: 'systems', label: 'Backend & systems', projects: projects.filter(({ id }) => ['screenly', 'pklinks'].includes(id)) },
]

function Portfolio({ initialYear = new Date().getFullYear() }) {
  const [filter, setFilter] = useState('all')
  const [selectedProject, setSelectedProject] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [year, setYear] = useState(initialYear)
  const [activeSection, setActiveSection] = useState('top')
  const progressRef = useRef(null)
  const headerRef = useRef(null)
  const menuToggleRef = useRef(null)
  useEffect(() => {
    setYear(new Date().getFullYear())
  }, [])
  useEffect(() => {
    let frame = null
    const sections = ['top', 'work', 'expertise', 'about', 'contact'].map(id => document.getElementById(id))
    const update = () => {
      frame = null
      const total = document.documentElement.scrollHeight - innerHeight
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${total > 0 ? scrollY / total : 0})`
      const marker = Math.min(innerHeight * .35, 300)
      const current = sections.filter(section => section && section.getBoundingClientRect().top <= marker).at(-1)
      setActiveSection(current?.id || 'top')
    }
    const scroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', scroll)
    return () => { window.removeEventListener('scroll', scroll); window.removeEventListener('resize', scroll); if (frame) cancelAnimationFrame(frame) }
  }, [])
  useEffect(() => {
    if (!menuOpen) return
    const closeOutside = event => { if (!headerRef.current?.contains(event.target)) setMenuOpen(false) }
    const closeEscape = event => {
      if (event.key === 'Escape') { setMenuOpen(false); menuToggleRef.current?.focus() }
    }
    document.addEventListener('pointerdown', closeOutside)
    window.addEventListener('keydown', closeEscape)
    return () => { document.removeEventListener('pointerdown', closeOutside); window.removeEventListener('keydown', closeEscape) }
  }, [menuOpen])
  useEffect(() => {
    const desktop = matchMedia('(min-width: 651px)')
    const close = () => { if (desktop.matches) setMenuOpen(false) }
    desktop.addEventListener('change', close)
    return () => desktop.removeEventListener('change', close)
  }, [])
  const visibleProjects = projectFilters.find(group => group.id === filter).projects
  return <>
    <a className="skip-link" href="#main">Skip to content</a><div className="scroll-progress" ref={progressRef} />
    <header ref={headerRef} className="site-header">
      <a className="brand" href="#top" aria-label="Prakash Palsaniya, back to top" onClick={() => setMenuOpen(false)}>
        <img className="brand-avatar" src={profile.navbarAvatar} alt="" width="42" height="42" decoding="async" />
        <span>Prakash<br />Palsaniya<span className="brand-period">.</span></span>
      </a>
      <nav id="main-navigation" className={menuOpen ? 'nav open' : 'nav'} aria-label="Main navigation">{[['work', 'Work'], ['expertise', 'Expertise'], ['about', 'About']].map(([id, label]) => <a key={id} href={`#${id}`} aria-current={activeSection === id ? 'location' : undefined} onClick={() => setMenuOpen(false)}>{label}</a>)}<a className="nav-contact" href="#contact" aria-current={activeSection === 'contact' ? 'location' : undefined} onClick={() => setMenuOpen(false)}>Let's talk <Icon size={16} /></a></nav>
      <MotionToggle />
      <button ref={menuToggleRef} className="menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
    </header>
    <main id="main" tabIndex={-1}>
      <div className="hero-stage">
        <section id="top" className="hero section-wrap" tabIndex={-1} aria-labelledby="hero-title">
          <div className="hero-grid">
            <div className="hero-copy">
              <h1 id="hero-title">{profile.name}<span className="hero-period" aria-hidden="true">.</span></h1>
              <p className="hero-role">{profile.role}</p>
              <p className="hero-description">{profile.tagline}</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#work">Explore my work <Icon name="down" size={18} /></a>
                <a className="resume-link" href={profile.resume} download>Get my resume <Icon name="download" size={16} /></a>
              </div>
              <p className="hero-availability"><i className="status-dot" aria-hidden="true" /> Open to SDE and backend internships</p>
            </div>
            <div className="hero-art"><SystemVisual /></div>
          </div>
          <div className="hero-bottom">
            <a href="#about" className="hero-person">IT at NIT Srinagar <span>Class of 2027</span><Icon size={14} /></a>
            <div className="hero-facts">
              <span><strong>{projects.length}</strong> projects shipped</span>
              <span><strong>500+</strong> DSA problems solved</span>
              <span><strong>8.4</strong> CGPA</span>
            </div>
          </div>
        </section>
      </div>
      <section id="work" className="work-section section-wrap" tabIndex={-1} aria-labelledby="work-title">
        <SectionHeading id="work-title">Selected work</SectionHeading>
        <div className="work-toolbar">
          <div className="project-filters" role="group" aria-label="Filter projects">
            {projectFilters.map(group => <button type="button" key={group.id} className={filter === group.id ? 'active' : ''} aria-pressed={filter === group.id} onClick={() => setFilter(group.id)}>{group.label}</button>)}
          </div>
          <span className="work-index" role="status">{visibleProjects.length} projects</span>
        </div>
        <div className="project-list">{visibleProjects.map(project => <ProjectCard key={project.id} project={project} onOpen={setSelectedProject} />)}</div>
        <ExternalLink className="all-code-link" href={profile.github}>More projects on GitHub <Icon size={18} /></ExternalLink>
      </section>
      <section id="expertise" className="expertise-section" tabIndex={-1} aria-labelledby="expertise-title">
        <div className="section-wrap">
          <div className="expertise-layout">
            <div>
              <SectionHeading id="expertise-title">Technical expertise</SectionHeading>
              <p className="expertise-intro">{stats[0].value} systems.<br />{stats[1].value}.</p>
            </div>
            <div className="skills-list">
              {skillGroups.map(group => <article className="skill-row" key={group.title}>
                <h3>{group.title === 'Agentic / AI' ? 'AI & retrieval' : group.title}</h3>
                <ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul>
              </article>)}
            </div>
          </div>
        </div>
      </section>
      <section id="about" className="about-section section-wrap" tabIndex={-1} aria-labelledby="about-title">
        <SectionHeading id="about-title">About me</SectionHeading>
        <div className="about-grid">
          <Reveal className="about-portrait">
            <div className="portrait-image"><img src={profile.avatar} alt={profile.fullName} width="600" height="600" loading="lazy" /></div>
          </Reveal>
          <Reveal className="about-copy">
            <p className="about-lead">{profile.bio}</p>
            <div className="education-card"><h3>{profile.education.school}</h3><div><span>{profile.education.degree}</span><span>{profile.education.detail}</span></div></div>
            <div className="language-card">
              <h3>Programming languages</h3>
              <div className="language-bar" aria-hidden="true">{languages.map(language => <span key={language.name} style={{ width: language.pct + '%', background: language.color }} />)}</div>
              <div className="language-legend">{languages.map(language => <span key={language.name}><i style={{ background: language.color }} />{language.name} <b>{language.pct}%</b></span>)}</div>
            </div>
          </Reveal>
        </div>
        <div className="journey">
          <h3 className="journey-label">Milestones</h3>
          <div className="timeline">{timeline.map(item => <Reveal as="article" key={item.when}><span className="timeline-year">{item.when}</span><h4>{item.title}</h4><p>{item.text}</p></Reveal>)}</div>
        </div>
      </section>
      <Reveal className="contact-reveal"><Contact /></Reveal>
    </main><footer className="site-footer section-wrap"><a className="footer-name" href="#top">Prakash Palsaniya<span>.</span></a><span>© {year}</span><a className="back-top" href="#top">Back to top <Icon name="down" size={15} /></a></footer>
    {selectedProject && <ProjectDialog project={selectedProject} onClose={() => setSelectedProject(null)} />}
  </>
}

export default function App(props) {
  return <MotionProvider><Portfolio {...props} /></MotionProvider>
}
