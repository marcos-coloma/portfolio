import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const paths = [
  '/',
  '/projects',
  '/projects/web2-api',
  '/projects/realtime-collaboration',
  '/projects/missing',
  '/unknown',
]
test('direct routes, headings, reloads and local assets', async ({ page }) => {
  const issues: string[] = []
  page.on('pageerror', (error) => issues.push(error.message))
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) issues.push(message.text())
  })
  page.on('response', (response) => {
    if (response.status() >= 400) issues.push(response.url())
  })
  page.on('request', (request) => {
    if (!request.url().startsWith('http://127.0.0.1:4173/')) issues.push(request.url())
  })
  for (const path of paths) {
    await page.goto(path)
    await expect(page.locator('h1')).toHaveCount(1)
    const title = await page.title()
    await page.reload()
    await expect(page).toHaveTitle(title)
    if (path.includes('missing') || path === '/unknown')
      await expect(page.locator('h1')).toHaveText('Página no encontrada')
    else await expect(page.locator('h1')).not.toHaveText('Página no encontrada')
  }
  expect(issues).toEqual([])
})
test('the hero fills the first screen and navigation appears while scrolling to projects', async ({
  page,
}) => {
  await page.goto('/')
  const header = page.locator('header')
  const hero = page.locator('#inicio')
  await page.evaluate(() => document.fonts.ready)
  await expect(header).toBeHidden()
  await expect(page.getByRole('button', { name: /ES\/EN/ })).toBeInViewport()
  await expect(hero.locator('a,button')).toHaveCount(1)
  await expect(hero.getByRole('link', { name: 'Continuar a Proyectos' })).toBeInViewport()
  await page.evaluate(() => window.scrollTo(0, innerHeight * 0.4))
  await expect(header).toBeHidden()
  await page.evaluate(() => window.scrollTo(0, innerHeight * 0.9))
  await expect(header).toBeVisible()
  await header.getByRole('link', { name: 'Inicio', exact: true }).click()
  await expect(header).toBeHidden()
  await expect(hero.locator('h1')).toBeInViewport()
  await expect(page.locator('#proyectos')).not.toBeInViewport()
  await page.goto('/projects')
  await expect(header).toBeVisible()
})
test('anchors, catalog, history, language persistence and return from detail', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Experiencia', { exact: true })).toHaveCount(0)
  await page.locator('#inicio a[href="/#proyectos"]').click()
  await expect(page.locator('#proyectos')).toBeFocused()
  await expect(page.locator('nav [aria-current]')).toHaveText('Proyectos')
  const scroll = await page.evaluate(() => scrollY)
  await page.getByRole('link', { name: 'Ver todos' }).click()
  await expect(page).toHaveURL(/\/projects$/)
  await page.goBack()
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(scroll, 0)
  await page.locator('a[href="/projects/realtime-collaboration"]').click()
  await page.getByRole('button', { name: /Idioma/ }).click()
  await expect(page).toHaveURL(/realtime-collaboration$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Technical decisions' })).toBeVisible()
  await page.getByRole('link', { name: 'Skills' }).click()
  await expect(page.locator('#conocimientos')).toBeFocused()
  await expect(page.locator('nav [aria-current]')).toHaveText('Skills')
  await page.getByRole('link', { name: 'Contact', exact: true }).click()
  await expect(page.locator('nav [aria-current]')).toHaveText('Contact')
  await expect(page.locator('#contacto a[href*="github.com"]')).toBeVisible()
  await expect(page.locator('#contacto a[href*="linkedin.com"]')).toBeVisible()
})
test('mobile keyboard menu, skip link, reduced motion and escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByText('Saltar al contenido')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await expect(page.locator('header')).toBeHidden()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Continuar a Proyectos' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#proyectos')).toBeFocused()
  const menu = page.getByRole('button', { name: 'Menú' })
  await menu.focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.locator('nav a').first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await expect(page.locator('nav')).toBeHidden()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.locator('#proyectos')).toBeFocused()
  await expect(page.locator('nav')).toBeHidden()
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
})
test('sections enter once and the closing landscape is decorative', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.locator('#inicio a').click()
  await expect(page.locator('#proyectos')).toHaveAttribute('data-entered', 'true')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(page.locator('#contacto')).toHaveAttribute('data-entered', 'true')
  await expect(page.locator('#contacto + canvas[aria-hidden=true]')).toBeInViewport()
  await expect(page.locator('#proyectos')).toHaveAttribute('data-entered', 'true')
})
test('animated scene pauses off screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.locator('[data-ready=true]')).toHaveCount(1)
  await expect
    .poll(() =>
      page.evaluate(() => document.getAnimations().some((a) => a.playState === 'running')),
    )
    .toBe(true)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect
    .poll(() =>
      page
        .locator('#inicio')
        .evaluate((hero) =>
          hero.getAnimations({ subtree: true }).every((a) => a.playState === 'paused'),
        ),
    )
    .toBe(true)
})
test('fallback without canvas or storage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null })
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked')
      },
    })
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Marcos Coloma' })).toBeVisible()
  await expect(page.locator('[data-ready]')).toHaveCount(0)
  await page.getByRole('button', { name: /Idioma/ }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})
for (const [width, height] of [
  [320, 640],
  [375, 667],
  [390, 844],
  [393, 852],
  [430, 932],
  [667, 375],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1440, 900],
  [1903, 985],
  [1920, 1080],
]) {
  test('layout at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height })
    for (const path of paths.slice(0, 5)) {
      await page.goto(path)
      for (const lang of ['es', 'en']) {
        await expect(page.locator('html')).toHaveAttribute('lang', lang)
        await page.evaluate(() => document.fonts.ready)
        if (path === '/') {
          expect(
            await page.locator('#inicio').evaluate((el) => el.clientHeight),
          ).toBeGreaterThanOrEqual(height)
          await expect(page.locator('#proyectos')).not.toBeInViewport()
          await expect(page.locator('#inicio .button')).toHaveCount(0)
          const interests = page.locator('#inicio li')
          await expect(interests).toHaveCount(3)
          const row = await interests.evaluateAll((items) =>
            items.map((item) => item.getBoundingClientRect().top),
          )
          expect(new Set(row).size).toBe(1)
          await expect(page.locator('#inicio li p:visible')).toHaveCount(width <= 760 ? 0 : 3)
          if (width <= 760) {
            await expect(page.locator('#inicio li h2:visible')).toHaveCount(3)
            const scene = page.locator('#inicio canvas').first()
            await expect(scene).toHaveCSS('position', 'absolute')
            const bounds = await scene.boundingBox()
            expect(bounds!.y).toBe(0)
            expect(bounds!.height).toBeLessThan(row[0] + 5)
          }
        }
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
        expect(overflow, path + ' ' + lang).toBe(false)
        const cards = page.locator('a[href^="/projects/"]')
        for (const card of await cards.all()) {
          expect(
            await card.evaluate((el) => el.scrollHeight <= el.clientHeight + 1),
            path + ' ' + lang,
          ).toBe(true)
        }
        await page.getByRole('button', { name: /ES\/EN/ }).click()
      }
    }
  })
}
test('mobile accessibility with the English navigation open', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: /Idioma/ }).click()
  await page.getByRole('link', { name: 'Continue to Projects' }).click()
  await page.getByRole('button', { name: 'Menu' }).click()
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
})
test('automated WCAG checks on each view', async ({ page }) => {
  for (const path of paths.slice(0, 5)) {
    await page.goto(path)
    await page.waitForSelector('h1')
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect
      .soft(
        results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        path,
      )
      .toEqual([])
  }
})
