import { portfolio } from '../src/content/portfolio'
import { expect, test, waitForLoader } from './fixtures'

test.describe('immersive view', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await waitForLoader(page)
  })

  test('shows the hero with name, role and stats once loaded', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1, name: 'Muhsin Ahmed' })).toBeVisible()
    await expect(page.getByText('Full-Stack Engineer & Data Scientist').first()).toBeVisible()
    // The visible number counts up to the stat; a screen-reader copy holds the final value from the start.
    await page.locator('#about dd').first().scrollIntoViewIfNeeded()
    await expect(page.locator('#about dd [aria-hidden="true"]').first()).toHaveText('53k+')
  })

  test('navigating to a section updates the active menu item', async ({ page, isMobile }) => {
    if (isMobile) await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await page.getByRole('banner').getByRole('link', { name: 'Projects' }).click()
    if (isMobile) await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await expect(page).toHaveURL(/#projects$/)
    await expect(page.getByRole('heading', { name: 'Selected work' })).toBeInViewport()
    await expect(page.getByRole('banner').getByRole('link', { name: 'Projects' })).toHaveAttribute(
      'aria-current',
      'location',
    )
  })

  test('changes form, switches project layouts and selects a checkpoint', async ({ page }) => {
    await page.getByRole('button', { name: /Helix/ }).click()
    await expect(page.getByRole('button', { name: /Helix/ })).toHaveAttribute('aria-pressed', 'true')
    await page.getByText('List view').click()
    await expect(page.locator('.list .card')).toHaveCount(portfolio.projects.length)
    await page.getByText('Gallery view').click()
    await expect(page.locator('.card:visible')).toHaveCount(portfolio.projects.length)
    await page.locator('.pin').nth(1).click()
    await expect(page.locator('.milestone button').nth(1)).toHaveAttribute('aria-expanded', 'true')
  })

  test('selects a skill with the rendered keyboard', async ({ page }) => {
    const pad = page.locator('#about canvas[aria-label="Interactive skills keyboard"]')
    await pad.scrollIntoViewIfNeeded()
    await expect(page.locator('#about .art-stage img')).toHaveCount(0)
    const size = await pad.boundingBox()
    await pad.click({ position: { x: size!.width * 0.57, y: size!.height * 0.57 } })
    await expect(page.locator('#skills .highlight')).toHaveCount(1)
  })

  test('opens a project, runs the surge lab and closes with Escape', async ({ page }) => {
    await page.locator('#projects').scrollIntoViewIfNeeded()
    await page.getByRole('button', { name: /Nairobi Surge Pricing Prediction/ }).click()

    const dialog = page.getByRole('dialog', { name: 'Nairobi Surge Pricing Prediction' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('link', { name: /live demo/i })).toHaveAttribute('href', /streamlit\.app/)

    const status = dialog.getByRole('status')
    const slider = dialog.getByRole('slider', { name: /hour/i })
    await slider.focus()
    await slider.press('Home') // 00:00, off-peak
    const offPeak = Number((await status.textContent())?.match(/(\d+)%/)?.[1])
    await slider.press('End') // 23:00, still off-peak
    await dialog.getByRole('switch', { name: 'Rain' }).click()
    await dialog.getByRole('combobox', { name: /zone/i }).selectOption('cbd')
    await expect(status).not.toHaveText(new RegExp(`^${offPeak}%`))
    const rainyCbd = Number((await status.textContent())?.match(/(\d+)%/)?.[1])
    expect(rainyCbd).toBeGreaterThan(offPeak)

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('validates the contact form and confirms a sent message', async ({ page }) => {
    let posted: unknown = null
    await page.route('https://formspree.io/**', async (route) => {
      posted = route.request().postDataJSON()
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })
    })
    await page.locator('#contact').scrollIntoViewIfNeeded()
    await page.getByText('Send a message').click()
    const form = page.locator('form')
    await form.getByRole('button', { name: /send/i }).click()
    await expect(form.getByRole('alert')).toHaveCount(3)

    await form.getByLabel('Name').fill('Ada Lovelace')
    await form.getByLabel('Email').fill('ada@example.com')
    await form.getByLabel('Message').fill('Hello Muhsin, I have a data science role for you.')
    await form.getByRole('button', { name: /send/i }).click()
    await expect(page.getByText(/thanks — message received/i)).toBeVisible()
    await expect(page.locator('.envelope')).toBeVisible()
    expect(posted).toMatchObject({ name: 'Ada Lovelace', email: 'ada@example.com' })
  })

  test('the résumé button serves the PDF', async ({ page, request }) => {
    const link = page.getByRole('link', { name: /download résumé/i })
    await expect(link).toHaveAttribute('href', '/resume.pdf')
    const response = await request.get('/resume.pdf')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('application/pdf')
  })

  test('never scrolls sideways', async ({ page }) => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })
})

test('each project renders its own exhibit and opens the corresponding case study', async ({ page }) => {
  await page.goto('/')
  // Sequential case studies share a software WebGL renderer in headless Chrome.
  test.setTimeout(240_000)
  const exhibits = page.locator('[data-exhibit]')
  await expect(exhibits).toHaveCount(portfolio.projects.length)
  for (const item of await exhibits.all()) {
    await item.scrollIntoViewIfNeeded()
    const title = await item.locator('.projectTitle').innerText()
    if (await item.locator('canvas').count()) {
      await expect(item.locator('.exhibit-art')).toHaveAttribute('data-ready', '')
    } else if (await item.locator('video[data-src]').count()) {
      await expect(item.locator('video[data-src]')).toHaveAttribute('data-ready', 'true')
    } else {
      await expect(item.locator('.screens img')).toHaveCount(2)
    }
    await item.locator('button').click()
    const dialog = page.getByRole('dialog', { name: title })
    await expect(dialog).toBeVisible()
    if (await dialog.locator('.site-tour').count()) {
      await expect(dialog.getByRole('link', { name: /live demo/i })).toHaveAttribute('href', /^https:\/\/muhsin48ahmed\.github\.io\//)
      await dialog.locator('.site-controls button').last().click()
      const preview = dialog.locator('.site-frames img').last()
      await expect(preview).toHaveAttribute('aria-hidden', 'false')
      await expect.poll(() => preview.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBe(1200)
    }
    await page.keyboard.press('Escape')
  }
})
