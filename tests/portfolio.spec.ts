import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const paths = [
  '/',
  '/projects',
  '/projects/web2-api',
  '/projects/realtime-collaboration',
  '/projects/minimars',
  '/projects/expense-tracker',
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
test('featured projects identify collaborations and open by keyboard', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const projects = page.locator('#proyectos')
  const mars = projects.getByRole('link', { name: /MiniMars/ })
  const expenses = projects.getByRole('link', { name: /ExpenseTracker/ })
  const voting = projects.getByRole('link', { name: 'Realtime Collaboration' })
  await expect(projects.locator('h3')).toHaveText([
    'Kinesiología',
    'MiniMars',
    'Realtime Collaboration',
    'ExpenseTracker',
  ])
  await expect(projects.getByText('Proyecto colaborativo', { exact: true })).toHaveCount(3)
  await expect(projects.locator('#project-kinesiologia')).toContainText('Próximamente')
  await expect(
    projects.locator('#project-kinesiologia :is(a,img), a#project-kinesiologia, #project-web2-api'),
  ).toHaveCount(0)
  await expect(mars).toHaveAccessibleName(/NASA Space Apps Challenge/)
  await expect(voting).toHaveAccessibleName(/WebSocket.*ranking.*SSE/)
  await page.getByRole('button', { name: /ES\/EN/ }).click()
  await expect(mars).toHaveAccessibleName(/Team project.*Curiosity/)
  await expect(expenses).toHaveAccessibleName(/Team project.*expenses/)
  await expect(voting).toHaveAccessibleName(/WebSocket.*ranking.*SSE/)
  for (const link of [mars, voting, expenses]) {
    const image = link.locator('img')
    await expect(image).toHaveAttribute('alt', '')
    await expect(image).toHaveAttribute('src', /\.webp$/)
    await image.evaluate((img: HTMLImageElement) => img.decode())
  }
  await mars.hover()
  await expect(mars.locator('img')).toHaveCSS('filter', 'none')
  await expect(voting.locator('img')).toHaveCSS('filter', /brightness\(0\./)
  await page.locator('#inicio a').click()
  await expect(projects).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(projects.getByRole('link', { name: 'View all' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(mars).toBeFocused()
  await expect(mars.locator('img')).toHaveCSS('filter', 'none')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/projects/minimars')
  await page.goBack()
  await expect(mars).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(voting).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/projects\/realtime-collaboration$/)
})
test('project cards restore home focus and scroll through browser history', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.getByText('Experiencia', { exact: true })).toHaveCount(0)
  await page.locator('#inicio a[href="/#proyectos"]').click()
  await expect(page.locator('#proyectos')).toBeFocused()
  await expect(page.locator('nav [aria-current]')).toHaveText('Proyectos')
  const projects = page.locator('#proyectos')
  await expect(projects).toHaveAttribute('data-entered', 'true')
  await expect(projects.getByRole('heading', { level: 2 })).toHaveText('Proyectos destacados')
  await expect(projects.getByRole('link', { name: 'Ver todos' })).toHaveAttribute(
    'href',
    '/projects',
  )
  const card = projects.locator('#project-minimars')
  const scroll = await page.evaluate(() => scrollY)
  await card.click()
  await expect(page).toHaveURL('/projects/minimars')
  await expect(page.locator('main')).toBeFocused()
  await page.goBack()
  await expect(card).toBeFocused()
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(scroll, 0)
  await page.goForward()
  await page.getByRole('link', { name: 'Volver a proyectos' }).first().click()
  await expect(card).toBeFocused()
  await expect(page).toHaveURL(/\/#proyectos$/)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(scroll, 0)
})
test('catalog avoids duplicate navigation and updates the footer on resize', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1300 })
  await page.goto('/#proyectos')
  await page.getByRole('link', { name: 'Ver todos' }).click()
  await expect(page).toHaveURL('/projects')
  await expect(page.locator('main h2')).toHaveCount(5)
  await expect(page.locator('#project-web2-api')).toHaveAttribute('href', '/projects/web2-api')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Proyectos')
  await expect(page.getByRole('link', { name: 'Volver al inicio' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Inicio', exact: true })).toHaveCount(1)
  const top = page.getByRole('link', { name: 'Volver arriba' })
  await expect(top).toHaveCount(0)
  await page.setViewportSize({ width: 393, height: 550 })
  await expect(top).toBeVisible()
  await top.click()
  await expect(page.locator('main')).toBeFocused()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  await page.setViewportSize({ width: 1440, height: 1300 })
  await expect(top).toHaveCount(0)
})
test('return from a catalog detail preserves keyboard focus and scroll after going to the top', async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 640 })
  await page.goto('/projects')
  const card = page.locator('a[href="/projects/realtime-collaboration"]')
  await card.focus()
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  const scroll = await page.evaluate(() => scrollY)
  expect(scroll).toBeGreaterThan(0)
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await page.getByRole('link', { name: 'Volver arriba' }).click()
  await expect(page.locator('main')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Volver al catálogo' }).first()).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/projects$/)
  await expect(card).toBeFocused()
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(scroll, 0)
})
test('direct project links have a safe catalog destination without history', async ({ page }) => {
  await page.goto('/projects/web2-api')
  await page.getByRole('link', { name: /Siguiente proyecto/ }).click()
  await expect(page).toHaveURL('/projects/minimars')
  await page.getByRole('link', { name: 'Ver catálogo' }).last().click()
  await expect(page).toHaveURL(/\/projects$/)
  await expect(page.locator('main')).toBeFocused()
})
test('details lead with the main decision and group tools in both languages', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 })
  for (const [slug, repo, decision] of [
    ['web2-api', 'web2-tp2', /ambas listas|both lists/i],
    ['realtime-collaboration', 'realtime-collaboration', /WebSocket.*SSE/],
  ] as const) {
    await page.goto('/projects/' + slug)
    const article = page.locator('article')
    for (const lang of ['es', 'en']) {
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await page.evaluate(() => document.fonts.ready)
      const lead = article.locator('h2').first()
      await expect(lead).toHaveText(decision)
      await expect(lead).toBeInViewport({ ratio: 1 })
      await expect(article.locator('section p').first()).toBeInViewport({ ratio: 1 })
      const levels = await article
        .getByRole('heading')
        .evaluateAll((headings) => headings.map((h) => Number(h.tagName.slice(1))))
      expect(levels[0]).toBe(1)
      expect(levels.slice(1).every((level, i) => level > 1 && level <= levels[i] + 1)).toBe(true)
      await expect(article.locator('dt')).toHaveCount(4)
      await expect(article.getByRole('link', { name: /repo/i })).toHaveAttribute(
        'href',
        'https://github.com/marcos-coloma/' + repo,
      )
      await expect(article.getByRole('link', { name: /demo/i })).toHaveCount(0)
      await page.getByRole('button', { name: /ES\/EN/ }).click()
    }
  }
})
for (const [slug, server, incoming, outgoing] of [
  ['web2-api', 'Spring Boot', 'HTTP', 'JPA'],
  ['realtime-collaboration', 'Node.js / Express', 'WebSocket', 'SSE'],
] as const) {
  test('architecture keeps one server and explains each channel in ' + slug, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/projects/' + slug)
    const figure = page.getByRole('figure')
    const labels = figure.locator('[data-channel] span')
    await expect(figure.getByText(server, { exact: true })).toHaveCount(1)
    await expect(labels).toHaveText([incoming, outgoing, 'HTTP'])
    const directions = await figure
      .locator('[data-channel]')
      .evaluateAll((channels) =>
        channels.map((channel) => channel.getAttribute('data-two-way') === 'true'),
      )
    expect(directions).toEqual([incoming === 'WebSocket', false, true])
    for (const language of ['es', 'en']) {
      await expect(figure).toHaveAccessibleName(language === 'es' ? 'Flujo de datos' : 'Data flow')
      const descriptions = figure.getByRole('listitem')
      await expect(descriptions).toHaveCount(3)
      await expect(descriptions.nth(0)).toContainText(incoming)
      await expect(descriptions.nth(1)).toContainText(outgoing)
      await expect(descriptions.nth(2)).toContainText('DummyJSON')
      await page.evaluate(() => document.fonts.ready)
      for (const width of [320, 393, 828, 829, 849, 850, 851, 1440]) {
        await page.setViewportSize({ width, height: 852 })
        const sizes = await labels.evaluateAll((items) =>
          items.map((item) => item.clientHeight / parseFloat(getComputedStyle(item).lineHeight)),
        )
        for (const lines of sizes) expect(lines).toBeCloseTo(1, 1)
        if (width === 393)
          expect(await figure.evaluate((el) => el.getBoundingClientRect().height)).toBeLessThan(440)
      }
      await page.getByRole('button', { name: /ES\/EN/ }).click()
    }
    await page.setViewportSize({ width: 320, height: 640 })
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%'
    })
    await expect(labels.first()).toBeHidden()
    await expect(figure.getByRole('list')).toHaveCSS('position', 'static')
    expect(await figure.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  })
}
for (const list of ['/', '/projects']) {
  test('returning after switching projects restores the card on ' + list, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 393, height: 852 })
    await page.goto(list)
    if (list === '/') {
      await page.locator('#inicio a').click()
      await expect(page.locator('#proyectos')).toBeFocused()
    }
    const card = page.locator('#project-minimars')
    await card.focus()
    const scroll = await page.evaluate(() => scrollY)
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/projects/minimars')
    const next = page.getByRole('link', { name: /Siguiente proyecto/ })
    await next.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/projects/realtime-collaboration')
    await expect(page.locator('main')).toBeFocused()
    await expect(page.locator('h1')).toBeInViewport()
    await page.goBack()
    await expect(page).toHaveURL('/projects/minimars')
    await expect(next).toBeFocused()
    await page.goForward()
    await expect(page).toHaveURL('/projects/realtime-collaboration')
    await page
      .getByRole('link', { name: list === '/' ? 'Volver a proyectos' : 'Volver al catálogo' })
      .first()
      .click()
    await expect(card).toBeFocused()
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(scroll, 0)
  })
}
test('mobile menu anchors and returning from the bottom of a project', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 })
  await page.goto('/')
  await page.locator('#inicio a').click()
  await page.getByRole('button', { name: 'Menú' }).click()
  await page.locator('nav').getByRole('link', { name: 'Proyectos' }).click()
  await expect(page.locator('nav')).toBeHidden()
  const card = page.locator('#project-realtime-collaboration')
  await card.click()
  await page.getByRole('link', { name: 'Volver a proyectos' }).last().click()
  await expect(card).toBeFocused()
  await expect(card).toBeInViewport()
})
test('language persistence and navigation from detail', async ({ page }) => {
  await page.goto('/projects/realtime-collaboration')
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
test('contact links keep profiles, email and calling separate without opening destinations', async ({
  page,
}) => {
  await page.goto('/#contacto')
  const contact = page.locator('#contacto')
  for (const name of ['GitHub', 'LinkedIn']) {
    await expect(contact.getByRole('link', { name })).toHaveAttribute('href', /^https:\/\//)
  }
  const email = contact.locator('a[href^="mailto:"]')
  await expect(contact.getByRole('button', { name: 'Copiar correo' })).toHaveCount(
    await email.count(),
  )
  for (const [language, mail, phone] of [
    ['es', 'Enviar correo', 'Llamar'],
    ['en', 'Send email', 'Call'],
  ]) {
    await expect(page.locator('html')).toHaveAttribute('lang', language)
    for (const link of await email.all()) {
      const address = (await link.getAttribute('href'))!.slice('mailto:'.length)
      await expect(link).toHaveAccessibleName(mail + ' ' + address)
    }
    for (const link of await contact.locator('a[href^="tel:"]').all()) {
      await expect(link).toHaveAccessibleName(new RegExp('^' + phone + ' '))
      const digits = (await link.innerText()).replace(/[^+0-9]/g, '')
      await expect(link).toHaveAttribute('href', 'tel:' + digits)
    }
    await page.getByRole('button', { name: /ES\/EN/ }).click()
  }
})
test('keyboard copy uses just the address and falls back to selectable text', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 393, height: 852 })
  await page.goto('/#contacto')
  const contact = page.locator('#contacto')
  await expect(contact).toBeVisible()
  const email = contact.locator('a[href^="mailto:"]')
  if (!(await email.count())) {
    await expect(contact.getByRole('button')).toHaveCount(0)
    await expect(contact.getByRole('textbox')).toHaveCount(0)
    return
  }
  const address = (await email.getAttribute('href'))!.slice('mailto:'.length)
  // Exercise the browser API without changing the user's clipboard.
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          document.body.dataset.copied = text
        },
      },
    })
  })
  const copy = contact.getByRole('button', { name: 'Copiar correo' })
  await email.focus()
  await page.keyboard.press('Tab')
  await expect(copy).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('body')).toHaveAttribute('data-copied', address)
  const status = contact.getByRole('status')
  await expect(status).toHaveText('Copiado')
  await expect(copy).toBeFocused()
  await expect(status).toBeEmpty()
  await page.getByRole('button', { name: /ES\/EN/ }).click()
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => {
      throw new DOMException('Blocked', 'NotAllowedError')
    }
  })
  await contact.getByRole('button', { name: 'Copy email' }).click()
  const field = contact.getByRole('textbox', { name: 'Email address' })
  await expect(field).toBeFocused()
  await expect(field).toHaveValue(address)
  await expect(field).toHaveAccessibleDescription(/Copy the address/)
  expect(
    await field.evaluate((input: HTMLInputElement) => [input.selectionStart, input.selectionEnd]),
  ).toEqual([0, address.length])
  await expect(status).toBeEmpty()
  await expect(email).toBeVisible()
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await contact.getByRole('button', { name: 'Copy email' }).click()
  await expect(field).toBeFocused()
  await page.locator('footer').getByRole('link', { name: 'Back to top' }).click()
  await expect(page.locator('main')).toBeFocused()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})
