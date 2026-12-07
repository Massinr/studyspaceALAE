import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check,
  CheckCheck, ChevronRight, CircleHelp, Command,
  Clock3, GraduationCap, LayoutGrid, Menu, MoreHorizontal, Pause, Pencil, Play, RotateCcw, Search, Sparkles, X,
} from 'lucide-react'
import { readModules, STORAGE_KEY } from './data.js'

const icons = [BookOpen, GraduationCap, Sparkles, LayoutGrid, Command, CheckCheck, CircleHelp]

function useStudyData() {
  const [modules, setModules] = useState(readModules)
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(modules)) }, [modules])
  const updateModule = (moduleId, update) => setModules((items) => items.map((item) => item.id === moduleId ? update(item) : item))
  const renameModule = (moduleId, name) => updateModule(moduleId, (item) => ({ ...item, name }))
  const renameChapter = (moduleId, chapterId, name) => updateModule(moduleId, (item) => ({ ...item, chapters: item.chapters.map((chapter) => chapter.id === chapterId ? { ...chapter, name } : chapter) }))
  const toggleChapter = (moduleId, chapterId) => updateModule(moduleId, (item) => ({ ...item, chapters: item.chapters.map((chapter) => chapter.id === chapterId ? { ...chapter, complete: !chapter.complete } : chapter) }))
  const toggleResource = (moduleId, chapterId, resourceId) => updateModule(moduleId, (item) => ({ ...item, chapters: item.chapters.map((chapter) => chapter.id === chapterId ? { ...chapter, resourcesDone: { ...chapter.resourcesDone, [resourceId]: !chapter.resourcesDone?.[resourceId] } } : chapter) }))
  return { modules, renameModule, renameChapter, toggleChapter, toggleResource }
}

function videoEmbedUrl(url) {
  if (!url) return ''
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, '')
    if (host === 'youtu.be') return `https://www.youtube-nocookie.com/embed/${parsed.pathname.slice(1)}`
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const id = parsed.searchParams.get('v')
      if (id) return `https://www.youtube-nocookie.com/embed/${id}`
      if (parsed.pathname.startsWith('/embed/')) return `https://www.youtube-nocookie.com${parsed.pathname}`
    }
    if (host === 'vimeo.com') {
      const id = parsed.pathname.split('/').filter(Boolean).pop()
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`
    }
    if (host === 'player.vimeo.com') return url
    if (host === 'drive.google.com') {
      const fileId = parsed.pathname.match(/\/file\/d\/([^/]+)/)?.[1]
      if (fileId) return `https://drive.google.com/file/d/${fileId}/preview`
    }
    return url
  } catch { return '' }
}

function Brand({ compact = false }) {
  return <a className={`brand ${compact ? 'brand-compact' : ''}`} href="#home"><span className="brand-symbol"><GraduationCap size={19} strokeWidth={1.8} /></span><span>study<span className="brand-light">space</span></span></a>
}

function Sidebar({ page, setPage, openModule, modules, mobileOpen, closeMobile }) {
  const goHome = () => { setPage({ type: 'home' }); closeMobile() }
  return <>
    {mobileOpen && <button aria-label="Close menu" className="mobile-scrim" onClick={closeMobile} />}
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <Brand />
      <div className="side-label">Workspace</div>
      <button onClick={goHome} className={`side-link ${page.type === 'home' ? 'side-link-active' : ''}`}><LayoutGrid size={17} />Overview</button>
      <button onClick={() => { openModule('M1'); closeMobile() }} className={`side-link ${page.type !== 'home' ? 'side-link-active' : ''}`}><BookOpen size={17} />My modules</button>
      <div className="side-divider" />
      <div className="side-label side-label-spread">Your curriculum</div>
      <div className="side-module-list">{modules.map((module, i) => {
        const { id } = module
        const Icon = icons[i]
        const active = page.moduleId === id
        return <button key={id} className={`side-module ${active ? 'side-module-active' : ''}`} onClick={() => { openModule(id); closeMobile() }}><span className="side-module-icon"><Icon size={14} /></span><span>{module.name}</span><ChevronRight size={14} className="side-chevron" /></button>
      })}</div>
      <div className="sidebar-bottom"><div className="focus-card"><div className="focus-spark"><Sparkles size={15} /></div><strong>Make space to focus.</strong><p>Every chapter you finish is a little promise kept to yourself.</p><span className="focus-orbit focus-orbit-one" /><span className="focus-orbit focus-orbit-two" /></div><div className="profile"><div className="profile-avatar">S</div><span className="profile-copy"><b>Your study space</b><small>Personal workspace</small></span><MoreHorizontal size={17} /></div></div>
    </aside>
  </>
}

