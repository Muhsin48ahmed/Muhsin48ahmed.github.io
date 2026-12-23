import { test, expect } from './fixtures'

test('native pointer, role shortlists and milestone links', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-cursor]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Recruiter view' }).click()
  const brief = page.locator('.brief')
  for (const [role, project] of [
    ['Data science', 'Nairobi'],
    ['Creative web', 'Aurelia'],
    ['Full-stack', 'E-Government'],
  ] as const) {
    await brief.getByRole('button', { name: role, exact: true }).click()
    await expect(brief.locator('.brief-link')).toHaveCount(3)
    await expect(brief.locator('.brief-link').first()).toContainText(project)
  }
  await expect(brief.locator('a[download]')).toHaveAttribute('href', '/resume.pdf')
  await page.keyboard.press('Escape')
  await page.locator('.milestone').first().locator('.related-work').click()
  await expect(page).toHaveURL(/#work-civic$/)
})

for (const id of ['aero', 'strata']) {
  test(id + ' opens the working app recording and still offers a model', async ({ page }) => {
    await page.goto('/#work-' + id)
    const item = page.locator('#work-' + id)
    await item.evaluate(el=>el.scrollIntoView({block:'center'}))
    await expect(item.locator('video[data-src]')).toHaveAttribute('data-ready', 'true')
    await expect(page.locator('.site-header')).toHaveAttribute('data-project', id)
    await item.locator('.card').click()
    await expect(page.locator('.project-player')).toHaveAttribute('src', new RegExp(id + '-demo'))
    await page.locator('.inspector').getByRole('button', { name: 'Model', exact: true }).click()
    await expect(page.locator('.model-stage canvas')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(item.locator('.card')).toBeFocused()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(item.locator('video')).toHaveCount(0)
    await expect(item.locator('.poster')).toBeVisible()
  })
}
