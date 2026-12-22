import { test, expect } from './fixtures'
import AxeBuilder from '@axe-core/playwright'

test('night mode, interactive tools and contact card', async ({ page }) => {
  // Start in daylight regardless of Nairobi time, preserving the choice across reloads.
  await page.addInitScript(() => {
    if (!localStorage.getItem('studio-theme')) localStorage.setItem('studio-theme', 'day')
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Switch to night mode' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'night')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'night')
  const tool = page.locator('#skills').getByRole('button', { name: 'TypeScript' })
  await tool.click()
  await expect(tool).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.visual .category')).toHaveText('TypeScript / Languages')
  await page.getByRole('button', { name: 'Flip card' }).click()
  const save = page.getByRole('link', { name: /Save contact/ })
  await expect(save).toHaveAttribute('download', 'Muhsin-Ahmed.vcf')
  await expect(page.locator('.reverse')).toHaveAttribute('aria-hidden', 'false')
  // Read settled colors rather than sampling a fade mid-frame.
  await page.locator('#honours > .mounts').evaluate(async (el) => {
    await Promise.all(el.getAnimations().map((animation) => animation.finished))
  })
  await expect(page.locator('.card-stock')).toHaveCSS('transform', /matrix3d/)
  const results = await new AxeBuilder({ page }).analyze()
  expect(
    results.violations
      .filter((v) => ['serious', 'critical'].includes(v.impact ?? ''))
      .map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
  ).toEqual([])
  await page.getByRole('button', { name: 'Flip card' }).click()
  await expect(save).toHaveCount(0)
  await page.getByRole('button', { name: 'Switch to day mode' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'day')
})

test('reduced motion skips the intro and sound requires opt-in', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const sound = page.getByRole('switch', { name: /Sound/ })
  await expect(sound).toHaveAttribute('aria-checked', 'false')
  await expect(page.locator('.opening')).toHaveCount(0)
  await sound.click()
  await expect(sound).toHaveAttribute('aria-checked', 'true')
  await sound.click()
  await expect(sound).toHaveAttribute('aria-checked', 'false')
  await page.getByRole('button', { name: 'Show contact details' }).click()
  await expect(page.locator('.card-stock')).toHaveCSS('transition-duration', '0s')
  await expect(page.getByRole('link', { name: /Save contact/ })).toBeVisible()
})

test('film sound shares the site switch and supports pausing and seeking', async ({ page }) => {
  await page.goto('/')
  await page.locator('[data-studio=story]').click()
  const screen = page.locator('.screening')
  const toggle = screen.getByRole('switch', { name: /Sound/ })
  await expect(toggle).toHaveAttribute('aria-checked', 'false')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-checked', 'true')
  await screen.getByLabel('Film position').fill('9')
  await screen.getByText('Pause', { exact: true }).click()
  await screen.getByLabel('Film position').fill('27')
  await screen.getByText('Play', { exact: true }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('switch', { name: 'Sound on' })).toBeVisible()
  await page.getByRole('switch', { name: 'Sound on' }).click()
})

test('About keeps the still portrait and the office film has playback controls', async ({ page }) => {
  await page.goto('/#about')
  const portrait = page.locator('.portrait video')
  await expect(portrait).toHaveCount(0)
  await expect(page.locator('.portrait img')).toHaveAttribute('src', '/muhsin-ahmed.webp')
  await expect(page.locator('.portrait .motion-toggle')).toHaveCount(0)
  await page.getByRole('button', { name: 'Studio film' }).click()
  const office = page.locator('.office-shot video')
  await expect(office).toHaveAttribute('data-ready', 'true')
  await expect.poll(() => office.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0)
  await page.getByRole('button', { name: 'Pause film' }).click()
  await expect.poll(() => office.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true)
  await page.getByRole('button', { name: '3D desk' }).click()
  await expect(page.locator('#about canvas[aria-label="Interactive skills keyboard"]')).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(portrait).toHaveCount(0)
  await expect(page.locator('.portrait img')).toBeVisible()
})
