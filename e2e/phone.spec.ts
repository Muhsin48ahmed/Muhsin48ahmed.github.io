import { test, expect } from './fixtures'

test('phone navigation, project viewer and contact fields fit small screens', async ({ page, isMobile }) => {
  test.skip(!isMobile)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#hero')
  for (const [width, height] of [
    [320, 568],
    [360, 780],
    [390, 844],
    [430, 932],
    [667, 375],
    [844, 390],
  ] as const) {
    await page.setViewportSize({ width, height })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    const actions = page.locator('.guide-links')
    await expect
      .poll(() =>
        actions.evaluate(
          (el) =>
            el.getBoundingClientRect().bottom <=
            document.querySelector('.art-footer')!.getBoundingClientRect().top,
        ),
      )
      .toBe(true)
  }
  await page.setViewportSize({ width: 320, height: 568 })
  await page.getByRole('button', { name: 'Menu', exact: true }).tap()
  await page.locator('#main-links a[href="#projects"]').tap()
  const card = page.locator('.exhibition .card').first()
  await card.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  await card.tap()
  const close = page.getByRole('button', { name: 'Close project' })
  await expect(close).toBeInViewport()
  await close.tap()
  await expect(page.locator('.cinema')).toHaveCount(0)
  await page.locator('.contact-form summary').tap()
  for (const field of await page.locator('.contact-form input, .contact-form textarea').all()) {
    await expect(field).toHaveCSS('font-size', '16px')
    await field.tap()
    await expect(field).toBeFocused()
  }
})
