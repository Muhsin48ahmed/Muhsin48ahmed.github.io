export interface SocialLink {
  label: string
  href: string
}

export interface Profile {
  name: string
  role: string
  tagline: string
  location: string
  email: string
  resumeUrl?: string
  bio: string[]
  languages: string[]
  socials: SocialLink[]
}

export interface Stat {
  value: string
  label: string
}

export interface SkillGroup {
  name: string
  skills: string[]
}

export interface Milestone {
  period: string
  title: string
  org: string
  kind: 'work' | 'education'
  highlights: string[]
  stack: string[]
}

export interface Chart {
  src: string
  alt: string
  /** Intrinsic pixel size, so the browser reserves space before the image loads. */
  width: number
  height: number
}

export const siteIds = ['buds', 'hoy', 'coffee', 'chicking', 'giorgio'] as const
export type SiteExhibit = (typeof siteIds)[number]
export type Exhibit = SiteExhibit | ModelExhibit
export function isSite(id: Exhibit): id is SiteExhibit {
  return siteIds.some(site => site === id)
}

export type ModelExhibit = 'onyx'|'aurelia'|'civic' | 'rides' | 'aero' | 'bakery' | 'strata' | 'health' | 'churn' | 'stream'

export interface Project {
  exhibit: Exhibit
  title: string
  category: string
  /** Editorial artwork, separate from screenshots and data figures. */
  cover?: string
  /** A stable anchor for work highlighted on the homepage. */
  featured?: string
  summary: string
  impact: string
  highlights: string[]
  stack: string[]
  repoUrl?: string
  demoUrl?: string
  /** Figures from the project's repo; the first one shows on its holo screen. */
  charts?: Chart[]
  /** Interactive demo rendered inside the project's detail panel. */
  lab?: 'surge'
}

export interface Award {
  date: string
  title: string
  issuer: string
}

export interface Portfolio {
  profile: Profile
  stats: Stat[]
  skillGroups: SkillGroup[]
  /** Oldest first — the camera flies through it in time order. */
  journey: Milestone[]
  projects: Project[]
  awards: Award[]
}
