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
  await expect(images).toHaveCount(24)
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
    const film = card.locator('video[data-starter]')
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
      .locator('#work-nairobi video[data-src]')
      .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await expect(page.locator('#work-nairobi video[data-src]')).toHaveAttribute('data-ready', 'true', {
      timeout: 9000,
    })
    await expect(card.locator('video[data-src]')).not.toHaveAttribute('data-ready', 'true')
  } finally {
    release()
  }
  const upgraded = page.locator('#work-civic video[data-src]')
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
  const preview = page.locator('#work-civic video[data-src]')
  await preview.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(preview).toHaveAttribute('src', /^blob:/, { timeout: 30000 })
  await expect(preview).toHaveAttribute('data-ready', 'true')
})

test('the phone preview stays opaque until the matching sharp frame takes over', async ({ page, isMobile }) => {
  test.skip(!isMobile)
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route(/civic-parcels-scroll.*\.mp4/, async (route) => {
    await gate
    await route.continue()
  })
  const card = page.locator('#work-civic')
  const starter = card.locator('video[data-starter]')
  const sharp = card.locator('video[data-src]')
  try {
    await page.goto('/#work-civic', { waitUntil: 'domcontentloaded' })
    await starter.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await expect(starter).toHaveCSS('opacity', '1')
    await expect.poll(() => starter.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0.5)
    await card.evaluate((el) => {
      const low = el.querySelector<HTMLVideoElement>('video[data-starter]')!
      const high = el.querySelector<HTMLVideoElement>('video[data-src]')!
      const sample = () => {
        const opacity = Number(getComputedStyle(high).opacity)
        if (opacity < 1 && Number(getComputedStyle(low).opacity) < 1) el.dataset.gap = 'true'
        if (opacity > 0 && !el.dataset.firstFrame) {
          el.dataset.firstFrame = String(
            Math.abs(
              high.currentTime / high.duration - Number((el as HTMLElement).style.getPropertyValue('--played')),
            ),
          )
        }
        if (opacity < 1 || low.src) requestAnimationFrame(sample)
        else el.dataset.complete = 'true'
      }
      sample()
    })
  } finally {
    release()
  }
  await expect(sharp).toHaveAttribute('data-ready', 'true')
  await expect(card).toHaveAttribute('data-complete', 'true')
  await expect(card).not.toHaveAttribute('data-gap', 'true')
  expect(Number(await card.getAttribute('data-first-frame'))).toBeLessThan(0.025)
  await expect(sharp).toHaveCSS('opacity', '1')
})

test('the toolkit film opens before decoding and stays playable when autoplay is blocked', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile)
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.closest('.office-shot') && !this.hasAttribute('data-allow'))
        return Promise.reject(new DOMException('Tap to play', 'NotAllowedError'))
      return play.call(this)
    }
  })
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route(/workspace-mobile.*\.mp4/, async (route) => {
    await gate
    await route.continue()
  })
  const shot = page.locator('.office-shot')
  const video = shot.locator('video')
  try {
    await page.goto('/#about', { waitUntil: 'domcontentloaded' })
    await page.getByRole('button', { name: 'Studio film', exact: true }).tap()
    await expect(shot).toHaveCSS('opacity', '1')
    await expect(shot).toHaveCSS('background-image', /data:image\/webp/)
    await expect(video).toHaveAttribute('data-ready', 'false')
    await expect(shot.getByRole('button', { name: 'Play film' })).toBeVisible()
  } finally {
    release()
  }
  await video.evaluate((el) => el.setAttribute('data-allow', ''))
  await shot.getByRole('button', { name: 'Play film' }).tap()
  await expect(video).toHaveAttribute('data-ready', 'true')
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0)
})

test('studio film can retry after an unavailable file', async ({ page, isMobile }) => {
  test.skip(!isMobile)
  const path = /workspace-mobile.*\.mp4/
  await page.route(path, (route) => route.abort())
  await page.goto('/#about')
  await page.getByRole('button', { name: 'Studio film', exact: true }).tap()
  const retry = page.getByRole('button', { name: 'Retry film' })
  await expect(retry).toBeVisible()
  await page.unroute(path)
  await retry.tap()
  await expect
    .poll(() => page.locator('.office-shot video').evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0)
})