function Topbar({ page, modules, onSearch, onMenu }) {
  const active = modules.find((item) => item.id === page.moduleId)
  return <header className="topbar"><button onClick={onMenu} className="icon-button mobile-menu" aria-label="Open navigation"><Menu size={18} /></button><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={13} /><span className={page.type === 'home' ? 'crumb-current' : ''}>{page.type === 'home' ? 'Overview' : active?.id}</span>{page.type === 'chapter' && <><ChevronRight size={13} /><span className="crumb-current">Chapter {page.chapterId}</span></>}</div><div className="topbar-actions"><div className="topbar-date"><span className="live-dot" />Your quiet place to learn</div><button className="icon-button search-button" onClick={onSearch} title="Search modules"><Search size={17} /><kbd>Ctrl K</kbd></button><div className="top-avatar">S</div></div></header>
}

function ProgressRing({ value, size = 52 }) {
  const radius = 19, circumference = 2 * Math.PI * radius
  return <div className="ring-wrap" style={{ width: size, height: size }}><svg viewBox="0 0 48 48" className="ring"><circle className="ring-track" cx="24" cy="24" r={radius} /><circle className="ring-value" cx="24" cy="24" r={radius} style={{ strokeDasharray: circumference, strokeDashoffset: circumference * (1 - value / 100) }} /></svg><span>{value}%</span></div>
}

const weekdayCourses = ['MTU', 'Comptabilité générale', 'Microéconomie', 'Gestion', 'Mathématiques', 'Macroéconomie', 'Droit']
function dailyPlan(date = new Date()) {
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  return { today, tomorrow, todayCourse: weekdayCourses[today.getDay()], tomorrowCourse: weekdayCourses[tomorrow.getDay()] }
}

function chapterRanges(chapters) {
  const ids = chapters.map((chapter) => chapter.id).sort((a, b) => a - b)
  const ranges = []
  for (let i = 0; i < ids.length;) {
    let end = i
    while (end + 1 < ids.length && ids[end + 1] === ids[end] + 1) end++
    ranges.push(end === i ? `${ids[i]}` : `${ids[i]}–${ids[end]}`)
    i = end + 1
  }
  return ranges.join(', ')
}

function progressReport(modules) {
  const allChapters = modules.flatMap((module) => module.chapters.map((chapter) => ({ ...chapter, module })))
  const completed = allChapters.filter((item) => item.complete)
  const resources = allChapters.flatMap(({ module, ...chapter }) => [
    ...(chapter.videos || []).map((resource, index) => ({ module, chapter, key: `video-${resource.id || index + 1}` })),
    ...(chapter.pdfs || []).map((resource, index) => ({ module, chapter, key: `pdf-${resource.id || index + 1}` })),
  ])
  const finishedResources = resources.filter(({ chapter, key }) => chapter.resourcesDone?.[key])
  const finishedLines = modules.map((module) => {
    const done = module.chapters.filter((chapter) => chapter.complete)
    return done.length ? `• ${module.name}: ${done.map((chapter) => `#${chapter.id} ${chapter.name}`).join('; ')}` : null
  }).filter(Boolean)
  let completedSection = finishedLines.join('\n') || '• Aucun chapitre terminé pour l’instant.'
  if (completedSection.length > 850) completedSection = `${completedSection.slice(0, 825).trimEnd()}…`
  const remainingLines = modules.map((module) => {
    const remaining = module.chapters.filter((chapter) => !chapter.complete)
    return remaining.length ? `• ${module.name}: ${remaining.length} (${chapterRanges(remaining)})` : null
  }).filter(Boolean)
  return [
    '📚 Compte rendu — Study Space',
    `Chapitres terminés: ${completed.length}/${allChapters.length} (${Math.round(completed.length / allChapters.length * 100)}%)`,
    `Ressources terminées: ${finishedResources.length}/${resources.length}`,
    `Ressources à faire: ${resources.length - finishedResources.length}`,
    '', '✅ Déjà fait', completedSection, '',
    `⏳ Restant (${allChapters.length - completed.length} chapitres)`,
    ...(remainingLines.length ? remainingLines : ['• Tout est terminé 🎉']),
  ].join('\n').slice(0, 1900)
}

