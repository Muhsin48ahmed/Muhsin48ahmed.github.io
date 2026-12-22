import { create } from 'zustand'
export const paths = {
  Recruiter: {
    cta: 'View experience',
    link: 'journey',
    order: ['civic', 'rides', 'bakery'],
    topic: 'Engineering role',
  },
  Engineer: {
    cta: 'Try the playground',
    link: 'playground',
    order: ['rides', 'civic', 'stream'],
    topic: 'Data science',
  },
  Client: {
    cta: 'See product work',
    link: 'projects',
    order: ['onyx', 'aurelia', 'bakery'],
    topic: 'Web product',
  },
  Creative: {
    cta: 'Explore 3D work',
    link: 'projects',
    order: ['strata', 'aero', 'aurelia'],
    topic: '3D experience',
  },
}
export type Audience = keyof typeof paths
export const useAudience = create<{ role: Audience | null; choose: (role: Audience | null) => void }>((set) => ({
  role: null,
  choose: (role) => set({ role }),
}))
