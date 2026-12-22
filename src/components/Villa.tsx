import { useState } from 'react'
// Metres from the north-west corner of Villa Serena in Aurelia Estates.
const rooms = [
  {
    id: 'master',
    name: 'Master Suite',
    x: 0.0,
    z: 0.0,
    w: 6.0,
    d: 5.0,
    desc: 'A calm corner suite with dual-aspect windows, a walk-through to the ensuite and room for a reading chair.',
  },
  {
    id: 'ensuite',
    name: 'Master Ensuite',
    x: 6.0,
    z: 0.0,
    w: 3.0,
    d: 5.0,
    desc: 'Spa-style ensuite with a freestanding soaking tub beneath the window and a walk-in rain shower.',
  },
  {
    id: 'bedroom-2',
    name: 'Bedroom Two',
    x: 9.0,
    z: 0.0,
    w: 4.5,
    d: 5.0,
    desc: 'A generous double with a built-in study nook — ideal as a guest room or home office.',
  },
  {
    id: 'bathroom',
    name: 'Family Bathroom',
    x: 13.5,
    z: 0.0,
    w: 2.5,
    d: 5.0,
    desc: 'Shared bathroom finished in large-format porcelain with a frameless glass shower.',
  },
  {
    id: 'bedroom-3',
    name: 'Bedroom Three',
    x: 16.0,
    z: 0.0,
    w: 4.0,
    d: 5.0,
    desc: 'A bright children’s or guest bedroom on the quiet north-east corner.',
  },
  {
    id: 'hall',
    name: 'Gallery Hall',
    x: 0.0,
    z: 5.0,
    w: 20.0,
    d: 2.0,
    desc: 'You enter through a pivot door into a long gallery hall, lit for art and linking every room.',
  },
  {
    id: 'living',
    name: 'Living Room',
    x: 0.0,
    z: 7.0,
    w: 10.0,
    d: 7.0,
    desc: 'A 70 m² living space with a seven-metre wall of sliding glass that opens the room to the terrace.',
  },
  {
    id: 'kitchen',
    name: 'Kitchen & Dining',
    x: 10.0,
    z: 7.0,
    w: 10.0,
    d: 7.0,
    desc: 'A chef’s kitchen with a 3.2m stone island, integrated appliances and a dining table for eight.',
  },
  {
    id: 'terrace',
    name: 'Pool Terrace',
    x: 0.0,
    z: 14.0,
    w: 20.0,
    d: 5.0,
    desc: 'A south-facing teak terrace wrapping a 10m infinity-edge pool, with shade for long lunches.',
  },
]
export function Villa({ url }: { url?: string }) {
  const [room, pick] = useState(rooms.find((r) => r.id === 'living')!)
  const [plan, show] = useState(false)
  return (
    <div className="bench villa">
      <img key={room.id} src={'/models/villa/' + room.id + '.jpg'} alt={'Villa Serena · ' + room.name} />
      <div>
        <button aria-expanded={plan} onClick={() => show(!plan)}>
          Floor plan
        </button>
        {rooms.slice(6).map((r) => (
          <button key={r.id} aria-pressed={r === room} onClick={() => pick(r)}>
            {r.id === 'living' ? 'Living room' : r.id === 'kitchen' ? 'Kitchen' : 'Terrace'}
          </button>
        ))}
      </div>
      {plan && (
        <div className="villa-plan" role="group" aria-label="Villa Serena rooms">
          {rooms.map((r, i) => (
            <button
              key={r.id}
              aria-pressed={r === room}
              aria-label={r.name}
              onClick={() => pick(r)}
              style={{
                left: r.x * 5 + '%',
                top: (r.z / 19) * 100 + '%',
                width: r.w * 5 + '%',
                height: (r.d / 19) * 100 + '%',
              }}
            >
              {['Suite', 'Bath', 'Bed 2', 'Bath', 'Bed 3', 'Gallery hall', 'Living', 'Dining', 'Pool terrace'][i]}
            </button>
          ))}
        </div>
      )}
      <p aria-live="polite">
        <strong>
          {room.name} · {room.w * room.d} m²
        </strong>{' '}
        {room.desc}
      </p>
      <a href={url + '?property=villa-serena&room=' + room.id} target="_blank" rel="noreferrer">
        Walk through Villa Serena ↗
      </a>
    </div>
  )
}
