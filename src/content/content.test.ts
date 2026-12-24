import { describe, it, expect } from 'vitest'
import { contactLinks, experience } from './profile'
import { isVisible, projectNavigation } from '../app/sections'
import { projects, featuredProjects, publishedProjects, findProject, nextProject } from './projects'

describe('publication rules', () => {
  const example = findProject('realtime-collaboration')!
  const draft = { ...example, slug: 'draft', published: false, featured: true }
  const other = { ...example, slug: 'other', published: true, featured: false }
  const entries = [draft, other, example]
  it('cycles through published projects and skips drafts', () => {
    const list = [other, draft, example]
    expect(nextProject(other.slug, list)).toBe(example)
    expect(nextProject(example.slug, list)).toBe(other)
    expect(nextProject(draft.slug, list)).toBeUndefined()
    expect(nextProject(other.slug, [draft, other])).toBeUndefined()
    expect(nextProject('missing', [])).toBeUndefined()
  })
  it('groups each technology once and includes the technologies shown on cards', () => {
    for (const project of projects) {
      expect(project.cardTechnologies.length).toBeLessThanOrEqual(4)
      if (typeof project.details === 'string') continue
      const stack = project.details.stack.flatMap(({ items }) => items)
      expect(new Set(stack).size).toBe(stack.length)
      expect(stack).toEqual(expect.arrayContaining(project.cardTechnologies))
    }
  })
  it('shows upcoming projects without linking to them from any detail', () => {
    expect(featuredProjects(projects).map(({ slug }) => slug)).toEqual([
      'kinesiologia',
      'minimars',
      'realtime-collaboration',
      'expense-tracker',
    ])
    expect(findProject('kinesiologia')).toBeUndefined()
    expect(nextProject('web2-api')?.slug).toBe('minimars')
  })
  it('only lists published entries', () => {
    expect(publishedProjects(entries)).toEqual([other, example])
  })
  it('highlights published featured entries', () => {
    expect(featuredProjects(entries)).toEqual([example])
  })
  it('resolves published slugs only', () => {
    expect(findProject('draft', entries)).toBeUndefined()
    expect(findProject('missing', entries)).toBeUndefined()
    expect(findProject('other', entries)).toEqual(other)
  })
  it('assigns a unique URL-safe slug to each project', () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length)
    for (const project of projects) expect(project.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })
  it('handles an empty catalog', () => {
    expect(publishedProjects([])).toEqual([])
    expect(featuredProjects([])).toEqual([])
    expect(projectNavigation([draft]).published).toHaveLength(0)
  })
  it('routes to the catalog when there are no published highlights', () => {
    expect(projectNavigation([draft, other])).toMatchObject({
      featured: [],
      projectsTarget: '/projects',
      showAllLink: false,
    })
  })
  it('omits view all if every published project is already featured', () => {
    expect(projectNavigation([example, draft])).toMatchObject({
      projectsTarget: '/#proyectos',
      showAllLink: false,
    })
  })
  it('links to a larger catalog when only some projects are featured', () => {
    expect(projectNavigation(entries)).toMatchObject({
      featured: [example],
      projectsTarget: '/#proyectos',
      showAllLink: true,
    })
  })
})
describe('optional content', () => {
  it('keeps the readable address and number separate from their actions', () => {
    expect(contactLinks({ email: 'dev+site@example.com', phone: '+54 123 456' })).toEqual([
      { kind: 'email', label: 'dev+site@example.com', href: 'mailto:dev+site@example.com' },
      { kind: 'phone', label: '+54 123 456', href: 'tel:+54123456' },
    ])
  })
  it('omits empty contact fields', () => {
    expect(contactLinks({ cv: '', email: undefined })).toEqual([])
    expect(contactLinks({ phone: '+54 123 456', cv: '' }).map((link) => link.href)).toEqual([
      'tel:+54123456',
    ])
  })
  it('keeps experience navigation consistent with entries', () => {
    expect(isVisible('experience')).toBe(experience.length > 0)
  })
})