function DailyPlanCard({ modules }) {
  const [result, setResult] = useState(null)
  const [sending, setSending] = useState(false)
  const [reportStatus, setReportStatus] = useState('')
  const [reportSending, setReportSending] = useState(false)
  const endpoint = import.meta.env.DEV ? '/api/daily-plan' : import.meta.env.VITE_DISCORD_PROXY_URL
  const postToDiscord = async (body) => {
    if (!endpoint) throw new Error('not-configured')
    const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    if (response.status === 503) throw new Error('not-configured')
    if (!response.ok) throw new Error('send-failed')
  }
  const showPlan = async () => {
    const plan = dailyPlan()
    setResult({ ...plan, status: 'shown' })
    if (!endpoint) return
    setSending(true)
    try {
      await postToDiscord({ type: 'daily', todayDay: plan.today.getDay(), tomorrowDay: plan.tomorrow.getDay(), date: plan.today.toISOString().slice(0, 10) })
      setResult((current) => ({ ...current, status: 'sent' }))
    } catch {
      setResult((current) => ({ ...current, status: 'failed' }))
    } finally { setSending(false) }
  }
  const sendReport = async () => {
    setReportSending(true)
    setReportStatus('sending')
    try {
      await postToDiscord({ type: 'report', content: progressReport(modules) })
      setReportStatus('sent')
    } catch (error) {
      setReportStatus(error.message === 'not-configured' ? 'not-configured' : 'failed')
    } finally { setReportSending(false) }
  }
  const formatDay = (date) => new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' }).format(date)
  return <section className="daily-plan-card"><div className="daily-plan-intro"><div className="daily-plan-icon"><Sparkles size={17} /></div><div><div className="eyebrow">A GENTLE NUDGE</div><h2>What shall we study today?</h2><p>A little direction for today, and a head start on tomorrow.</p></div></div><div className="daily-plan-action"><button className="daily-plan-button" onClick={showPlan} disabled={sending}>{sending ? 'Sending…' : 'See today’s plan'}<ArrowRight size={15} /></button><button className="daily-report-button" onClick={sendReport} disabled={reportSending}>{reportSending ? 'Sending report…' : 'Send progress report'}<ArrowUpRight size={14} /></button>{reportStatus && <small className={`report-send-status report-${reportStatus}`} aria-live="polite">{reportStatus === 'sent' ? 'Progress report sent to Discord.' : reportStatus === 'sending' ? 'Sending progress report…' : reportStatus === 'not-configured' ? 'Configure the Discord relay first.' : 'Could not send the report. Try again.'}</small>}<small>Both buttons send through the same Discord connection.</small></div>{result && <div className="daily-plan-result" aria-live="polite"><div><span>TODAY · {formatDay(result.today)}</span><strong>{result.todayCourse}</strong></div><ArrowRight size={16} /><div><span>TOMORROW · {formatDay(result.tomorrow)}</span><strong>{result.tomorrowCourse}</strong></div><p className={`daily-plan-status status-${result.status}`}>{result.status === 'sent' ? 'Sent to Discord.' : result.status === 'failed' ? 'Could not send to Discord. Check the connection and try again.' : import.meta.env.VITE_DISCORD_PROXY_URL ? 'Your plan is ready.' : 'Plan shown. Discord still needs a secure connection.'}</p></div>}</section>
}

