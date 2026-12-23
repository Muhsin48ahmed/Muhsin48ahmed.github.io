import { test, expect } from './fixtures'

test('screens the director’s cut and returns from a trailer to the selected model', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Watch my story/ }).click()
  const screen = page.locator('.screening')
  await screen.getByText('Pause', { exact: true }).click()
  await screen.getByLabel('Skip scene').click()
  await expect(screen.getByText('At my desk')).toBeVisible()
  await expect(screen.locator('.art-stage img')).toHaveCount(0)
  await expect(screen.locator('.art-stage canvas')).toBeVisible()
  await screen.getByLabel('Film position').fill('28')
  await expect(screen.locator('.model-stage canvas')).toBeVisible()
  await screen.getByText('Open project', { exact: false }).click()
  const sheet = page.locator('.cinema')
  await sheet.getByText('Explode', { exact: true }).click()
  await sheet.locator('.layers button').last().click()
  await expect(sheet.locator('.layers p')).toContainText('Isotonic')
  await sheet.getByText(/Trailer/).click()
  await expect(screen.locator('.model-stage canvas')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(screen).toHaveCount(0)
  await expect(sheet.locator('.layers p')).toContainText('Isotonic')
})

test('opens desk film, résumé, local terminal and Kenya projects', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Studio film', exact: true }).click()
  await expect(page.getByRole('button', { name: '3D desk', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.locator('[data-studio=book]').click()
  const screen = page.locator('.screening')
  await screen.getByText('Faras Cabs', { exact: true }).first().click()
  await expect(screen.locator('article')).toContainText('Power BI')
  await expect(screen.getByRole('link')).toHaveAttribute('href', '/resume.pdf')
  await page.keyboard.press('Escape')
  await page.locator('[data-studio=terminal]').click()
  for (const cmd of ['whoami', 'projects', 'skills', 'contact']) {
    await screen.getByRole('textbox', { name: 'Command' }).fill(cmd)
    await screen.getByRole('textbox', { name: 'Command' }).press('Enter')
  }
  await expect(screen.locator('pre')).toContainText('PostgreSQL')
  await expect(screen.locator('pre')).toContainText('@gmail.com')
  await page.keyboard.press('Escape')
  await page.locator('#kenya button').nth(1).click()
  await page.locator('#kenya button').last().click()
  await expect(page.locator('#project-dialog-title')).toContainText('Public Health')
})

test('scrolls through the laptop into the local film and back', async ({ page }) => {
  await page.goto('/')
  const stage = page.locator('.desk-track')
  const scroll = async (progress: number) =>
    stage.evaluate((track, t) => {
      const frame = track.querySelector<HTMLElement>('.visual')!
      const top = scrollY + track.getBoundingClientRect().top - parseFloat(getComputedStyle(frame).top)
      window.scrollTo(0, top + t * (track.clientHeight - frame.offsetHeight))
    }, progress)
  await scroll(0.01)
  await expect(stage.locator('video')).toHaveAttribute('data-ready', 'true')
  await expect(stage.locator('.office-shot')).toHaveCSS('opacity', '0')
  await expect(page.getByRole('button', { name: 'At work' })).toHaveCount(0)
  await scroll(0.66)
  await expect
    .poll(() =>
      stage.locator('.desk-scene').evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--push'))),
    )
    .toBeGreaterThan(0.75)
  await scroll(0.95)
  await expect(stage.locator('.office-shot')).toHaveCSS('opacity', '1')
  await expect
    .poll(() => stage.locator('video').evaluate((el: HTMLVideoElement) => el.currentTime))
    .toBeGreaterThan(0)
  await scroll(0.02)
  await expect(stage.locator('.office-shot')).toHaveCSS('opacity', '0')
  await expect(stage.locator('.desk-render')).toHaveCSS('opacity', '1')
  await expect.poll(() => stage.locator('video').evaluate((el: HTMLVideoElement) => el.paused)).toBe(true)
})

for (const id of ['onyx', 'aurelia']) {
  test(`${id} uses its film throughout the gallery, project and trailer`, async ({ page }) => {
    await page.goto('/#work-' + id)
    const card = page.locator('#work-' + id + ' .card')
    await card.scrollIntoViewIfNeeded()
    const preview = card.locator('video[data-src]')
    await expect(preview).toHaveAttribute('data-ready', 'true')
    const source = await preview.getAttribute('data-src')
    expect(source).toContain(id === 'onyx' ? 'g63-scroll' : 'aurelia-scroll')
    const scrub = (amount: number) =>
      card.evaluate((el, t) => {
        const b = el.getBoundingClientRect()
        scrollBy(0, b.top - innerHeight + (innerHeight + b.height) * t)
      }, amount)
    const position = () => preview.evaluate((v: HTMLVideoElement) => v.currentTime / v.duration)
    await scrub(0.65)
    await expect.poll(position).toBeGreaterThan(0.65)
    await scrub(0.35)
    await expect.poll(position).toBeLessThan(0.35)
    await scrub(0.5)
    await card.click()
    const video = page.locator('.project-player')
    const full = await video.getAttribute('src')
    expect(full).toContain(id === 'onyx' ? 'g63-film' : 'aurelia-film')
    await expect
      .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 30000 })
      .toBeGreaterThan(0)
    await expect(page.locator('.project-world canvas')).toHaveCount(0)
    await page.locator(`[data-studio="${id}"]`).click()
    const trailer = page.locator('.project-trailer video')
    await expect(trailer).toHaveAttribute('src', full!)
    await expect(trailer).toHaveAttribute('data-ready', 'true')
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true)
    if (id === 'aurelia') {
      await page.getByLabel('Film position').fill('28')
      await expect.poll(() => trailer.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(27)
    }
  })
}
