import { describe, it, expect } from 'vitest'
import { contactLinks, experience } from './profile'
import { isVisible, projectNavigation } from '../app/sections'
import { projects, featuredProjects, publishedProjects, findProject } from './projects'

describe('publication rules', () => {
  const draft = { ...projects[0], slug: 'draft', published: false, featured: true }
  const other = { ...projects[0], slug: 'other', published: true, featured: false }
  const entries = [draft, other, projects[0]]
  it('only lists published entries', () => {
    expect(publishedProjects(entries)).toEqual([other, projects[0]])
  })
  it('highlights published featured entries', () => {
    expect(featuredProjects(entries)).toEqual([projects[0]])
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
    expect(projectNavigation([projects[0], draft])).toMatchObject({
      projectsTarget: '/#proyectos',
      showAllLink: false,
    })
  })
  it('links to a larger catalog when only some projects are featured', () => {
    expect(projectNavigation(entries)).toMatchObject({
      featured: [projects[0]],
      projectsTarget: '/#proyectos',
      showAllLink: true,
    })
  })
})
describe('optional content', () => {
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
