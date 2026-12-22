import { fireEvent, render, screen, within } from '@testing-library/react'
import { portfolio } from '../content/portfolio'
import { SECTIONS, journeyStopId } from '../content/sections'
import { useWorld } from '../world/store'
import { About, Recognition } from './About'
import { Contact } from './Contact'
import { Hero } from './Hero'
import { Journey } from './Journey'
import { Nav } from './Nav'
import { ProjectModal } from './ProjectModal'
import { Projects } from './Projects'

const initial = useWorld.getState()
afterEach(() => useWorld.setState(initial, true))

describe('Hero', () => {
  test('shows the name and role', () => {
    render(<Hero profile={portfolio.profile} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveAccessibleName(portfolio.profile.name)
    expect(screen.getByText(portfolio.profile.role)).toBeInTheDocument()
  })

  test('keeps the final stat values for screen readers while the numbers count up', () => {
    const { container } = render(
      <About profile={portfolio.profile} skillGroups={portfolio.skillGroups} stats={portfolio.stats} />,
    )
    const spoken = [...container.querySelectorAll('dd .sr-only')].map((el) => el.textContent)
    expect(spoken).toEqual(portfolio.stats.map((s) => s.value))
  })

  test('links directly to projects and offers the public CV as a download', () => {
    render(<Hero profile={portfolio.profile} />)
    expect(screen.getByRole('link', { name: /explore work/i })).toHaveAttribute('href', '#projects')
    const cv = screen.getByRole('link', { name: /download cv/i })
    expect(cv).toHaveAttribute('href', portfolio.profile.resumeUrl)
    expect(cv).toHaveAttribute('download', 'Muhsin-Ahmed-CV.pdf')
  })

  test('switches sculpture forms and pauses motion', () => {
    render(<Hero profile={portfolio.profile} />)
    for (const name of ['Wave', 'Helix', 'Orbit']) {
      const button = screen.getByRole('button', { name: new RegExp(name) })
      fireEvent.click(button)
      expect(button).toHaveAttribute('aria-pressed', 'true')
    }
    fireEvent.click(screen.getByText('Pause'))
    expect(screen.getByText('Play')).toBeInTheDocument()
  })
  test('links availability to contact', () => {
    render(<Hero profile={portfolio.profile} />)
    expect(screen.getByText('Available for work')).toHaveAttribute('href', '#contact')
  })
})

describe('About', () => {
  test('switches perspectives and connects skills to the right case study', () => {
    render(<About profile={portfolio.profile} skillGroups={portfolio.skillGroups} stats={portfolio.stats} />)
    const picker = within(screen.getByRole('group', { name: 'About me perspectives' }))
    fireEvent.click(picker.getByText('Full-stack'))
    fireEvent.click(screen.getByRole('button', { name: /Go · Open E-Government/ }))
    expect(portfolio.projects[useWorld.getState().focusedProject!]?.exhibit).toBe('civic')
    fireEvent.click(picker.getByText('Data science'))
    fireEvent.click(screen.getByRole('button', { name: /GeoPandas · Open Nairobi/ }))
    expect(portfolio.projects[useWorld.getState().focusedProject!]?.exhibit).toBe('rides')
    fireEvent.click(screen.getByText('Beyond the code'))
    expect(screen.getByText(/gym and put in/)).toBeInTheDocument()
    fireEvent.click(screen.getByText('What’s next'))
    expect(screen.getByRole('link', { name: /Get in touch/ })).toHaveAttribute('href', '#contact')
  })

  test('renders the bio, every skill, awards and languages', () => {
    render(<About profile={portfolio.profile} skillGroups={portfolio.skillGroups} stats={portfolio.stats} />)
    expect(screen.getByText(portfolio.profile.bio[0]!)).toBeInTheDocument()
    portfolio.skillGroups.flatMap((g) => g.skills).forEach((s) => expect(screen.getByText(s)).toBeInTheDocument())
    render(<Recognition awards={portfolio.awards} />)
    portfolio.awards.forEach((a) => expect(screen.getByText(a.title)).toBeInTheDocument())
    expect(screen.getByText(portfolio.profile.languages.join(' · '))).toBeInTheDocument()
  })
})

describe('SectionHeader', () => {
  test('splits the title into words that rise in one after another', () => {
    render(<About profile={portfolio.profile} skillGroups={portfolio.skillGroups} stats={portfolio.stats} />)
    const heading = screen.getByRole('heading', { level: 2, name: 'About me' })
    const words = heading.querySelectorAll<HTMLElement>('.word')
    expect([...words].map((w) => w.textContent)).toEqual(['About', 'me'])
    expect([...words].map((w) => w.style.getPropertyValue('--i'))).toEqual(['0', '1'])
  })
})

describe('Journey', () => {
  test('pairs each milestone with a checkpoint', () => {
    const { container } = render(<Journey items={portfolio.journey} />)
    portfolio.journey.forEach((m, i) => {
      const stop = container.querySelector('#' + journeyStopId(i))!
      expect(stop).toHaveTextContent(m.title)
      expect(stop).toHaveTextContent(m.org)
    })
  })
  test('connects each stop to a project that exists', () => {
    const {container} = render(<><Journey items={portfolio.journey} /><Projects items={portfolio.projects} /></>)
    const links=container.querySelectorAll<HTMLAnchorElement>('.related-work')
    expect(links).toHaveLength(portfolio.journey.length)
    links.forEach(link=>expect(container.querySelector(link.hash)).not.toBeNull())
  })
  test('selecting a checkpoint opens its matching milestone', () => {
    render(<Journey items={portfolio.journey} />)
    const map = screen.getByRole('group', { name: 'Career milestones' })
    fireEvent.click(within(map).getByRole('button', { name: /Moringa/ }))
    expect(screen.getByRole('button', { name: /^2024 Moringa/ })).toHaveAttribute('aria-expanded', 'true')
  })
})
describe('Projects', () => {
  test('switches between list and 3D gallery with every project', () => {
    const { container } = render(<Projects items={portfolio.projects} />)
    fireEvent.click(screen.getByText('List view'))
    expect(container.querySelector('.collection')).toHaveClass('list')
    fireEvent.click(screen.getByText("Gallery view"))
    expect(container.querySelector('.collection')).toHaveClass('exhibition')
    expect(container.querySelectorAll('[data-exhibit]')).toHaveLength(portfolio.projects.length)
  })
  test('lists every project as a button that focuses its screen', () => {
    render(<Projects items={portfolio.projects} />)
    fireEvent.click(screen.getByRole('button', { name: new RegExp(portfolio.projects[2]!.title) }))
    expect(useWorld.getState().focusedProject).toBe(2)
  })

  test('highlights the matching screen on hover and focus', () => {
    render(<Projects items={portfolio.projects} />)
    const button = screen.getByRole('button', { name: new RegExp(portfolio.projects[1]!.title) })
    fireEvent.pointerEnter(button)
    expect(useWorld.getState().hoveredProject).toBe(1)
    fireEvent.pointerLeave(button)
    expect(useWorld.getState().hoveredProject).toBeNull()
    fireEvent.focus(button)
    expect(useWorld.getState().hoveredProject).toBe(1)
    fireEvent.blur(button)
    expect(useWorld.getState().hoveredProject).toBeNull()
  })
})

describe('ProjectModal', () => {
  const projects = portfolio.projects

  test('renders nothing while no project is focused', () => {
    render(<ProjectModal projects={projects} />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  test('shows the focused project with safe external links', () => {
    const withRepo = projects.findIndex((p) => p.repoUrl)
    useWorld.getState().focusProject(withRepo)
    render(<ProjectModal projects={projects} />)
    const dialog = screen.getByRole('dialog', { name: projects[withRepo]!.title })
    expect(within(dialog).getByText(projects[withRepo]!.impact)).toBeInTheDocument()
    const repo = within(dialog).getByRole('link', { name: /code/i })
    expect(repo).toHaveAttribute('href', projects[withRepo]!.repoUrl)
    expect(repo).toHaveAttribute('rel', 'noopener noreferrer')
  })

  test('steps to the next and previous project, wrapping around', () => {
    useWorld.getState().focusProject(projects.length - 1)
    render(<ProjectModal projects={projects} />)
    fireEvent.click(screen.getByRole('button', { name: /next project/i }))
    expect(useWorld.getState().focusedProject).toBe(0)
    fireEvent.click(screen.getByRole('button', { name: /previous project/i }))
    expect(useWorld.getState().focusedProject).toBe(projects.length - 1)
  })

  test('closes with the close button and with Escape', () => {
    useWorld.getState().focusProject(0)
    const { rerender } = render(<ProjectModal projects={projects} />)
    fireEvent.click(screen.getByRole('button', { name: /close/i }))
    expect(useWorld.getState().focusedProject).toBeNull()

    useWorld.getState().focusProject(1)
    rerender(<ProjectModal projects={projects} />)
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(useWorld.getState().focusedProject).toBeNull()
  })
})

describe('Contact', () => {
  test('offers a mailto link and every social profile', () => {
    render(<Contact profile={portfolio.profile} />)
    expect(screen.getByRole('link', { name: portfolio.profile.email })).toHaveAttribute(
      'href',
      `mailto:${portfolio.profile.email}`,
    )
    portfolio.profile.socials.forEach((s) =>
      expect(screen.getByRole('link', { name: s.label })).toHaveAttribute('href', s.href),
    )
  })

  test('shows a resume link only when one is configured', () => {
    const { rerender } = render(<Contact profile={{ ...portfolio.profile, resumeUrl: undefined }} />)
    expect(screen.queryByRole('link', { name: /résumé/i })).not.toBeInTheDocument()
    rerender(<Contact profile={{ ...portfolio.profile, resumeUrl: '/resume.pdf' }} />)
    const link = screen.getByRole('link', { name: /résumé/i })
    expect(link).toHaveAttribute('href', '/resume.pdf')
    expect(link).toHaveAttribute('download', 'Muhsin-Ahmed-CV.pdf')
  })
})

describe('Nav logo', () => {
  test('includes its visible initials in its accessible name', () => {
    render(<Nav name="Muhsin Ahmed" journeyCount={1} />)
    expect(screen.getByRole('link', { name: /^MA\b.*back to top/i })).toHaveAttribute('href', '#hero')
  })
})

describe('Nav', () => {
  test('Escape closes the menu and returns focus to its toggle', () => {
    render(<Nav name={portfolio.profile.name} journeyCount={portfolio.journey.length} />)
    const menu = screen.getByRole('button', { name: 'Menu' })
    fireEvent.click(menu)
    expect(menu).toHaveAttribute('aria-expanded', 'true')
    fireEvent.keyDown(screen.getByRole('link', { name: 'Projects' }), { key: 'Escape' })
    expect(menu).toHaveAttribute('aria-expanded', 'false')
    expect(menu).toHaveFocus()
  })

  test('links to every section', () => {
    render(<Nav name={portfolio.profile.name} journeyCount={portfolio.journey.length} />)
    SECTIONS.forEach((s) =>
      expect(screen.getByRole('link', { name: s.label })).toHaveAttribute('href', `#${s.id}`),
    )
  })
})
