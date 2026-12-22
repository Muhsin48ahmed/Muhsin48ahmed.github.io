import { expect, it } from 'vitest'
import { portfolio } from './portfolio'
import { makeBrief } from './brief'
import { PDFDocument } from 'pdf-lib'
it('exports one page for each selected case study', async () => {
  const result = await makeBrief(portfolio.projects)
  expect(result.type).toEqual('application/pdf')
  const data = await new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as ArrayBuffer)
    reader.onerror = () => reject(reader.error)
    reader.readAsArrayBuffer(result)
  })
  expect((await PDFDocument.load(data)).getPageCount()).toEqual(portfolio.projects.length)
})
