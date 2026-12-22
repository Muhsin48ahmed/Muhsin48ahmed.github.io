import { useLayoutEffect, useRef, useState } from 'react'
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/csr/MagnifyingGlass'
import { portfolio } from '../content/portfolio'
import { SECTIONS } from '../content/sections'
import { useAudience } from './audience'
import { decisions, outcomes, roles } from '../content/decisions'
import { answerQuestion } from '../content/guide'
import { useWorld } from '../world/store'

type Page = 'Paths' | 'Search' | 'Recruiter view' | 'Ask'
const { profile, projects, stats, journey } = portfolio
const shortlists = {
  'Full-stack': ['civic', 'bakery', 'onyx'],
  'Data science': ['rides', 'churn', 'stream'],
  'Creative web': ['aurelia', 'aero', 'strata'],
}
const pitches = {
  'Full-stack':
    'Start with the public services platform for workflow design and payments, then explore transactional reservations and inventory management.',
  'Data science':
    'Start with the Nairobi study for temporal validation, then compare churn recall and recommendation quality.',
  'Creative web':
    'Start inside a walkable villa, then explore shared AR materials and the scroll-driven can animation.',
}
const commands = [
  { label: 'Choose a path', kind: 'Guide', target: 'Paths' },
  { label: 'Engineering playground', kind: 'Experiment', target: 'playground' },
  { label: 'Public GitHub activity', kind: 'Code', target: 'activity' },
  { label: 'Recruiter view', kind: '30 sec', target: 'Recruiter view' },
  { label: 'Ask about Muhsin', kind: 'Assistant', target: 'Ask' },
  ...SECTIONS.map((s) => ({ label: s.label, kind: 'Section', target: s.id })),
  { label: 'Skills', kind: 'Section', target: 'skills' },
  { label: 'Recognition', kind: 'Section', target: 'honours' },
  { label: 'Download résumé', kind: 'PDF', target: 'pdf' },
  { label: 'Email Muhsin', kind: 'Contact', target: 'email' },
  ...projects.map((p, i) => ({
    label: p.title,
    kind: 'Project',
    target: 'project-' + i,
    keywords: p.category + ' ' + p.stack.join(' '),
  })),
  { label: 'Design lab', kind: 'Experiments', target: 'design-lab' },
  { label: 'Engineering journal', kind: 'Read', target: 'journal' },
  { label: 'Director mode · Watch my story', kind: 'Film', target: 'story' },
  { label: 'Interactive résumé', kind: 'Career', target: 'book' },
  { label: 'Developer terminal', kind: 'Tools', target: 'terminal' },
  { label: 'Compare work', kind: 'Tools', target: 'compare' },
  { label: 'Switch day or night theme', kind: 'Appearance', target: 'appearance' },
]
export function Guide() {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [pdf, setPdf] = useState('')
  const [role, setRole] = useState<keyof typeof shortlists>('Full-stack')
  const shortlist = shortlists[role].map((id) => projects.find((p) => p.exhibit === id)!)
  const { role: audience, choose } = useAudience()
  const engineer = !audience || audience === 'Engineer'
  const [page, setPage] = useState<Page>('Search')
  const [query, type] = useState('')
  const [index, highlight] = useState(0)
  const [question, setQuestion] = useState('')
  const [answer, reply] = useState<ReturnType<typeof answerQuestion>>()
  const context = answer?.source.startsWith('project-') ? projects[Number(answer.source.slice(8))] : undefined
  function ask(q: string) {
    setQuestion(q)
    const next = answerQuestion(q)
    if (
      context &&
      answer &&
      !projects.some((p) => q.toLowerCase().includes(p.exhibit) || q.toLowerCase().includes(p.title.toLowerCase()))
    ) {
      const id = context.exhibit
      const detail = /stack|technolog|tools|built with|what did (you|he) use/i.test(q)
        ? context.stack.join(' · ')
        : /decision|challenge|trade.?off|hardest/i.test(q)
          ? decisions[id].join(' ')
          : /impact|outcome|result/i.test(q)
            ? outcomes[id]
            : /your role|contribution/i.test(q)
              ? roles[id]
              : undefined
      if (detail) {
        reply({ ...answer, answer: detail })
        return
      }
    }
    reply(next)
  }
  const matches = commands.filter((c) =>
    (c.label + ' ' + c.kind + ' ' + ('keywords' in c ? c.keywords : ''))
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )
  function open(next: Page) {
    setPage(next)
    type('')
    ask('')
    highlight(0)
    if (!dialog.current?.open) dialog.current?.showModal()
    dialog.current?.scrollTo(0, 0)
    requestAnimationFrame(() => {
      dialog.current?.scrollTo(0, 0)
      input.current?.focus({ preventScroll: true })
    })
  }
  useLayoutEffect(() => {
    function keys(e: KeyboardEvent) {
      if (document.querySelector('dialog[open]:not(.guide)') || useWorld.getState().focusedProject !== null) return
      if (
        !dialog.current?.open &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        e.key === '/' &&
        !(e.target as HTMLElement).closest?.('input,textarea,select,[contenteditable]')
      ) {
        e.preventDefault()
        open('Search')
        return
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && useWorld.getState().focusedProject === null) {
        e.preventDefault()
        if (dialog.current?.open) dialog.current.close()
        else open('Search')
      }
    }
    function quick(e: MouseEvent) {
      const action = (e.target as Element)?.closest?.('[data-guide]')?.getAttribute('data-guide')
      if (action === 'Paths' || action === 'Ask' || action === 'Recruiter view') open(action)
    }
    window.addEventListener('keydown', keys)
    document.addEventListener('click', quick)
    return () => {
      window.removeEventListener('keydown', keys)
      document.removeEventListener('click', quick)
    }
  }, [])
  function run(target: string) {
    if (target === 'Paths' || target === 'Ask' || target === 'Recruiter view') return open(target)
    dialog.current?.close()
    if (['book', 'terminal', 'story'].includes(target)) {
      document.querySelector<HTMLButtonElement>('[data-studio="' + target + '"]')?.click()
      return
    }
    if (target === 'compare' || target === 'appearance') {
      document
        .querySelector<HTMLButtonElement>(
          target === 'compare' ? '.work-tools button:first-child' : '.theme-switch',
        )
        ?.click()
      return
    }
    if (target.startsWith('project-')) useWorld.getState().focusProject(Number(target.split('-')[1]))
    else if (target === 'pdf') document.querySelector<HTMLAnchorElement>('#hero a[download]')?.click()
    else if (target === 'email') location.href = 'mailto:' + profile.email
    else {
      const element = document.getElementById(target)
      if (target.startsWith('journey-'))
        element?.querySelector<HTMLButtonElement>('button[aria-expanded=false]')?.click()
      location.hash = target
      element?.scrollIntoView({ block: 'start' })
    }
  }
  return (
    <>
      <button
        className="open-guide"
        title="Search · ⌘K / Ctrl K"
        aria-label="Search portfolio"
        onClick={() => open('Search')}
      >
        <MagnifyingGlassIcon size={20} />
      </button>
      <dialog
        ref={dialog}
        className="guide"
        data-lenis-prevent
        aria-label="Portfolio guide"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <div>
          <div className="tabs">
            {(['Search', 'Recruiter view', 'Paths', 'Ask'] as const).map((tab) => (
              <button key={tab} aria-pressed={page === tab} onClick={() => open(tab)}>
                {tab}
              </button>
            ))}
            <button aria-label="Close guide" onClick={() => dialog.current?.close()}>
              ×
            </button>
          </div>
          {page === 'Search' && (
            <>
              <input
                ref={input}
                placeholder="Find a project, skill or section…"
                aria-label="Search commands"
                value={query}
                onChange={(e) => {
                  type(e.target.value)
                  highlight(0)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    if (matches[index]) run(matches[index].target)
                    else {
                      open('Ask')
                      ask(query)
                      type(query)
                    }
                  }
                  if (matches.length && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
                    e.preventDefault()
                    const n = (index + (e.key === 'ArrowUp' ? -1 : 1) + matches.length) % matches.length
                    highlight(n)
                    dialog.current?.querySelectorAll('.command')[n]?.scrollIntoView({ block: 'nearest' })
                  }
                }}
              />
              <small className="key-help">↑ ↓ Navigate　 Enter Open　 Esc Close　 / Search</small>
              <span className="sr-only" role="status">
                {matches[index]?.label ?? 'No matching commands'}
              </span>
              <div className="results">
                {matches.map((item, i) => (
                  <button
                    key={item.target}
                    className="command"
                    data-current={i === index}
                    onClick={() => run(item.target)}
                  >
                    {item.label}
                    <small>{item.kind}</small>
                  </button>
                ))}
                {!matches.length && (
                  <button
                    className="command"
                    onClick={() => {
                      open('Ask')
                      ask(query)
                    }}
                  >
                    Ask about “{query}” ↗
                  </button>
                )}
              </div>
            </>
          )}
          {page === 'Recruiter view' && (
            <div className="brief">
              <div>
                <img src="/muhsin-ahmed.webp" alt="" />
                <div>
                  <h2>{profile.name}</h2>
                  {profile.role}
                  <br />
                  {profile.location}
                </div>
              </div>
              <div className="brief-actions">
                <a className="action-button primary" href={profile.resumeUrl} download>
                  Résumé ↓
                </a>
                <a href={'mailto:' + profile.email}>Email Muhsin ↗</a>
              </div>
              <div className="numbers">
                {stats.map((stat) => (
                  <span key={stat.label}>
                    <b>{stat.value}</b>
                    {stat.label}
                  </span>
                ))}
              </div>
              <section className="role-brief" aria-label="Role highlights">
                <div className="role-filter">
                  {(Object.keys(shortlists) as (keyof typeof shortlists)[]).map((option) => (
                    <button key={option} aria-pressed={option === role} onClick={() => setRole(option)}>
                      {option}
                    </button>
                  ))}
                </div>
                <p>
                  {Array.from(new Set(shortlist.flatMap((item) => item.stack)))
                    .slice(0, 8)
                    .join(' · ')}
                </p>
                <p key={role} className="pitch">
                  {pitches[role]}
                </p>
                <button
                  className="role-pdf"
                  disabled={pdf === 'Preparing…'}
                  onClick={async () => {
                    setPdf('Preparing…')
                    try {
                      const { downloadBrief } = await import('../content/brief')
                      await downloadBrief(shortlist, role)
                      setPdf('')
                    } catch {
                      setPdf('Retry PDF download')
                    }
                  }}
                >
                  {pdf || 'Download ' + role + ' portfolio ↓'}
                </button>
                {shortlist.map((project) => (
                  <button
                    className="brief-link"
                    key={project.exhibit}
                    onClick={() => run('project-' + projects.indexOf(project))}
                  >
                    <span>
                      <strong>{project.title}</strong>
                      <small>{project.impact}</small>
                    </span>
                    ↗
                  </button>
                ))}
              </section>
              {journey
                .filter((j) => j.kind === 'work')
                .reverse()
                .map((j) => (
                  <p key={j.org}>
                    <strong>
                      {j.org} · {j.period}
                    </strong>
                    <br />
                    {j.title}
                  </p>
                ))}
            </div>
          )}
          {page === 'Paths' && (
            <div className="path-picker">
              <h2>What brings you here?</h2>
              <div className="switches">
                <button
                  onClick={() => {
                    choose('Recruiter')
                    open('Recruiter view')
                  }}
                >
                  Recruiter
                </button>
                <button aria-pressed={engineer} onClick={() => choose('Engineer')}>
                  Engineer
                </button>
                <button aria-pressed={audience === 'Client'} onClick={() => choose('Client')}>
                  Client
                </button>
                <button aria-pressed={audience === 'Creative'} onClick={() => choose('Creative')}>
                  Creative
                </button>
                {audience && <button onClick={() => choose(null)}>Reset</button>}
              </div>
              <p>
                {audience === 'Creative'
                  ? 'Explore motion, materials and interactive 3D.'
                  : audience === 'Recruiter'
                    ? 'Review my experience and technical work.'
                    : engineer
                      ? 'Try a model, inspect its architecture and explore the source.'
                      : 'Explore product experiences and how I approach delivery.'}
              </p>
              {(audience === 'Creative'
                ? [
                    ['Inside STRATA', 'project-6'],
                    ['Design a sneaker', 'project-4'],
                    ['Tour Aurelia', 'project-3'],
                  ]
                : audience === 'Recruiter'
                  ? [
                      ['Career history', 'journey'],
                      ['Résumé highlights', 'Recruiter view'],
                    ]
                  : engineer
                    ? [
                        ['Try the playground', 'playground'],
                        ['Explore public service architecture', 'project-0'],
                        ['Browse recent code', 'activity'],
                      ]
                    : [
                        ['Visit the ONYX showroom', 'project-2'],
                        ['Tour Aurelia Estates', 'project-3'],
                        ['Configure a sneaker', 'project-4'],
                        ['Explore online ordering', 'project-5'],
                        ['Discuss a project', 'contact'],
                      ]
              ).map(([label, target], i) => (
                <button className="repo" key={target} onClick={() => run(target!)}>
                  0{i + 1} {label} ↗
                </button>
              ))}
            </div>
          )}
          {page === 'Ask' && (
            <div className="ask">
              <h2>Ask about Muhsin</h2>
              <p>Search answers from my résumé and project notes. Questions stay on this device.</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  ask(query.trim())
                }}
              >
                <input
                  ref={input}
                  required
                  value={query}
                  onChange={(e) => type(e.target.value)}
                  aria-label="Question"
                  placeholder="What has he built with Go?"
                />
                <button className="primary">Ask</button>
              </form>
              {['Where has he worked?', 'Which ML projects?', 'What did he study?', 'How can I hire him?'].map(
                (q) => (
                  <button
                    key={q}
                    onClick={() => {
                      ask(q)
                      type(q)
                    }}
                  >
                    {q}
                  </button>
                ),
              )}
              <div aria-live="polite">
                {question &&
                  (answer ? (
                    <article>
                      <h3>{answer.title}</h3>
                      <p>{answer.answer}</p>
                      {context && (
                        <div className="quick-actions">
                          {['Your role', 'Tech stack', 'Trade-offs', 'Results'].map((q) => (
                            <button
                              key={q}
                              onClick={() => {
                                ask(q)
                                type('')
                              }}
                            >
                              {q}
                            </button>
                          ))}
                          <button
                            onClick={() => {
                              ask('')
                              type('')
                            }}
                          >
                            Start over
                          </button>
                        </div>
                      )}
                      <button onClick={() => run(answer.source)}>View source ↗</button>
                    </article>
                  ) : (
                    <p>
                      I couldn’t find that in the portfolio.{' '}
                      <a href={'mailto:' + profile.email}>Ask Muhsin directly ↗</a>
                    </p>
                  ))}
              </div>
            </div>
          )}
        </div>
      </dialog>
    </>
  )
}
