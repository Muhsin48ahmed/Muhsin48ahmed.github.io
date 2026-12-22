import { test, expect } from './fixtures'

test('project previews keep films and offer interactive alternatives', async ({ page }) => {
  test.setTimeout(120000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  for (const [id, name] of [
    ['onyx', 'Carmine Red'],
    ['aurelia', 'Kitchen'],
    ['aero', 'Metallic'],
    ['strata', 'Ochre Mango'],
    ['rides', /Karen/],
  ] as const) {
    await page.locator('[data-exhibit="' + id + '"] .card').click()
    const sheet = page.locator('.cinema')
    if (id === 'onyx' || id === 'aurelia') await expect(sheet.locator('.project-player')).toBeVisible()
    if (id !== 'rides') await sheet.getByRole('button', { name: 'Playground', exact: true }).click()
    const option = sheet.getByRole('button', { name, exact: true }).first()
    await option.click()
    await expect(option).toHaveAttribute('aria-pressed', 'true')
    if (id === 'aurelia') await expect(sheet.locator('.bench img')).toHaveAttribute('src', /kitchen/)
    else await expect(sheet.locator('.shots')).toBeVisible()
    await sheet.getByRole('button', { name: 'Behind the scenes' }).click()
    await expect(sheet.locator('.insights dd')).toHaveCount(3)
    await sheet.getByRole('button', { name: 'Close project' }).click()
  }
})
test('a horizontal swipe advances a preview without opening it', async ({ page, isMobile }) => {
  test.skip(!isMobile)
  await page.goto('/')
  const cards = page.locator('.exhibition .card')
  await cards.first().evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const session = await page.context().newCDPSession(page)
  for (const x of [300, 270, 240, 200, 165, 125, 90, 60]) {
    await session.send('Input.dispatchTouchEvent', {
      type: x === 300 ? 'touchStart' : 'touchMove',
      touchPoints: [{ x, y: 410 }],
    })
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(cards.nth(1)).toBeInViewport({ ratio: 0.5 })
  await expect(page.locator('.cinema')).toHaveCount(0)
})
