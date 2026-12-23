import { test, expect } from '@playwright/test'

test('phone artwork survives blocked media and unavailable WebGL', async ({ page, isMobile }) => {
  test.skip(!isMobile)
  await page.setViewportSize({ width: 428, height: 926 })
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined })
  })
  await page.route(/\.(webp|jpg|mp4)(\?.*)?$/, (route) => route.abort())
  await page.goto('/')
  const images = page.locator(
    '#hero .art-stage img, .hero-byline img, .portrait-frame img, .exhibition .poster, .exhibition .screens img',
  )
  await expect(images).toHaveCount(14)
  await expect
    .poll(() =>
      images.evaluateAll((nodes) =>
        nodes.every(
          (node) =>
            node instanceof HTMLImageElement && node.naturalWidth > 0 && node.currentSrc.startsWith('data:image/'),
        ),
      ),
    )
    .toBe(true)
  for (const selector of [
    '#hero figure',
    '.exhibition [data-exhibit=civic]',
    '.exhibition [data-exhibit=onyx]',
    '.exhibition [data-exhibit=strata]',
    '#about',
  ]) {
    const section = page.locator(selector)
    await section.scrollIntoViewIfNeeded()
    await expect(section.locator('img').first()).toBeVisible()
  }
})

test('a delayed first film does not block the next mobile preview', async ({ page, isMobile }) => {
  test.skip(!isMobile)
  // Match Safari, which has no connection estimate, even on a slow CI host.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', { value: undefined })
  })
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  const first = page.waitForRequest(/civic-parcels-scroll.*\.mp4/)
  await page.route(/civic-parcels-scroll.*\.mp4/, async (route) => {
    await gate
    await route.continue()
  })
  try {
    await page.goto('/#work-civic', { waitUntil: 'domcontentloaded' })
    const card = page.locator('#work-civic')
    await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await first
    const film = card.locator('video')
    await expect(film).toHaveAttribute('data-starter', 'ready')
    await expect(film).toHaveCSS('opacity', '1')
    const seek = (fraction: number) =>
      film.evaluate((el, y) => {
        const b = el.getBoundingClientRect()
        scrollBy({ top: b.top + b.height / 2 - innerHeight * y, behavior: 'instant' })
      }, fraction)
    const position = () => film.evaluate((el: HTMLVideoElement) => el.currentTime / el.duration)
    await seek(0.32)
    await expect.poll(position).toBeGreaterThan(0.75)
    await seek(0.7)
    await expect.poll(position).toBeLessThan(0.45)
    await page
      .locator('#work-nairobi video')
      .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await expect(page.locator('#work-nairobi video')).toHaveAttribute('data-ready', 'true', { timeout: 9000 })
    await expect(card.locator('video')).not.toHaveAttribute('data-ready', 'true')
  } finally {
    release()
  }
  const upgraded = page.locator('#work-civic video')
  await expect(upgraded).toHaveAttribute('data-ready', 'true')
  await expect.poll(() => upgraded.evaluate((el: HTMLVideoElement) => el.videoWidth)).toBe(480)
})

test('a slow preview body keeps its original download after headers arrive', async ({ page, isMobile }) => {
  test.skip(!isMobile)
  await page.addInitScript(() => {
    const read = Response.prototype.blob
    Response.prototype.blob = async function () {
      if (this.url.includes('civic-parcels-scroll')) {
        await new Promise((resolve) => setTimeout(resolve, 12500))
      }
      return read.call(this)
    }
  })
  await page.goto('/#work-civic')
  const preview = page.locator('#work-civic video')
  await preview.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(preview).toHaveAttribute('src', /^blob:/, { timeout: 30000 })
  await expect(preview).toHaveAttribute('data-ready', 'true')
})
