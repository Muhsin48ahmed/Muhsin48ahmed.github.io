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
