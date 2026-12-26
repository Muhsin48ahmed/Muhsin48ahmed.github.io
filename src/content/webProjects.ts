import type { Project, SiteExhibit } from './types'

function website(exhibit: SiteExhibit, repo: string, home: string, detail: string) {
  return {
    exhibit,
    repoUrl: 'https://github.com/Muhsin48ahmed/' + repo,
    demoUrl: 'https://muhsin48ahmed.github.io/' + repo + '/',
    charts: [home, detail].map((alt, i) => ({
      src: '/charts/' + exhibit + '-' + i + '.jpg',
      alt,
      width: 1200,
      height: 750,
    })),
  }
}

export const webProjects: Project[] = [
  {
    ...website(
      'buds',
      'buds2-pro-concept',
      'Galaxy Buds2 Pro opening scene',
      'Sound chapter of the 3D product story',
    ),
    title: 'Galaxy Buds2 Pro',
    category: '3D web · Product concept',
    summary:
      'I built an independent product concept that lets you open the charging case, lift out the earbuds and see the battery inside, all by scrolling.',
    impact: 'Interactive teardown · X-ray view',
    highlights: [
      'Split a single case mesh at the lid seam to create a working hinge.',
      'Choreographed the camera and earbuds together across the sound and charging scenes.',
    ],
    stack: ['Three.js', 'JavaScript', 'WebGL'],
  },
  {
    ...website('hoy', 'hoy-rooms', 'Hoy Rooms rental listing in Jigjiga', 'Tiled courtyard at Hoy Rooms'),
    title: 'Hoy Rooms',
    category: 'Real estate · Bilingual web',
    summary:
      'I built a rental site for furnished rooms in Jigjiga. Visitors can compare rooms in English or Somali and ask about a specific room on WhatsApp.',
    impact: 'English and Somali · Room availability',
    highlights: [
      'Grouped prices, photos and availability in a single configuration file.',
      'Adapted the enquiry message to whether a room is open or already occupied.',
    ],
    stack: ['HTML', 'CSS', 'JavaScript'],
  },
  {
    ...website('coffee', 'coffee-collision', 'Coffee Collision opening scene', 'Iced latte customisation and price breakdown'),
    title: 'Coffee Collision',
    category: 'Creative development · Motion',
    summary:
      'I turned an espresso pour, a splash of milk and an iced latte into one continuous scroll sequence. At the end, you can build your own drink and see the price change.',
    impact: 'Three filmed sequences · Drink builder',
    highlights: [
      'Drew individual frames to a canvas and blended the cuts as the visitor scrolls.',
      'Gave smooth scrolling and scene changes a shared animation clock.',
    ],
    stack: ['TypeScript', 'GSAP', 'Lenis', 'Canvas', 'Vite'],
  },
  {
    ...website(
      'chicking',
      'chicking-uganda',
      'Chicking Uganda homepage for the Kampala restaurant',
      'Popular menu items at Chicking Uganda',
    ),
    title: 'Chicking Uganda',
    category: 'Food & drink · Interactive menu',
    summary:
      'I designed the Kampala restaurant experience around two questions diners ask on their phones. What can I order, and is the branch open?',
    impact: 'Searchable menu · Three flavour options',
    highlights: [
      'Built a 3D bucket that changes with the selected flavour.',
      'Paired menu search and filters with opening hours, directions and WhatsApp contact.',
    ],
    stack: ['React', 'TypeScript', 'React Three Fiber', 'Tailwind CSS', 'Vite'],
  },
  {
    ...website(
      'giorgio',
      'giorgio-redesign',
      'Giorgio Ristorante on Portland Street in Manchester',
      'Candlelit reserved table at Giorgio Ristorante',
    ),
    title: 'Giorgio Ristorante',
    category: 'Hospitality · Redesign concept',
    summary:
      'I wanted the first visit to this Manchester restaurant to begin on the street. Scrolling takes you through the door and across the dining room to a candlelit table.',
    impact: 'Scroll walkthrough · Interactive menu',
    highlights: [
      'Connected the entrance, dining room and reserved table through a single camera sequence.',
      'Paired menu selections with dish photography and built a demo reservation flow.',
    ],
    stack: ['JavaScript', 'GSAP', 'ScrollTrigger', 'Lenis', 'CSS'],
  },
]
