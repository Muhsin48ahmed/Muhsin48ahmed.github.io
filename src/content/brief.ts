import { PDFDocument, StandardFonts, rgb, PDFString } from 'pdf-lib'
import { decisions, outcomes, roles } from './decisions'
import { portfolio } from './portfolio'
import type { Project } from './types'

export async function makeBrief(items: Project[], role = 'Selected work') {
  const doc = await PDFDocument.create()
  const { name, email } = portfolio.profile
  doc.setTitle(name + ' | ' + role)
  doc.setAuthor(name)
  const serif = await doc.embedFont(StandardFonts.TimesRoman)
  const sans = await doc.embedFont(StandardFonts.Helvetica)
  const green = rgb(0.06, 0.2, 0.17),
    gold = rgb(0.51, 0.34, 0.13)
  for (const [i, p] of items.entries()) {
    const page = doc.addPage([595, 842])
    page.drawRectangle({ x: 0, y: 0, width: 595, height: 842, color: rgb(0.993, 0.986, 0.952) })
    let y = 785
    function line(text: string, size = 12, font = sans, color = green) {
      const clean = text
        .replace(/→/g, ' to ')
        .replace(/≤/g, '<=')
        .replace(/≥/g, '>=')
        .replace(/[−‑]/g, '-')
        .replace(/[\u2000-\u200b\u202f]/g, ' ')
      let row = ''
      for (const word of clean.split(' ')) {
        if (font.widthOfTextAtSize(row + ' ' + word, size) > 488) {
          page.drawText(row, { x: 51, y, font, size, color })
          y -= size * 1.4
          row = ''
        }
        row += (row ? ' ' : '') + word
      }
      page.drawText(row, { x: 51, y, font, size, color })
      y -= size * 1.4
    }
    line(
      name.toUpperCase() +
        '     /     ' +
        role.toUpperCase() +
        '                                            0' +
        (i + 1) +
        '   /   0' +
        items.length,
      10,
      sans,
      gold,
    )
    y -= 56
    line(p.title, 32, serif)
    line(p.impact, 14, sans, gold)
    for (const [key, text] of [
      ['Responsibilities', roles[p.exhibit]],
      ['Design decision', decisions[p.exhibit][0]],
      ['Technology', p.stack.join(' · ')],
      ['Challenge', decisions[p.exhibit][1]],
      ['Outcome', outcomes[p.exhibit]],
    ] as const) {
      y -= 20
      line(key.toUpperCase(), 10, sans, gold)
      y -= 6
      line(text)
    }
    const links = [
      ['Contact', 'mailto:' + email],
      ['Demo', p.demoUrl],
      ['Source', p.repoUrl],
    ] as const
    links.forEach(([label, url], n) => {
      if (!url) return
      const x = 51 + n * 174
      page.drawText(n === 0 ? email : label + ' / Open link', { x, y: 57, font: sans, size: 10, color: green })
      page.node.addAnnot(
        doc.context.register(
          doc.context.obj({
            Type: 'Annot',
            Subtype: 'Link',
            Rect: [x, 53, x + 158, 72],
            Border: [0, 0, 0],
            A: { Type: 'Action', S: 'URI', URI: PDFString.of(url) },
          }),
        ),
      )
    })
  }
  return new Blob([new Uint8Array(await doc.save())], { type: 'application/pdf' })
}

export async function downloadBrief(items: Project[], role = 'Selected work') {
  const url = URL.createObjectURL(await makeBrief(items, role))
  const link = document.createElement('a')
  link.href = url
  link.download = 'Muhsin-Ahmed-' + role.toLowerCase().replaceAll(' ', '-') + '.pdf'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