function Overview({ modules, openModule, renameModule }) {
  const completed = modules.reduce((sum, item) => sum + item.chapters.filter((chapter) => chapter.complete).length, 0)
  const allChapters = modules.reduce((sum, item) => sum + item.chapters.length, 0)
  const active = modules.filter((item) => item.chapters.some((chapter) => chapter.complete)).length
  const percent = Math.round(completed / allChapters * 100)
  const today = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
  const rename = (item) => { const result = window.prompt(`Rename ${item.id}`, item.name); if (result?.trim()) renameModule(item.id, result.trim()) }
  return <div className="page-content">
    <div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line" />A LITTLE MOMENTUM, EVERY DAY</div><h1>Welcome back<span className="period">.</span></h1><p className="welcome-subtitle">A clear mind starts with a clear plan.</p></div><div className="date-display"><span className="date-icon"><Sparkles size={16} /></span><span>{today}</span></div></div>
    <section className="hero-panel"><div className="hero-main"><div className="hero-kicker"><span className="hero-dot" />YOUR LEARNING JOURNEY</div><h2>Small steps.<br /><em>Big understanding.</em></h2><p>You're building something good, one study session at a time.</p><button className="hero-button" onClick={() => openModule(modules.find((m) => m.chapters.some((c) => !c.complete))?.id || 'M1')}>Pick up where you left off <ArrowRight size={15} /></button></div><div className="hero-art" aria-hidden="true"><div className="art-halo" /><div className="art-book art-book-back" /><div className="art-book art-book-front"><span className="book-line book-line-long" /><span className="book-line" /><span className="book-line book-line-short" /><span className="book-flower">✳</span></div><div className="art-orbit orbit-a" /><div className="art-orbit orbit-b" /><div className="art-star star-a">✳</div><div className="art-star star-b">✦</div><div className="art-note">Keep going <Sparkles size={13} /></div></div><div className="hero-foot"><span>YOUR PACE, YOUR PROGRESS</span><span>EST. ONE CHAPTER AT A TIME <ArrowDownRight size={13} /></span></div></section>
    <DailyPlanCard modules={modules} />
    <div className="section-title-row"><div><div className="eyebrow">A LITTLE CLOSER, EVERY DAY</div><h2>Your overview</h2></div><span className="overview-period"><span className="live-dot" />This semester</span></div>
    <section className="stats-grid"><article className="stat-card stat-progress"><div className="stat-card-top"><span className="stat-label">OVERALL PROGRESS</span><div className="stat-icon stat-icon-purple"><Sparkles size={16} /></div></div><div className="stat-main"><strong>{percent}<small>%</small></strong><span>of your chapters explored</span><ProgressRing value={percent} /></div><div className="stat-bottom"><span>{completed} chapters completed</span><span className="stat-trend"><ArrowUpRight size={13} /> Keep it up</span></div></article><article className="stat-card"><div className="stat-card-top"><span className="stat-label">CHAPTERS COMPLETE</span><div className="stat-icon"><Check size={16} /></div></div><div className="stat-main"><strong>{String(completed).padStart(2, '0')}<small> / {allChapters}</small></strong></div><div className="stat-bottom"><span>A journey of {allChapters} chapters</span><span className="stat-decoration">✳</span></div></article><article className="stat-card"><div className="stat-card-top"><span className="stat-label">IN MOTION</span><div className="stat-icon stat-icon-ink"><BookOpen size={16} /></div></div><div className="stat-main"><strong>{String(active).padStart(2, '0')}<small> / {String(modules.length).padStart(2, '0')}</small></strong></div><div className="stat-bottom"><span>Modules with progress</span><span className="stat-decoration stat-decoration-arrow"><ArrowUpRight size={17} /></span></div></article></section>
    <section className="modules-section"><div className="section-title-row modules-title"><div><div className="eyebrow">YOUR PERSONAL CURRICULUM</div><h2>Your courses<span className="period">.</span></h2></div><div className="module-count"><span>{String(modules.length).padStart(2, '0')}</span> MODULES <span className="count-divider" /> {allChapters} CHAPTERS</div></div><div className="module-grid">{modules.map((item, index) => {
      const done = item.chapters.filter((chapter) => chapter.complete).length
      const Icon = icons[index]
      return <article className="module-card" key={item.id} onClick={() => openModule(item.id)} onKeyDown={(event) => event.key === 'Enter' && openModule(item.id)} tabIndex={0} role="link" aria-label={`Open ${item.id}: ${item.name}`}><div className="module-card-top"><span className={`module-symbol symbol-${index + 1}`}><Icon size={17} strokeWidth={1.8} /></span><button className="card-more" title="Edit module name" aria-label={`Edit ${item.name}`} onClick={(event) => { event.stopPropagation(); rename(item) }}><Pencil size={14} /></button></div><div className="module-id">{item.id} <span>·</span> MODULE</div><h3>{item.name}</h3><div className="module-card-meta"><span>10 chapters</span><span className="meta-bullet" /><span>{done ? `${done} complete` : 'Ready to begin'}</span></div><div className="module-card-footer"><div className="mini-progress"><span style={{ width: `${done * 10}%` }} /></div><b>{String(done * 10).padStart(2, '0')}<small>%</small></b><span className="module-arrow"><ArrowUpRight size={16} /></span></div></article>
    })}</div></section>
    <footer className="page-footer"><span>Made for the in-between moments. <span className="footer-star">✳</span></span><span>STUDY SPACE <span>·</span> 2026</span></footer>
  </div>
}

