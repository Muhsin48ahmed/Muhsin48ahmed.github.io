import { expect, test } from './fixtures'

test('civic architecture film and sample permit work without personal footage', async ({ page }) => {
  await page.goto('/#work-civic')
  const item = page.locator('#work-civic')
  await item.scrollIntoViewIfNeeded()
  const film = item.locator('video[data-src]')
  await expect(film).toHaveAttribute('data-ready', 'true')
  await expect(film).toHaveAttribute('data-src', /civic-parcels-scroll/)
  await item.locator('.card').click()
  const inspector = page.locator('.inspector')
  await inspector.getByText('Film', { exact: true }).click()
  await expect(page.locator('.project-player')).toHaveAttribute('src', /civic-parcels/)
  await inspector.getByText('Permit flow').click()
  for (const label of ['Apply', 'Pay', 'Verify']) {
    const button = page.locator('.permit-steps').getByText(label, { exact: true })
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
  }
  await expect(page.locator('.permit-verified')).toHaveCSS('opacity', '1')
  await inspector.getByText('Model', { exact: true }).click()
  await expect(page.locator('.model-stage canvas')).toBeVisible()
})

for (const [id, clip] of [
  ['churn', 'customer-churn'],
  ['health', 'mombasa-health'],
  ['stream', 'stream254-cinema'],
] as const) {
  test(id + ' film scrubs with the gallery and keeps a manual 3D view', async ({ page }) => {
    await page.goto('/#work-' + id)
    const item = page.locator('#work-' + id)
    const video = item.locator('video[data-src]')
    const position = (fraction: number) =>
      video.evaluate((el, y) => {
        const box = el.getBoundingClientRect()
        scrollBy({ top: box.top + box.height / 2 - innerHeight * y, behavior: 'instant' })
      }, fraction)
    await position(0.38)
    await expect(video).toHaveAttribute('data-ready', 'true')
    const time = () => video.evaluate((v: HTMLVideoElement) => v.currentTime)
    await expect.poll(time).toBeGreaterThan(3)
    await position(0.69)
    await expect.poll(time).toBeLessThan(2.5)
    await item.locator('button.card').click()
    const inspector = page.locator('.inspector')
    await inspector.getByText('Film', { exact: true }).click()
    await expect(page.locator('.project-player')).toHaveAttribute('src', new RegExp(clip))
    await inspector.getByText('Model', { exact: true }).click()
    await expect(page.locator('.model-stage canvas')).toBeVisible()
    await page.keyboard.press('Escape')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(video).toHaveCount(0)
    await expect(item.locator('img.poster')).toBeVisible()
  })
}

test('gallery transitions overlap and reverse without changing the scroll layout', async ({ page }) => {
  await page.goto('/#work-churn')
  const outgoing = page.locator('#work-churn')
  const incoming = page.locator('#work-stream')
  await outgoing.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(outgoing.locator('video[data-src]')).toHaveAttribute('data-ready', 'true')
  const midpoint = () =>
    incoming.evaluate((el) => {
      scrollBy({ top: el.getBoundingClientRect().top - innerHeight * 0.4, behavior: 'instant' })
    })
  const overlap = () =>
    outgoing.evaluate((el) => {
      const next = el.nextElementSibling!.getBoundingClientRect()
      return el.querySelector('.card')!.getBoundingClientRect().bottom - next.top
    })
  await midpoint()
  await expect.poll(overlap).toBeGreaterThan(10)
  await outgoing.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect.poll(overlap).toBeLessThan(0)
  await midpoint()
  await expect.poll(overlap).toBeGreaterThan(10)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(overlap).toBeLessThan(0)
})

test('the closing film passes under About and rewinds on the way back', async ({ page }) => {
  await page.goto('/#work-stream')
  const about = page.locator('#about')
  const film = page.locator('.exhibition > li:last-child video[data-src]')
  const move = (fraction: number) =>
    about.evaluate((el, f) => {
      scrollBy({ top: el.getBoundingClientRect().top - innerHeight * f, behavior: 'instant' })
    }, fraction)
  const time = () => film.evaluate((video: HTMLVideoElement) => video.currentTime)
  await move(0.4)
  await expect.poll(time).toBeGreaterThan(4.6)
  await expect(page.locator('html')).toHaveAttribute('data-portrait', 'arriving')
  await expect
    .poll(() =>
      about.evaluate((el) => {
        const last = document.querySelector('.exhibition > li:last-child .card')!
        return last.getBoundingClientRect().bottom - el.getBoundingClientRect().top
      }),
    )
    .toBeGreaterThan(10)
  await move(0)
  await expect(about.locator('.portrait')).toHaveCSS('opacity', '1')
  await move(0.85)
  await expect.poll(time).toBeLessThan(3.5)
})

test('vertical gallery scrubs cached previews without fetching the full movies', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (request) => {
    if (request.url().startsWith('http') && request.url().endsWith('.mp4')) requests.push(request.url())
  })
  await page.goto('/#work-civic')
  const card = page.locator('#work-civic')
  await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const video = card.locator('video[data-src]')
  await expect(video).toHaveAttribute('data-ready', 'true')
  await expect(video).toHaveAttribute('src', /^blob:/)
  const source = await video.getAttribute('data-src')
  for (const fraction of [0.7, 0.35, 0.6]) {
    await video.evaluate((el, y) => {
      const box = el.getBoundingClientRect()
      scrollBy({ top: box.top + box.height / 2 - innerHeight * y, behavior: 'instant' })
    }, fraction)
    await expect
      .poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime))
      .toBeCloseTo(((0.92 - fraction) / 0.66) * 4.95, 0)
  }
  expect(requests.filter((url) => source && url.endsWith(source))).toHaveLength(1)
  expect(requests.some((url) => /civic-parcels-(?!scroll)/.test(url))).toBe(false)
})