test('mobile keyboard menu, skip link, reduced motion and escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const skip = page.getByText('Saltar al contenido')
  await expect(skip).toBeAttached()
  await page.keyboard.press('Tab')
  await expect(skip).toBeFocused()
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
test('rapid section changes keep the targets stable and respect motion changes', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.locator('#inicio a').click()
  const card = page.locator('#proyectos a').first()
  await expect(card).toBeInViewport()
  const start = await card.boundingBox()
  await card.hover()
  await card.focus()
  await expect(card).toBeFocused()
  expect(await card.boundingBox()).toEqual(start)
  for (const id of ['contacto', 'conocimientos', 'sobre-mi', 'proyectos']) {
    await page.locator('nav a[href="/#' + id + '"]').click()
    await expect(page.locator('#' + id)).toBeFocused()
    await expect(page.locator('#' + id + '-title')).toBeInViewport()
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0)
  await page.getByRole('link', { name: 'Inicio', exact: true }).click()
  await expect(page.locator('#inicio')).toBeFocused()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('#inicio [data-visible=true]')).toHaveCount(1)
  expect(
    await page.locator('#inicio').evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0)
})
// Observe actual canvas paints, including draws that don't use CSS animations.
async function trackScene(page: import('@playwright/test').Page) {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    const prototype = CanvasRenderingContext2D.prototype
    const clear = prototype.clearRect
    prototype.clearRect = function (...args) {
      this.canvas.dataset.paints = String(Number(this.canvas.dataset.paints || 0) + 1)
      clear.apply(this, args)
    }
    const ellipse = prototype.ellipse
    prototype.ellipse = function (...args) {
      // An idle node has radius <= 5.6 * 1.08, regardless of how the canvas is scaled.
      if (args[2] * args[3] > 6.1 ** 2) this.canvas.dataset.highlight = 'true'
      ellipse.apply(this, args)
    }
  })
  await page.goto('/')
  await expect(page.locator('#inicio [data-ready=true]')).toHaveCount(1)
}
test('skills distinguish the main focus from future interests in both languages', async ({
  page,
}) => {
  await page.goto('/')
  const section = page.locator('#conocimientos')
  const groups = section.getByRole('heading', { level: 3 })
  const interests = section.locator('[data-group="interests"]')
  const supporting = section.locator('[data-group="supporting"]')
  const about = page.locator('#sobre-mi')
  await expect(groups).toHaveText(['Backend y sistemas', 'Otras competencias', 'Áreas de interés'])
  await expect(supporting).toContainText('Herramientas de IA generativa')
  await expect(supporting).toContainText('Claude · ChatGPT · Codex')
  await expect(supporting).toContainText('Gestión y colaboración')
  await expect(supporting).toContainText('Jira · ClickUp')
  await expect(about).toContainText('Inglés B2')
  await expect(interests.locator('dt')).toHaveText(['Cloud e infraestructura', 'Ciberseguridad'])
  await expect(section).not.toContainText('En formación')
  await expect(page.locator('#inicio')).toContainText('Me especializo en el desarrollo backend')
  await page.getByRole('button', { name: /ES\/EN/ }).click()
  await expect(page.locator('#inicio')).toContainText('I specialize in backend development')
  await expect(groups).toHaveText(['Backend and systems', 'Supporting skills', 'Areas of interest'])
  await expect(supporting).toContainText('Generative AI tools')
  await expect(supporting).toContainText('Project management and collaboration')
  await expect(about).toContainText('English B2')
  await expect(interests.locator('dt')).toHaveText(['Cloud and infrastructure', 'Cybersecurity'])
  await expect(section.getByText('Learning', { exact: true })).toHaveCount(0)
  for (const width of [393, 768, 1440]) {
    await page.setViewportSize({ width, height: 852 })
    await page.evaluate(() => document.fonts.ready)
    const positions = await section
      .locator('dt')
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().top))
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
    expect(positions[0] === positions[1]).toBe(width > 760)
    const [cloud, security] = await interests
      .locator('dt')
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON()))
    if (width > 760) {
      expect(cloud.top).toBe(security.top)
      expect(cloud.left).toBeLessThan(security.left)
    } else {
      expect(cloud.top).toBeLessThan(security.top)
    }
  }
})
test('skill examples return to the original link even after switching projects', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 393, height: 852 })
  await page.goto('/#conocimientos')
  const examples = page.locator('#conocimientos').getByRole('link')
  await expect(examples).toHaveCount(2)
  for (const [index, slug] of ['web2-api', 'realtime-collaboration'].entries()) {
    const link = examples.nth(index)
    await link.focus()
    const scroll = await page.evaluate(() => scrollY)
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/projects/' + slug)
    if (index === 0) {
      await page.getByRole('link', { name: /Siguiente proyecto/ }).click()
      await expect(page).toHaveURL('/projects/minimars')
    }
    const back = page.getByRole('link', { name: 'Volver a conocimientos' }).first()
    await expect(back).toHaveAttribute('href', '/#conocimientos')
    await back.click()
    await expect(link).toBeFocused()
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(scroll, 0)
  }
})
test('content keeps its type hierarchy when text is enlarged in either language', async ({
  page,
}) => {
  await page.goto('/')
  for (const lang of ['es', 'en']) {
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    for (const width of [320, 393, 480, 760, 768, 1440]) {
      await page.setViewportSize({ width, height: 852 })
      for (const scale of ['100%', '200%']) {
        const sizes = await page.evaluate(async (scale) => {
          document.documentElement.style.fontSize = scale
          await document.fonts.ready
          const size = (selector: string) =>
            parseFloat(getComputedStyle(document.querySelector(selector)!).fontSize)
          return {
            section: size('#conocimientos h2'),
            group: size('#conocimientos h3'),
            category: size('#conocimientos dt'),
            body: size('#conocimientos dd'),
            project: size('#proyectos h3'),
            description: size('#proyectos a p'),
            overflow: document.documentElement.scrollWidth > innerWidth,
          }
        }, scale)
        const context = [lang, width, scale].join(' ')
        expect(sizes.section, context).toBeGreaterThan(sizes.group)
        expect(sizes.group, context).toBeGreaterThan(sizes.category)
        expect(sizes.category, context).toBeGreaterThan(sizes.body)
        expect(sizes.project, context).toBe(sizes.category)
        expect(sizes.description, context).toBe(sizes.body)
        expect(sizes.overflow, context).toBe(false)
      }
    }
    await page.getByRole('button', { name: /ES\/EN/ }).click()
  }
})
test('catalog and project details reflow at double text size', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const path of paths.slice(1, 6)) {
    await page.goto(path)
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%'
    })
    for (const lang of ['es', 'en']) {
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await page.evaluate(() => document.fonts.ready)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path + ' ' + lang,
      ).toBeLessThanOrEqual(320)
      await page.getByRole('button', { name: /ES\/EN/ }).click()
    }
  }
})
for (const [width, height] of [
  [1440, 900],
  [1920, 1080],
  [393, 852],
]) {
  test(`hero canvases pause behind the header and resume on return at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await trackScene(page)
    const scene = page.locator('#inicio [data-ready=true]')
    const paints = () =>
      scene
        .locator('canvas')
        .evaluateAll((canvases) =>
          canvases.map((canvas) => Number(canvas.getAttribute('data-paints'))),
        )
    const ambient = page.locator('#proyectos canvas')
    const projectPaints = () => ambient.evaluate((el) => Number(el.getAttribute('data-paints')))
    async function expectPaused() {
      await expect(scene).toHaveAttribute('data-visible', 'false')
      const before = await paints()
      // Wait for independent background draws to rule out a stalled animation loop.
      const start = await projectPaints()
      await expect.poll(projectPaints).toBeGreaterThan(start + 3)
      expect(await paints()).toEqual(before)
    }
    async function expectPlaying() {
      const before = await paints()
      await expect.poll(async () => (await paints()).every((n, i) => n > before[i] + 1)).toBe(true)
    }
    await expectPlaying()
    await page.locator('#inicio a').click()
    await expect(page.locator('header')).toBeVisible()
    await expectPaused()

    // Exercise both sides of the coverage boundary without following an anchor.
    const bottom = await scene.evaluate((el) => el.getBoundingClientRect().bottom + scrollY)
    const header = await page.locator('header').evaluate((el) => el.getBoundingClientRect().height)
    await page.evaluate((top) => scrollTo(0, top), bottom - header - 36)
    await expectPlaying()
    await page.evaluate((top) => scrollTo(0, top), Math.ceil(bottom - header))
    await expectPaused()
    await page.getByRole('link', { name: 'Inicio', exact: true }).click()
    await expectPlaying()
  })
}
test('the network reacts to proximity and all canvases pause off screen or with reduced motion', async ({
  page,
}) => {
  await trackScene(page)
  const network = page.locator('#inicio canvas').last()
  const paints = () => network.evaluate((el) => Number(el.getAttribute('data-paints')))
  await expect.poll(paints).toBeGreaterThan(2)
  await page.mouse.move(1051, 411)
  await expect(network).toHaveAttribute('data-highlight', 'true')
  await page.evaluate(() =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
  )
  await expect(page.locator('#inicio [data-visible=false]')).toHaveCount(1)
  const stopped = await paints()
  const closing = page.locator('#contacto + canvas')
  await expect
    .poll(async () => Number(await closing.getAttribute('data-paints')))
    .toBeGreaterThan(4)
  expect(await paints()).toBe(stopped)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect.poll(paints).toBeGreaterThan(stopped)
  const still = await paints()
  await page.mouse.click(1000, 405)
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  )
  expect(await paints()).toBe(still)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect.poll(paints).toBeGreaterThan(still + 2)
})
test('Neural Overload holds the hero in view until Escape restores scrolling', async ({ page }) => {
  await trackScene(page)
  const hero = page.locator('#inicio')
  await expect(hero.locator('[data-visible=true]')).toHaveCount(1)
  await page.mouse.click(1051, 411, { clickCount: 4 })
  await page.mouse.wheel(0, 120)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
  const offset = await page.evaluate(() => scrollY)
  await page.mouse.click(1051, 411 - offset, { clickCount: 14 })
  await expect(page.locator('html')).toHaveCSS('overflow-y', 'hidden')
  await page.mouse.wheel(0, 500)
  await page.keyboard.press('PageDown')
  await expect(hero).toHaveAttribute('data-overload', 'critical')
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await page.keyboard.press('Escape')
  await expect(hero).not.toHaveAttribute('data-overload')
  await expect(hero).not.toHaveAttribute('data-charged')
  await page.mouse.wheel(0, 500)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
})
test('Neural Overload runs once, restores the hero and respects reduced motion', async ({
  page,
}) => {
  await page.clock.install()
  const discoveries: Promise<unknown[]>[] = []
  page.on('console', (message) => {
    if (message.text().includes('[MC-01] Neural Overload')) {
      discoveries.push(Promise.all(message.args().map((arg) => arg.jsonValue())))
    }
  })
  await trackScene(page)
  const hero = page.locator('#inicio')
  const name = hero.getByRole('heading', { name: 'Marcos Coloma' })
  const palette = () =>
    hero.evaluate((el) => [
      getComputedStyle(el, '::after').content,
      getComputedStyle(el.querySelector('h1 > span:last-child')!).backgroundImage,
      getComputedStyle(el.querySelector('p:last-of-type')!).borderLeftColor,
    ])
  const initial = await palette()
  const role = hero.getByText('Software Developer', { exact: true })
  const pulse = () => page.mouse.click(1051, 411, { clickCount: 14 })
  await expect(hero.locator('[data-visible=true]')).toHaveCount(1)
  await name.locator('span').last().click({ clickCount: 14 })
  await expect(hero).not.toHaveAttribute('data-overload')
  await page.mouse.click(720, 260, { clickCount: 14 })
  await page.mouse.click(1180, 810, { clickCount: 14 })
  await expect(hero).not.toHaveAttribute('data-overload')
  await page.mouse.click(1051, 411, { clickCount: 2 })
  await expect(hero).not.toHaveAttribute('data-overload')
  await expect(hero).not.toHaveAttribute('data-charged')
  await page.mouse.click(1051, 411, { clickCount: 4 })
  await expect(hero).toHaveAttribute('data-charged', '')
  await expect(hero).not.toHaveAttribute('data-overload')
  await pulse()
  await expect(hero).toHaveAttribute('data-overload', 'burst')
  await expect(name.locator('[data-noise]')).toHaveAttribute('aria-hidden', 'true')
  await expect(hero.getByText('System Overload', { exact: true })).toBeVisible()
  await expect(role).toHaveCSS('opacity', '0')
  await expect(hero).toHaveAttribute('data-overload', 'critical')
  await expect(hero.locator('[data-noise][aria-hidden=true]')).toHaveCount(3)
  await expect(hero.locator('p').last().locator('[data-noise]')).toHaveAttribute(
    'data-noise',
    /backend/,
  )
  const hot = await palette()
  expect(hot.every((value, i) => value !== initial[i])).toBe(true)
  await expect(role).toHaveCSS('opacity', '1')
  await expect(hero.getByText('Capacidad neuronal superada.')).toBeVisible()
  await expect(hero).toHaveAttribute('data-overload', 'recovery', { timeout: 7500 })
  await expect(hero.locator('[data-noise]')).toHaveCount(3)
  await expect(page.locator('html')).toHaveCSS('overflow-y', 'hidden')
  await expect.poll(palette).not.toEqual(hot)
  await expect(hero).not.toHaveAttribute('data-overload')
  await expect(hero.locator('[data-noise]')).toHaveCount(0)
  await expect(page.locator('html')).not.toHaveCSS('overflow-y', 'hidden')
  expect(await palette()).toEqual(initial)
  await pulse()
  await expect(hero).not.toHaveAttribute('data-overload')
  await page.clock.fastForward(11000)
  await pulse()
  await expect(hero).toHaveAttribute('data-overload', 'collapse')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(hero).not.toHaveAttribute('data-overload')
  await expect(page.locator('html')).not.toHaveCSS('overflow-y', 'hidden')
  await expect(hero).not.toHaveAttribute('data-charged')
  expect(await palette()).toEqual(initial)
  await page.clock.fastForward(20000)
  await pulse()
  await expect(hero).not.toHaveAttribute('data-overload')
  expect(discoveries).toHaveLength(1)
  expect(await discoveries[0]).toEqual([
    '%c[MC-01] Neural Overload%c\nCritical energy threshold exceeded.',
    expect.stringContaining('background:#151a28;color:#dce5fa'),
    expect.stringContaining('background:#151a28;color:#b4c6f0'),
  ])
})
test.describe('touch interaction', () => {
  test.use({ hasTouch: true, viewport: { width: 393, height: 852 } })
  test('rotation keeps the selected section and its menu accessible', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const portrait = { width: 393, height: 852 }
    const landscape = { width: 852, height: 393 }
    await page.setViewportSize(landscape)
    const cue = page.locator('#inicio a')
    await expect(cue).toBeInViewport({ ratio: 1 })
    await cue.tap()
    const projects = page.locator('#proyectos')
    await expect(projects).toBeFocused()
    const trigger = page.locator('button[aria-controls="main-nav"]')
    const links = page.locator('#main-nav a')
    await trigger.tap()
    for (const size of [landscape, portrait, landscape]) {
      await page.setViewportSize(size)
      await expect
        .poll(() =>
          projects.evaluate((el) =>
            Math.abs(
              el.getBoundingClientRect().top - parseFloat(getComputedStyle(el).scrollMarginTop),
            ),
          ),
        )
        .toBeLessThanOrEqual(1)
      await expect(trigger).toHaveAttribute('aria-expanded', 'true')
      await expect(links).toHaveCount(4)
      for (const link of await links.all()) await expect(link).toBeInViewport({ ratio: 1 })
      const rows = await links.evaluateAll((items) =>
        items.map((el) => el.getBoundingClientRect().top),
      )
      expect(new Set(rows).size).toBe(size === portrait ? 4 : 2)
    }
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
    await expect(page.locator('#main-nav')).toBeHidden()
    await trigger.tap()
    await links.last().tap()
    await expect(page.locator('#contacto')).toBeFocused()
  })
  test('tapping featured screenshots opens their full or provisional details', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.locator('#inicio a').tap()
    await expect(page.locator('#proyectos')).toBeFocused()
    for (const slug of ['minimars', 'realtime-collaboration', 'expense-tracker']) {
      const card = page.locator('#project-' + slug)
      await card.locator('img').tap()
      await expect(page).toHaveURL('/projects/' + slug)
      if (slug === 'realtime-collaboration') {
        await expect(page.locator('article section img').first()).toHaveAttribute(
          'src',
          /^(data:image\/svg\+xml|.*\.svg$)/,
        )
      } else {
        await expect(page.locator('article img')).toHaveAttribute('src', /\.webp$/)
        await expect(page.getByText('Ficha técnica en preparación')).toBeVisible()
        const repo = slug === 'minimars' ? 'miniMars-SpaceApp' : 'ExpenseTracker'
        await expect(page.getByRole('link', { name: 'Ver repositorio' })).toHaveAttribute(
          'href',
          'https://github.com/FabianDev033/' + repo,
        )
      }
      await page.goBack()
      await expect(card).toBeFocused()
    }
  })
  test('a tap sends light to nearby nodes and keeps normal navigation', async ({ page }) => {
    await trackScene(page)
    const network = page.locator('#inicio canvas').last()
    await page.touchscreen.tap(310, 162)
    await expect(network).toHaveAttribute('data-highlight', 'true')
    await page.locator('#inicio a').tap()
    await expect(page.locator('#proyectos')).toBeFocused()
    await expect
      .poll(async () => Number(await page.locator('#proyectos canvas').getAttribute('data-paints')))
      .toBeGreaterThan(3)
  })
  test('rapid taps trigger the overload, and leaving the hero cancels it', async ({ page }) => {
    await trackScene(page)
    const hero = page.locator('#inicio')
    await expect(hero.locator('[data-visible=true]')).toHaveCount(1)
    await page.getByRole('button', { name: /ES\/EN/ }).click()
    for (let i = 0; i < 14; i++) await page.touchscreen.tap(75, 215)
    await expect(hero).not.toHaveAttribute('data-overload')
    for (let i = 0; i < 14; i++) await page.touchscreen.tap(260, 600)
    await expect(hero.getByText('Neural capacity exceeded.')).toBeVisible()
    await expect(hero).toHaveAttribute('data-charged', '')
    await expect(hero).toHaveCSS('touch-action', 'pinch-zoom')
    await hero.getByRole('link').tap()
    await expect(page.locator('#proyectos')).toBeFocused()
    await expect(hero).not.toHaveAttribute('data-overload')
    await expect(hero).not.toHaveAttribute('data-charged')
    await expect(page.locator('html')).not.toHaveCSS('overflow-y', 'hidden')
  })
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
  [568, 320],
  [667, 375],
  [768, 1024],
  [844, 390],
  [1024, 768],
  [1366, 768],
  [1440, 900],
  [1903, 985],
  [1920, 1080],
]) {
  test('layout at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height })
    for (const path of paths.slice(0, 7)) {
      await page.goto(path)
      for (const lang of ['es', 'en']) {
        await expect(page.locator('html')).toHaveAttribute('lang', lang)
        await page.evaluate(() => document.fonts.ready)
        if (path === '/') {
          const hero = page.locator('#inicio')
          await expect(hero.locator('ul, li, .button')).toHaveCount(0)
          await expect(page.locator('#proyectos')).not.toBeInViewport()
          const frames = await page.locator('#proyectos img').evaluateAll((images) =>
            images.map((image) => ({
              width: image.clientWidth,
              height: image.clientHeight,
              fit: getComputedStyle(image).objectFit,
            })),
          )
          expect(frames).toHaveLength(3)
          expect(frames[0].fit).toBe('contain')
          expect(frames[0]).toEqual(frames[1])
          expect(frames[0]).toEqual(frames[2])
          expect(await hero.evaluate((el) => el.clientHeight)).toBe(height)
          const cue = hero.getByRole('link')
          await expect(cue).toBeInViewport({ ratio: 1 })
          const intro = await hero.locator('p').last().boundingBox()
          const arrow = await cue.boundingBox()
          expect(intro!.y + intro!.height).toBeLessThan(arrow!.y)
          const scene = hero.locator('canvas').first()
          await expect(scene).toBeInViewport()
          if (width <= 760 || width > height) {
            const bounds = await scene.boundingBox()
            expect(bounds!.y).toBe(0)
            expect(bounds!.height).toBe(height)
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
  for (const path of paths.slice(0, 7)) {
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
