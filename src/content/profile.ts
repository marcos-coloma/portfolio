import { copy, type Text } from './types'

export const profile = {
  firstName: 'Marcos',
  lastName: 'Coloma',
  role: 'Software Developer',
  location: 'Villa Mercedes, San Luis, Argentina',
  intro: copy(
    'Me enfoco en backend y sistemas. Quiero profundizar en seguridad informática e inteligencia artificial.',
    'I focus on backend development and systems. I’d like to deepen my knowledge of cybersecurity and artificial intelligence.',
  ),
  bio: copy(
    'Me interesa entender qué pasa detrás de una interfaz. Cuando trabajo en una API, pienso en cómo organizar los datos y dónde aplicar las reglas de negocio. En sistemas en tiempo real, me interesa cómo mantener sincronizadas varias pantallas cuando cambia el estado compartido.',
    'I’m curious about what happens behind an interface. When building an API, I think about how to organize data and where business rules belong. In real-time systems, I’m interested in keeping multiple screens in sync as shared state changes.',
  ),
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
  ).filter((link) => link.href && link.label)
}
export const links = contactLinks(contacts)