function ModuleView({ module, index, openChapter, renameModule, renameChapter, toggleChapter, navigate }) {
  const Icon = icons[index]
  const done = module.chapters.filter((chapter) => chapter.complete).length
  const percent = done * 10
  const rename = (chapter) => { const result = window.prompt(`Rename chapter ${chapter.id}`, chapter.name); if (result?.trim()) renameChapter(module.id, chapter.id, result.trim()) }
  return <div className="page-content inner-page"><button className="back-link" onClick={() => navigate({ type: 'home' })}><ArrowLeft size={15} /> Back to overview</button><div className="module-page-heading"><div className={`module-symbol large symbol-${index + 1}`}><Icon size={21} /></div><div><div className="eyebrow">YOUR CURRICULUM <span className="heading-separator">/</span> {module.id}</div><h1>{module.name}<button className="heading-edit" onClick={() => { const result = window.prompt(`Rename ${module.id}`, module.name); if (result?.trim()) renameModule(module.id, result.trim()) }} aria-label="Edit module name"><Pencil size={15} /></button></h1><p>A thoughtful place to work through one chapter at a time.</p></div><div className="module-heading-ring"><ProgressRing value={percent} size={58} /><span>COMPLETE</span></div></div><section className="module-banner"><div className="banner-left"><div className="banner-icon"><BookOpen size={18} /></div><div><span>YOUR PROGRESS</span><strong>{done === 10 ? 'Beautiful work. Every chapter is complete.' : `${done} of 10 chapters complete`}</strong></div></div><div className="banner-progress"><div className="banner-progress-label"><span>Keep your pace</span><strong>{percent}%</strong></div><div className="mini-progress"><span style={{ width: `${percent}%` }} /></div></div><div className="banner-number">{module.id}</div></section><div className="chapter-heading-row"><div><div className="eyebrow">THE WORK, IN SMALLER STEPS</div><h2>Chapters <span>({String(module.chapters.length).padStart(2, '0')})</span></h2></div><span className="chapter-instruction"><span className="live-dot" />Mark chapters complete as you go</span></div><section className="chapter-grid">{module.chapters.map((chapter) => <article className={`chapter-card ${chapter.complete ? 'chapter-card-done' : ''}`} key={chapter.id}><span className="chapter-number">{String(chapter.id).padStart(2, '0')}</span><button className="chapter-edit" onClick={() => rename(chapter)} aria-label={`Edit ${chapter.name}`}><Pencil size={13} /></button><div className="chapter-card-main"><span className="chapter-caption">CHAPTER {String(chapter.id).padStart(2, '0')}</span><h3>{chapter.name}</h3><button className={`completion-status ${chapter.complete ? 'status-done' : ''}`} onClick={() => toggleChapter(module.id, chapter.id)}><span className="status-check">{chapter.complete && <Check size={11} />}</span>{chapter.complete ? 'Completed' : 'Mark complete'}</button></div><button className="chapter-open" onClick={() => openChapter(chapter.id)} aria-label={`Open ${chapter.name}`}><ArrowUpRight size={17} /></button></article>)}</section><footer className="page-footer"><span>One chapter at a time. <span className="footer-star">✳</span></span><span>STUDY SPACE <span>·</span> {module.id}</span></footer></div>
}

