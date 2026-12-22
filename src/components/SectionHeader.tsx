import { Fragment } from 'react'
const captions = {
  projects: 'Project collection',
  about: 'Skills & background',
  journey: 'Experience & education',
  honours: 'Honours',
}
export function SectionHeader({ id, title }: { id: keyof typeof captions; title: string }) {
  const words = title.split(' ')
  return (
    <div data-reveal className="section-heading">
      <div className="kicker" data-id={'0' + (Object.keys(captions).indexOf(id) + 1)}>
        {captions[id]}
      </div>
      <span className="chapter-mark" aria-hidden="true">
        {String(Object.keys(captions).indexOf(id) + 1).padStart(2, '0')}
      </span>
      <h2 id={id + '-title'}>
        {words.map((word, i) => (
          <Fragment key={word}>
            {i > 0 && ' '}
            <span className="word" style={{ '--i': i } as React.CSSProperties}>
              {word}
            </span>
          </Fragment>
        ))}
      </h2>
    </div>
  )
}
