import { useRef, useState } from 'react'
import type { Project } from '../content/types'
import { useWorld } from '../world/store'
import { decisions, outcomes, roles } from '../content/decisions'

export function Comparison({ items }: { items: Project[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [visible, show] = useState(false)
  const [picked, set] = useState([0, 1])
  const [status, report] = useState('')
  const selected = picked.map((i) => items[i]!).filter(Boolean)
  async function download() {
    report('Preparing PDF…')
    try {
      const { downloadBrief } = await import('../content/brief')
      await downloadBrief(selected)
      report('')
    } catch {
      report('Could not prepare your PDF. Please try again.')
    }
  }
  return (
    <>
      <button
        onClick={() => {
          show(true)
          dialog.current?.showModal()
        }}
      >
        Compare work
      </button>
      <dialog
        className="compare"
        data-lenis-prevent
        aria-label="Compare projects"
        ref={dialog}
        onClose={() => show(false)}
      >
        {visible && (
          <>
            <header>
              <h2>Compare work</h2>
              <button aria-label="Close comparison" onClick={() => dialog.current?.close()}>
                ✕
              </button>
            </header>
            <p>Choose up to three projects.</p>
            <div className="pick">
              {items.map((p, i) => (
                <button
                  key={p.exhibit}
                  aria-pressed={picked.includes(i)}
                  disabled={picked.length === 3 && !picked.includes(i)}
                  onClick={() => set(picked.includes(i) ? picked.filter((n) => n !== i) : [...picked, i])}
                >
                  {p.title}
                </button>
              ))}
            </div>
            {selected.length > 1 && <p className="swipe-note">Swipe across the table to compare →</p>}
            {selected.length > 0 && (
              <div className="comparison-grid" tabIndex={0} role="region" aria-label="Project comparison">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Project</th>
                      {selected.map((p) => (
                        <th scope="col" key={p.exhibit}>
                          {p.title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(['Scope', 'Design decision', 'Stack', 'Challenge', 'Outcome', 'Explore'] as const).map(
                      (label) => (
                        <tr key={label}>
                          <th scope="row">{label}</th>
                          {selected.map((p) => (
                            <td key={p.exhibit}>
                              {label === 'Scope' ? (
                                roles[p.exhibit]
                              ) : label === 'Design decision' ? (
                                decisions[p.exhibit][0]
                              ) : label === 'Stack' ? (
                                p.stack.join(' · ')
                              ) : label === 'Challenge' ? (
                                decisions[p.exhibit][1]
                              ) : label === 'Outcome' ? (
                                outcomes[p.exhibit]
                              ) : (
                                <>
                                  <button
                                    onClick={() => {
                                      dialog.current?.close()
                                      useWorld.getState().focusProject(items.indexOf(p))
                                    }}
                                  >
                                    Case study →
                                  </button>
                                  {p.demoUrl && (
                                    <a href={p.demoUrl} target="_blank" rel="noreferrer">
                                      Live demo ↗
                                    </a>
                                  )}
                                </>
                              )}
                            </td>
                          ))}
                        </tr>
                      ),
                    )}
                  </tbody>
                </table>
              </div>
            )}
            <footer>
              <button
                className="action-button primary"
                disabled={!selected.length || status === 'Preparing PDF…'}
                onClick={download}
              >
                Download PDF ↓
              </button>
              <span role="status">{status}</span>
            </footer>
          </>
        )}
      </dialog>
    </>
  )
}
