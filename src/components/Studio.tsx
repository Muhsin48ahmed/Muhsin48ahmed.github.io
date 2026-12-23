import { QRCodeSVG } from 'qrcode.react'
import { Signature } from './Atlas'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowsClockwiseIcon } from '@phosphor-icons/react/dist/csr/ArrowsClockwise'
import type { Profile } from '../content/types'

function Engraving() {
  return (
    <svg viewBox="0 0 500 300" fill="none" stroke="currentColor" aria-hidden="true">
      <path strokeWidth="1.8" d="M32 26V10L41 21 50 10V26M54 26 63 10 72 26M58 21H68" />
      <path strokeWidth=".8" d="M85 18h82m-41 0 8-6 8 6-8 6zM99 18l8-6 8 6-8 6zM145 18l8-6 8 6-8 6z" />
      {Array.from({ length: 45 }, (_, i) => (
        <ellipse
          key={i}
          cx="430"
          cy="156"
          rx="189"
          ry="91"
          transform={`rotate(${i * 2.7 - 78} 430 156)`}
          strokeWidth=".65"
        />
      ))}
    </svg>
  )
}

export function Opening() {
  const [show, setShow] = useState(
    () =>
      !!document.fonts &&
      typeof HTMLImageElement.prototype.decode === 'function' &&
      !location.hash &&
      !new URL(location.href).searchParams.has('project') &&
      scrollY === 0,
  )
  const [ready, setReady] = useState<string[]>([])
  useEffect(() => {
    if (!show) return
    let active = true
    const mark = (id: string) => {
      if (active) setReady((r) => (r.includes(id) ? r : [...r, id]))
    }
    const art = () => mark('Sculpture')
    window.addEventListener('art-ready', art)
    const photo = document.querySelector<HTMLImageElement>('#hero .hero-byline img')
    photo?.decode?.().then(
      () => mark('Portrait'),
      () => {},
    )
    document.fonts?.ready.then(() => mark('Type'))
    const end = () => setShow(false)
    const safety = setTimeout(end, 2400)
    window.addEventListener('pointerdown', end)
    window.addEventListener('keydown', end)
    window.addEventListener('scroll', end)
    return () => {
      active = false
      clearTimeout(safety)
      window.removeEventListener('art-ready', art)
      window.removeEventListener('pointerdown', end)
      window.removeEventListener('keydown', end)
      window.removeEventListener('scroll', end)
    }
  }, [show])
  return show ? (
    <div
      className="opening"
      data-ready={ready.length === 3}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setShow(false)
      }}
    >
      <span aria-hidden="true">
        M<i>A</i>
      </span>
      <div className="load-track">
        <progress aria-label="Loading portfolio" value={ready.length} max={3} />
        <small>Muhsin Ahmed　 /　 {ready.length} of 3 ready</small>
      </div>
    </div>
  ) : null
}

export function CallingCard({ profile, sent }: { profile: Profile; sent?: boolean }) {
  const reverse = useRef<HTMLDivElement>(null)
  const code = useRef<HTMLDialogElement>(null)
  const [back, flip] = useState(false)
  const vcard = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:' + profile.name.split(' ').reverse().join(';') + ';;;',
    'FN:' + profile.name,
    'TITLE:' + profile.role,
    'EMAIL:' + profile.email,
    ...profile.socials.map((s) => 'URL:' + s.href),
    'END:VCARD',
    '',
  ].join('\r\n')
  function light(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--x', String((2 * (e.clientX - rect.left)) / rect.width - 1))
    el.style.setProperty('--y', String((2 * (e.clientY - rect.top)) / rect.height - 1))
  }
  return (
    <div className="calling" data-back={back} data-sent={sent}>
      <div
        className="card-bed"
        onPointerMove={light}
        onPointerLeave={(e) => {
          e.currentTarget.style.removeProperty('--x')
          e.currentTarget.style.removeProperty('--y')
        }}
      >
        <div className="card-stock" inert={sent}>
          <button
            className="face front"
            inert={back}
            aria-hidden={back}
            aria-label="Show contact details"
            onClick={(e) => {
              flip(true)
              if (e.detail === 0)
                requestAnimationFrame(() => reverse.current?.querySelector('a')?.focus({ preventScroll: true }))
            }}
          >
            <Engraving />
            <img className="card-photo" src="/muhsin-ahmed.webp" loading="lazy" alt="" />
            <Signature finish />
            <span className="signature">{profile.name}</span>
            <span>{profile.role}</span>
          </button>
          <div ref={reverse} className="face reverse" inert={!back} aria-hidden={!back}>
            <button
              className="scan-card"
              aria-label="Enlarge contact QR code"
              onClick={() => code.current?.showModal()}
            >
              <QRCodeSVG aria-hidden="true" value={vcard} marginSize={4} level="M" size={220} />
            </button>
            <span>{profile.location}</span>
            <a href={'mailto:' + profile.email}>{profile.email}</a>
            <div>
              {profile.socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
                  {s.label} ↗
                </a>
              ))}
              <a
                download={profile.name.replaceAll(' ', '-') + '.vcf'}
                href={'data:text/vcard;charset=utf-8,' + encodeURIComponent(vcard)}
              >
                Save contact ↓
              </a>
            </div>
          </div>
        </div>
        {sent && (
          <div className="envelope" aria-hidden="true">
            <div className="fold" />
            <span>MA</span>
          </div>
        )}
      </div>
      <dialog ref={code} className="code-dialog" data-lenis-prevent aria-label="Contact QR code">
        <button aria-label="Close QR code" onClick={() => code.current?.close()}>
          ×
        </button>
        <QRCodeSVG
          value={vcard}
          level="M"
          marginSize={4}
          size={360}
          title="Scan to save Muhsin Ahmed’s contact details"
        />
        <p>Scan to save {profile.name}</p>
      </dialog>
      <div className="phone-contact">
        <a href={'mailto:' + profile.email}>Email</a>
        {profile.resumeUrl && (
          <a href={profile.resumeUrl} download>
            Download CV
          </a>
        )}
        <a href={'data:text/vcard;charset=utf-8,' + encodeURIComponent(vcard)} download="Muhsin-Ahmed.vcf">
          Add to contacts
        </a>
      </div>
      {sent ? (
        <p className="flip" role="status">
          Message sent
        </p>
      ) : (
        <button className="flip" aria-pressed={back} onClick={() => flip(!back)}>
          <ArrowsClockwiseIcon size={17} /> Flip card
        </button>
      )}
    </div>
  )
}
