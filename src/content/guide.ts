import { portfolio } from './portfolio'

const { profile, skillGroups, journey, projects, awards } = portfolio

type Passage = { title: string; answer: string; source: string; examples: string }
const corpus: Passage[] = [
  {
    title: 'Machine learning',
    answer: projects
      .filter((p) => p.stack.includes('Python'))
      .map((p) => p.title + ' · ' + p.impact)
      .join('. '),
    source: 'projects',
    examples: 'ml machine learning projects models predictions data science',
  },
  {
    title: 'Projects',
    answer: projects.map((p) => p.title).join(' · '),
    source: 'projects',
    examples: 'projects portfolio created examples',
  },
  {
    title: 'Profile',
    answer: profile.name + ' · ' + profile.role + '. ' + profile.bio.join(' '),
    source: 'about',
    examples: 'who introduction background profile tell me overview bio',
  },
  { title: 'Location', answer: profile.location, source: 'about', examples: 'where based live located location' },
  {
    title: 'Contact',
    answer: 'Open to engineering and data science roles. Email ' + profile.email + '.',
    source: 'contact',
    examples: 'contact email reach hire hiring availability available recruiting job',
  },
  {
    title: 'Spoken languages',
    answer: profile.languages.join(', '),
    source: 'about',
    examples: 'speak spoken languages fluent',
  },
  {
    title: 'Technical skills',
    answer: skillGroups.map((group) => group.skills.join(', ')).join(' · '),
    source: 'skills',
    examples: 'technical skills tools stack programming languages frameworks technologies use',
  },
  {
    title: 'Experience',
    answer: journey
      .filter((j) => j.kind === 'work')
      .reverse()
      .map((j) => j.title + ' at ' + j.org + ' (' + j.period + ')')
      .join('. '),
    source: 'journey',
    examples: 'work experience career jobs employers worked current role',
  },
  {
    title: 'Education',
    answer: journey
      .filter((j) => j.kind === 'education')
      .map((j) => j.title + ' · ' + j.org + ' (' + j.period + ')')
      .join('. '),
    source: 'journey',
    examples: 'study studied degree school education qualifications university graduated',
  },
  {
    title: 'Recognition',
    answer: awards.map((a) => a.title + ' · ' + a.issuer + ' (' + a.date + ')').join('. '),
    source: 'honours',
    examples: 'awards recognition prizes certificate honours',
  },
  ...journey.map((j, i) => ({
    title: j.org,
    answer: j.title + ' (' + j.period + '). ' + j.highlights.join(' '),
    source: 'journey-' + i,
    examples: j.stack.join(' '),
  })),
  ...projects.map((p, i) => ({
    title: p.title,
    answer: p.summary + ' ' + p.highlights[0] + ' Stack: ' + p.stack.join(', ') + '.',
    source: 'project-' + i,
    examples: p.stack.join(' ') + ' ' + p.category + ' ' + p.impact + ' ' + p.highlights.join(' '),
  })),
]
const stop = new Set(
  'a an are as at be by can did do does for from has have he her him his how i in is it me much muhsin ahmed of on or show tell that the there this to was what which who with you your about'.split(
    ' ',
  ),
)
const tokens = (text: string) =>
  new Set((text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => !stop.has(w)))
// Extractive QA. Rank CV passages by inverse document frequency, with extra weight for titles and intent examples.
const index = corpus.map((doc) => ({
  doc,
  keys: tokens(doc.title + ' ' + doc.examples),
  words: tokens(doc.title + ' ' + doc.examples + ' ' + doc.answer),
}))
const weights = new Map<string, number>()
for (const { words } of index) for (const word of words) weights.set(word, (weights.get(word) ?? 0) + 1)
export function answerQuestion(question: string) {
  const query = tokens(question)
  const technology = skillGroups.flatMap((g) => g.skills).find((s) => query.has(s.toLowerCase()))
  if (technology && /built|work|projects?|use[ds]?|experience/i.test(question)) {
    const relevant = projects.filter((p) => p.stack.includes(technology))
    if (relevant.length === 1) return corpus.find((d) => d.title === relevant[0]!.title)
    if (relevant.length > 1)
      return {
        title: technology + ' projects',
        answer: relevant.map((p) => p.title + ' · ' + p.impact).join('. '),
        source: 'projects',
        examples: '',
      }
  }
  if (!query.size && /who|about|muhsin/i.test(question)) return corpus.find((p) => p.title === 'Profile')
  if (!query.size) return
  const ranked = index
    .map(({ doc, keys, words }) => {
      let score = 0
      for (const word of query)
        if (words.has(word)) score += (keys.has(word) ? 2 : 1) * Math.log(1 + index.length / weights.get(word)!)
      return { doc, score: score / Math.pow(words.size, 0.2) }
    })
    .sort((a, b) => b.score - a.score)
  const best = ranked[0]!
  return best.score > 0 ? best.doc : undefined
}
