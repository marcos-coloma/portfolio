import { copy, type Text } from './types'

export const profile = {
  firstName: 'Marcos',
  lastName: 'Coloma',
  role: 'Software Developer',
  location: 'Villa Mercedes, San Luis, Argentina',
  language: copy('Inglés B2', 'English B2'),
  intro: copy(
    'Me especializo en el desarrollo backend y continúo ampliando mis conocimientos en otras áreas de la informática.',
    'I specialize in backend development and continue to broaden my knowledge of other areas of computer science.',
  ),
  bio: [
    copy(
      'Me interesa el desarrollo de software, especialmente el backend y los sistemas. Me gusta entender lo que construyo y encontrar formas de mejorarlo.',
      'I’m interested in software development, especially backend services and systems. I like understanding what I build and finding ways to improve it.',
    ),
    copy(
      'Estoy terminando mi carrera y busco una oportunidad para aplicar mis conocimientos en proyectos reales.',
      'I’m finishing my degree and looking for an opportunity to put what I’ve learned into practice on real-world projects.',
    ),
  ],
}
export const fullName = profile.firstName + ' ' + profile.lastName
export const education = [
  {
    degree: copy('Programador Universitario de Sistemas', 'Systems Programming'),
    institution: 'Universidad Nacional de Villa Mercedes',
    shortName: 'UNViMe',
    status: copy('En curso', 'In progress'),
  },
]
export const experience: { role: Text; organization: string; summary: Text }[] = []
export interface ContactInfo {
  github?: string
  linkedin?: string
  email?: string
  phone?: string
  cv?: string
}
export const contacts: ContactInfo = {
  github: 'https://github.com/marcos-coloma',
  linkedin: 'https://www.linkedin.com/in/marcos-coloma/',
  email: import.meta.env.VITE_CONTACT_EMAIL?.trim(),
  phone: import.meta.env.VITE_CONTACT_PHONE?.trim(),
}
export function contactLinks({ github, linkedin, email, phone, cv }: ContactInfo) {
  return (
    [
      { kind: 'github', label: 'GitHub', href: github },
      { kind: 'linkedin', label: 'LinkedIn', href: linkedin },
      { kind: 'email', label: email, href: email && 'mailto:' + email },
      { kind: 'phone', label: phone, href: phone && 'tel:' + phone.replace(/[^+0-9]/g, '') },
      { kind: 'cv', label: 'CV', href: cv },
    ] as const
  ).filter((link): link is typeof link & { href: string; label: string } =>
    Boolean(link.href && link.label),
  )
}
export const links = contactLinks(contacts)
