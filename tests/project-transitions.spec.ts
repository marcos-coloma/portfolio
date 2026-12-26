import { expect, test } from '@playwright/test'

for (const [path, slug, element] of [
  ['/#proyectos', 'minimars', 'project-cover'],
  ['/#proyectos', 'realtime-collaboration', 'project-title'],
  ['/projects', 'web2-api', 'project-title'],
] as const) {
  test(`${slug} shares its ${element} when opening and returning`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(path)
    test.skip(!(await page.evaluate(() => 'startViewTransition' in document)))
    const card = page.locator('#project-' + slug)
    await card.scrollIntoViewIfNeeded()
    const groups = await page.evaluateHandle(() => {
      const seen: string[] = []
      document.addEventListener('animationstart', (event) => {
        if (event.pseudoElement.startsWith('::view-transition-group(project-'))
          seen.push(event.pseudoElement)
      })
      return seen
    })
    const shared = '::view-transition-group(' + element + ')'
    await card.click()
    await expect.poll(() => groups.jsonValue()).toEqual([shared])
    await page.locator('main a').first().click()
    await expect.poll(() => groups.jsonValue()).toEqual([shared, shared])
    await expect(card).toBeFocused()
  })
}

test('motion preferences disable transitions without disabling the cards', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#proyectos')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const transitions = await page.evaluateHandle(() => {
    const seen: string[] = []
    document.addEventListener('animationstart', (event) => {
      if (event.pseudoElement.startsWith('::view-transition')) seen.push(event.pseudoElement)
    })
    return seen
  })
  const card = page.locator('#project-expense-tracker')
  await card.click()
  await expect(page.locator('main h1')).toHaveText('ExpenseTracker')
  await page.goBack()
  await expect(card).toBeFocused()
  expect(await transitions.jsonValue()).toEqual([])
})

test('browsers without view transitions keep ordinary link navigation', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(document, 'startViewTransition', { value: undefined })
  })
  await page.goto('/projects')
  const card = page.locator('#project-minimars')
  await card.click()
  await expect(page.locator('main h1')).toHaveText('MiniMars')
  await page.goBack()
  await expect(card).toBeFocused()
})
