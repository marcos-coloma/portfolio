import { links, experience, education, profile } from '../content/profile'
import { projects, publishedProjects, featuredProjects } from '../content/projects'
import { skills } from '../content/skills'

export const sections = [
  { id: 'proyectos', key: 'projects', visible: publishedProjects(projects).length > 0 },
  { id: 'conocimientos', key: 'skills', visible: skills.length > 0 },
  { id: 'sobre-mi', key: 'about', visible: Boolean(profile.bio) || education.length > 0 },
  { id: 'experiencia', key: 'experience', visible: experience.length > 0 },
  { id: 'contacto', key: 'contact', visible: links.length > 0 },
] as const
export const visibleSections = sections.filter((section) => section.visible)
export const featured = featuredProjects(projects)
export function isVisible(key: (typeof sections)[number]['key']) {
  return visibleSections.some((section) => section.key === key)
}