function ChapterResources({ module, chapter, toggleResource }) {
  const resources = [
    ...(chapter.videos || []).map((resource, index) => ({ ...resource, kind: 'video', index })),
    ...(chapter.pdfs || []).map((resource, index) => ({ ...resource, kind: 'pdf', index })),
  ]
  if (!resources.length) return <div className="empty-study"><div className="empty-study-mark"><BookOpen size={22} /></div><span>CHAPTER MATERIALS</span><strong>Your videos and readings will appear here.</strong><small>Resources will be matched to this chapter.</small></div>
  return <div className="resource-list">{resources.map((resource) => {
    const id = `${resource.kind}-${resource.id || resource.index + 1}`
    const title = resource.title || `${resource.kind === 'video' ? 'Video' : 'Reading'} ${resource.index + 1}`
    const complete = Boolean(chapter.resourcesDone?.[id])
    return <article className="resource-card" key={id}>
      <div className="resource-heading"><div className="resource-heading-copy"><span className="resource-kind">{resource.kind === 'video' ? 'WATCH' : 'READ'} · {String(resource.index + 1).padStart(2, '0')}</span><strong>{title}</strong></div><button className={`resource-check ${complete ? 'resource-check-done' : ''}`} onClick={() => toggleResource(module.id, chapter.id, id)}><span>{complete && <Check size={12} />}</span>{complete ? 'Finished' : 'Mark finished'}</button></div>
      {resource.kind === 'video' ? <div className="video-frame"><iframe src={videoEmbedUrl(resource.url)} title={title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div> : <iframe className="pdf-frame" src={resource.url} title={title} loading="lazy" />}
    </article>
  })}</div>
}

function ChapterView({ module, chapter, moduleIndex, toggleChapter, toggleResource, navigate }) {
  const Icon = icons[moduleIndex]
  return <div className="page-content inner-page study-page"><button className="back-link" onClick={() => navigate({ type: 'module', moduleId: module.id })}><ArrowLeft size={15} /> Back to {module.id}</button><div className="study-header"><div className={`module-symbol large symbol-${moduleIndex + 1}`}><Icon size={20} /></div><div className="study-breadcrumb"><div className="eyebrow">{module.id} <span className="heading-separator">/</span> {module.name}</div><h1>{chapter.name}</h1></div><span className={`study-status ${chapter.complete ? 'study-status-done' : ''}`}><span />{chapter.complete ? 'COMPLETED' : 'IN PROGRESS'}</span></div><section className="study-canvas"><div className="canvas-toolbar"><span><BookOpen size={15} /> YOUR STUDY SPACE</span><span>CHAPTER {String(chapter.id).padStart(2, '0')} <span className="heading-separator">/</span> 10</span></div><div className="canvas-content"><div className="canvas-ornament"><span /><span /><span /></div><div className="eyebrow">A FRESH PAGE</div><h2>{chapter.name}<span className="period">.</span></h2><p>Study materials for this chapter are ready below. Watch, read, and mark each resource as you finish.</p><ChapterResources module={module} chapter={chapter} toggleResource={toggleResource} /></div><div className="canvas-footer"><span><Sparkles size={14} /> TAKE IT AT YOUR OWN PACE</span><button className={`complete-button ${chapter.complete ? 'complete-button-done' : ''}`} onClick={() => toggleChapter(module.id, chapter.id)}>{chapter.complete ? <><Check size={15} /> Chapter complete</> : <>Mark chapter complete <ArrowRight size={15} /></>}</button></div></section><div className="chapter-navigation"><button onClick={() => navigate({ type: 'module', moduleId: module.id })}><ArrowLeft size={15} /><span><small>BACK TO MODULE</small>{module.name}</span></button><div className="chapter-nav-count">{String(chapter.id).padStart(2, '0')} <span>/</span> 10</div><button disabled={chapter.id === 10} onClick={() => navigate({ type: 'chapter', moduleId: module.id, chapterId: chapter.id + 1 })}><span><small>NEXT CHAPTER</small>{module.chapters[chapter.id]?.name || 'End of module'}</span><ArrowRight size={15} /></button></div></div>
}

function SearchDialog({ modules, onClose, openModule }) {
  const [query, setQuery] = useState('')
  const results = useMemo(() => modules.flatMap((module) => [{ type: 'module', module, label: module.name, detail: `${module.id} · Module` }, ...module.chapters.map((chapter) => ({ type: 'chapter', module, chapter, label: chapter.name, detail: `${module.id} · Chapter ${chapter.id}` }))]).filter((item) => `${item.label} ${item.detail}`.toLowerCase().includes(query.toLowerCase())).slice(0, 8), [modules, query])
  useEffect(() => { const handle = (event) => { if (event.key === 'Escape') onClose() }; window.addEventListener('keydown', handle); return () => window.removeEventListener('keydown', handle) }, [onClose])
  return <div className="search-overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="search-dialog"><div className="search-input-row"><Search size={18} /><input autoFocus placeholder="Find a module or chapter…" value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>ESC</kbd><button onClick={onClose} aria-label="Close search"><X size={17} /></button></div><div className="search-results"><span className="search-label">{query ? 'MATCHING YOUR SEARCH' : 'QUICK JUMP'}</span>{results.length ? results.map((item) => <button key={`${item.detail}-${item.label}`} onClick={() => { if (item.type === 'chapter') openModule(item.module.id, item.chapter.id); else openModule(item.module.id); onClose() }}><span className="search-result-icon">{item.type === 'module' ? <BookOpen size={16} /> : <span>{String(item.chapter.id).padStart(2, '0')}</span>}</span><span className="search-result-copy"><strong>{item.label}</strong><small>{item.detail}</small></span><ArrowUpRight size={15} /></button>) : <p className="search-empty">No chapters or modules found.</p>}</div><div className="search-hint"><span><kbd>↵</kbd> to open</span><span><kbd>ESC</kbd> to close</span></div></section></div>
}

const TIMER_KEY = 'study-space-focus-timer-v1'
function readTimer() {
  try {
    const saved = JSON.parse(localStorage.getItem(TIMER_KEY))
    if (saved && Number.isFinite(saved.elapsedMs) && (saved.startedAt === null || Number.isFinite(saved.startedAt))) return saved
  } catch { /* Use a fresh timer when browser storage is unavailable. */ }
  return { elapsedMs: 0, startedAt: null }
}

function formatTimer(milliseconds) {
  const total = Math.floor(Math.max(0, milliseconds) / 1000)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  return hours ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}` : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function StudyTimer() {
  const [timer, setTimer] = useState(readTimer)
  const [now, setNow] = useState(Date.now)
  const [expanded, setExpanded] = useState(false)
  const running = timer.startedAt !== null
  const elapsed = timer.elapsedMs + (running ? now - timer.startedAt : 0)
  const display = formatTimer(elapsed)
  const hasStarted = running || timer.elapsedMs > 0

  useEffect(() => {
    try { localStorage.setItem(TIMER_KEY, JSON.stringify(timer)) } catch { /* Timer still works for this page session. */ }
  }, [timer])
  useEffect(() => {
    const tick = () => setNow(Date.now())
    const interval = window.setInterval(tick, 1000)
    window.addEventListener('focus', tick)
    return () => { window.clearInterval(interval); window.removeEventListener('focus', tick) }
  }, [])

  const toggle = () => {
    const timestamp = Date.now()
    setNow(timestamp)
    setTimer((current) => current.startedAt !== null
      ? { elapsedMs: current.elapsedMs + timestamp - current.startedAt, startedAt: null }
      : { ...current, startedAt: timestamp })
  }
  const reset = () => { setNow(Date.now()); setTimer({ elapsedMs: 0, startedAt: null }) }

  return <aside className={`study-timer ${expanded ? 'study-timer-expanded' : ''} ${running ? 'study-timer-running' : ''}`}>
    <button className="timer-mobile-trigger" onClick={() => setExpanded((value) => !value)} aria-label={expanded ? 'Close timer controls' : hasStarted ? `Open timer controls, ${display}` : 'Open study timer'}>
      {hasStarted ? <span className="timer-mini-time">{display}</span> : <Clock3 size={20} />}
    </button>
    <section className="timer-panel" aria-label="Study timer">
      <div className="timer-panel-head"><span><Clock3 size={15} /> STUDY TIMER</span><button className="timer-close" onClick={() => setExpanded(false)} aria-label="Close timer" ><X size={15} /></button></div>
      <div className="timer-display" aria-live="off">{display}</div>
      <div className="timer-controls"><button className="timer-start" onClick={toggle}>{running ? <><Pause size={14} /> Pause</> : <><Play size={14} fill="currentColor" /> Start</>}</button><button className="timer-reset" onClick={reset} aria-label="Reset timer" title="Reset"><RotateCcw size={15} /></button></div>
    </section>
  </aside>
}

export default function App() {
  const { modules, renameModule, renameChapter, toggleChapter, toggleResource } = useStudyData()
  const [page, setPage] = useState(() => {
    const parts = window.location.hash.slice(1).split('/')
    if (parts[0] === 'module' && parts[1]) return { type: 'module', moduleId: parts[1] }
    if (parts[0] === 'chapter' && parts[1]) return { type: 'chapter', moduleId: parts[1], chapterId: Number(parts[2]) }
    return { type: 'home' }
  })
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const navigate = (next) => { setPage(next); const hash = next.type === 'home' ? '#home' : next.type === 'module' ? `#module/${next.moduleId}` : `#chapter/${next.moduleId}/${next.chapterId}`; if (window.location.hash !== hash) window.history.pushState({}, '', hash); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const openModule = (moduleId, chapterId) => navigate(chapterId ? { type: 'chapter', moduleId, chapterId } : { type: 'module', moduleId })
  useEffect(() => {
    const onPop = () => { const bits = window.location.hash.slice(1).split('/'); if (bits[0] === 'module' && bits[1]) setPage({ type: 'module', moduleId: bits[1] }); else if (bits[0] === 'chapter' && bits[1]) setPage({ type: 'chapter', moduleId: bits[1], chapterId: Number(bits[2]) }); else setPage({ type: 'home' }) }
    const onKey = (event) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setSearchOpen(true) } }
    window.addEventListener('popstate', onPop); window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('popstate', onPop); window.removeEventListener('keydown', onKey) }
  }, [])
  const module = modules.find((item) => item.id === page.moduleId) || modules[0]
  const chapter = module.chapters.find((item) => item.id === page.chapterId) || module.chapters[0]
  const index = Number(module.id.slice(1)) - 1
  return <div className="app-shell"><Sidebar page={page} setPage={navigate} openModule={openModule} modules={modules} mobileOpen={mobileOpen} closeMobile={() => setMobileOpen(false)} /><main className="main-shell"><Topbar page={page} modules={modules} onSearch={() => setSearchOpen(true)} onMenu={() => setMobileOpen(true)} />{page.type === 'home' ? <Overview modules={modules} openModule={openModule} renameModule={renameModule} /> : page.type === 'module' ? <ModuleView module={module} index={index} openChapter={(id) => openModule(module.id, id)} renameModule={renameModule} renameChapter={renameChapter} toggleChapter={toggleChapter} navigate={navigate} /> : <ChapterView module={module} chapter={chapter} moduleIndex={index} toggleChapter={toggleChapter} toggleResource={toggleResource} navigate={navigate} />}</main><StudyTimer />{searchOpen && <SearchDialog modules={modules} onClose={() => setSearchOpen(false)} openModule={openModule} />}</div>
}
