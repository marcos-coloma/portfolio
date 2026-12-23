import { links, experience, education, profile } from '../content/profile'
import { projects, publishedProjects, featuredProjects } from '../content/projects'
import type { Project } from '../content/types'
import { skills } from '../content/skills'

export function projectNavigation(entries: Project[]) {
  const published = publishedProjects(entries)
  const featured = featuredProjects(published)
  return {
    published,
    featured,
    showAllLink: featured.length > 0 && featured.length < published.length,
    projectsTarget: featured.length ? '/#proyectos' : '/projects',
  }
}
export const { published, featured, showAllLink, projectsTarget } = projectNavigation(projects)

export const sections = [
  { id: 'proyectos', key: 'projects', visible: published.length > 0 },
  { id: 'conocimientos', key: 'skills', visible: skills.some((group) => group.entries.length > 0) },
  { id: 'sobre-mi', key: 'about', visible: profile.bio.length > 0 || education.length > 0 },
  { id: 'experiencia', key: 'experience', visible: experience.length > 0 },
  { id: 'contacto', key: 'contact', visible: links.length > 0 },
] as const
export const visibleSections = sections.filter((section) => section.visible)
export function isVisible(key: (typeof sections)[number]['key']) {
  return visibleSections.some((section) => section.key === key)
}
