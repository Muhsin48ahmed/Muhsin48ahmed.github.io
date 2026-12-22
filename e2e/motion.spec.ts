import { test, expect } from './fixtures'

test('career route follows scroll in both directions and respects reduced motion', async ({ page }) => {
  await page.goto('/')
  const route = page.locator('.route-trace')
  const draw = () => route.evaluate((path) => parseFloat(getComputedStyle(path).strokeDashoffset))
  const position = async (fraction: number) => {
    await page.locator('.map').evaluate((map, progress) => {
      const { top, height } = map.getBoundingClientRect()
      window.scrollBy(0, top - innerHeight + Math.min(height, innerHeight) * progress)
    }, fraction)
  }
  await position(0.86)
  await expect.poll(draw).toBeLessThan(0.1)
  await position(0.35)
  await expect.poll(draw).toBeGreaterThan(0.45)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(draw).toEqual(0)
  await expect(page.locator('#hero figure')).toHaveCSS('animation-name', 'none')
})

test('portrait docks, expands and retraces its path without duplicating the photo', async ({ page }) => {
  await page.goto('/')
  const layer = page.locator('.travelling-portrait')
  const hero = page.locator('.hero-byline img')
  const portrait = page.locator('#about .portrait')
  await expect(hero).toHaveCSS('opacity', '1')
  await page.locator('#projects').evaluate((el) => el.scrollIntoView())
  await expect(page.locator('html')).toHaveAttribute('data-portrait', 'docked')
  const small = (await layer.boundingBox())!
  expect(small.width).toBeLessThan(40)
  const depth = () =>
    layer.evaluate((el) => {
      const frame = new DOMMatrix(getComputedStyle(el).transform)
      const photo = new DOMMatrix(getComputedStyle(el.querySelector('img')!).transform)
      return { tilt: Math.abs(frame.m13), drift: photo.m42 }
    })
  expect(await depth()).toEqual({ tilt: 0, drift: 0 })
  const move = async (fraction: number) =>
    page
      .locator('#about')
      .evaluate((el, f) => scrollBy(0, el.getBoundingClientRect().top - innerHeight * f), fraction)
  await move(0.26)
  await expect(page.locator('html')).toHaveAttribute('data-portrait', 'arriving')
  const mid = (await layer.boundingBox())!
  const expanding = await depth()
  expect(expanding.tilt).toBeGreaterThan(0.05)
  expect(expanding.drift).toBeLessThan(-1)
  expect(mid.width).toBeGreaterThan(small.width)
  expect(mid.width).toBeLessThan((await portrait.boundingBox())!.width)
  await expect(portrait).toHaveCSS('opacity', '0')
  await move(0)
  await expect(layer).toBeHidden()
  await expect(portrait).toHaveCSS('opacity', '1')
  await move(0.26)
  await expect(layer).toBeVisible()
  expect((await depth()).tilt).toBeCloseTo(expanding.tilt, 2)
  expect((await depth()).drift).toBeCloseTo(expanding.drift, 0)
  expect(Math.abs((await layer.boundingBox())!.width - mid.width)).toBeLessThan(3)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(layer).toHaveCount(0)
  await expect(hero).toHaveCSS('opacity', '1')
  await expect(portrait).toHaveCSS('opacity', '1')
})

test('landed portrait follows the cursor and resets on exit', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Requires a hovering pointer')
  await page.goto('/')
  await page.locator('#about').evaluate((el) => el.scrollIntoView())
  const frame = page.locator('.portrait-frame')
  const portrait = page.locator('#about .portrait')
  await expect(portrait).toHaveCSS('opacity', '1')
  const box = (await portrait.boundingBox())!
  const move = (x: number) => page.mouse.move(box.x + box.width * x, box.y + box.height * 0.35)
  const tilt = () => frame.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m31)
  const light = () => frame.evaluate((el) => getComputedStyle(el, '::after').opacity)
  await move(0.8)
  await expect.poll(tilt).toBeGreaterThan(0.03)
  await expect.poll(light).toBe('1')
  await move(0.2)
  await expect.poll(tilt).toBeLessThan(-0.03)
  await page.mouse.move(0, 0)
  await expect(frame).toHaveCSS('transform', 'none')
  await expect.poll(light).toBe('0')
  await move(0.8)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(frame).toHaveCSS('transform', 'none')
})
