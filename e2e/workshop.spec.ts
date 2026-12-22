import { expect, test } from './fixtures'

test('visitor paths lead to the interactive experiments and the project notes', async ({ page }) => {
  await page.goto('/')
  await page.getByText('Choose a path ↗').click()
  const guide = page.locator('.guide')
  await guide.getByText('Client', { exact: true }).click()
  await expect(guide.getByText(/Explore online ordering/)).toBeVisible()
  await guide.getByText('Engineer', { exact: true }).click()
  await guide.getByText(/Try the playground/).click()
  const lab = page.locator('#playground')
  await expect(lab).toBeInViewport()
  const initial = await lab.locator('output').innerText()
  await lab.getByText('Rain', { exact: true }).click()
  await expect(lab.locator('output')).not.toHaveText(initial)
  await lab.getByText('Churn detection').click()
  await lab.locator('input').fill('5')
  await expect(lab.locator('output')).toContainText('6 of 6')
  await lab.getByText(/Explore the project/).click()
  await page.getByText('Behind the build').click()
  await expect(page.locator('.build-notes')).toContainText('92.4%')
})

test('landmarks follow the Nairobi model and return to city view', async ({ page }) => {
  await page.goto('/')
  await page.locator('[data-exhibit=rides] .card').click()
  await page.locator('.sky-pin').nth(1).click()
  await expect(page.locator('.landmark')).toContainText('Upper Hill')
  await page.getByText(/Zoom out/).click()
  await expect(page.locator('.landmark')).toHaveCount(0)
})

test('GitHub activity recovers from an unavailable feed', async ({ page }) => {
  let offline = true
  await page.route('https://api.github.com/users/**', (route) => {
    if (offline) return route.fulfill({ status: 403, json: {} })
    return route.fulfill({
      json: route.request().url().includes('repos?')
        ? [{ name: 'demo-code', language: 'Go', pushed_at: new Date().toISOString() }]
        : [{ created_at: new Date().toISOString() }],
    })
  })
  await page.goto('/')
  const panel = page.locator('#activity')
  await panel.scrollIntoViewIfNeeded()
  await expect(panel.getByText('Selected repositories')).toBeVisible()
  offline = false
  await panel.getByText('Retry').click()
  await expect(panel).toContainText('demo-code')
  await expect(panel).toContainText('1 public event')
})
