import i18n from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'
import type { Language, Text } from '../content/types'
const es = {
  skip: 'Saltar al contenido',
  continueTo: 'Continuar a {{section}}',
  home: 'Inicio',
  menu: 'Menú',
  close: 'Cerrar menú',
  nav: 'Navegación principal',
  language: 'Idioma',
  projects: 'Proyectos',
  skills: 'Conocimientos',
  about: 'Sobre mí',
  experience: 'Experiencia',
  contact: 'Contacto',
  featured: 'Proyectos destacados',
  all: 'Ver todos',
  collaborative: 'Proyecto colaborativo',
  academic: 'Proyecto académico',
  upcoming: 'Próximamente',
  preview: 'Ficha técnica en preparación',
  education: 'Formación',
  student: 'Estudiante de {{degree}}',
  studentStatus: 'Estudiante',
  overloaded: 'Capacidad neuronal superada.',
  restoring: 'Restableciendo el sistema…',
  introduction: 'Soy {{name}}.',
  back: 'Volver al inicio',
  backProjects: 'Volver a proyectos',
  backSkills: 'Volver a conocimientos',
  backCatalog: 'Volver al catálogo',
  seeCatalog: 'Ver catálogo',
  nextProject: 'Siguiente proyecto',
  stack: 'Tecnologías',
  features: 'Funcionalidades',
  architecture: 'Arquitectura',
  decisions: 'Decisiones técnicas',
  repo: 'Ver repositorio',
  demo: 'Abrir demo',
  notFound: 'Página no encontrada',
  missing: 'El enlace no corresponde a una página o proyecto disponible.',
  contactTitle: 'Hablemos',
  sendEmail: 'Enviar correo',
  call: 'Llamar',
  copyEmail: 'Copiar correo',
  copied: 'Copiado',
  manualCopy: 'No se pudo copiar. Copiá la dirección de este campo.',
  emailAddress: 'Dirección de correo',
  top: 'Volver arriba',
  flow: 'Flujo de datos',
}
const en: typeof es = {
  skip: 'Skip to content',
  continueTo: 'Continue to {{section}}',
  home: 'Home',
  menu: 'Menu',
  close: 'Close menu',
  nav: 'Main navigation',
  language: 'Language',
  projects: 'Projects',
  skills: 'Skills',
  about: 'About me',
  experience: 'Experience',
  contact: 'Contact',
  featured: 'Featured projects',
  all: 'View all',
  collaborative: 'Team project',
  academic: 'Academic project',
  upcoming: 'Coming soon',
  preview: 'Technical write-up coming soon',
  education: 'Education',
  student: '{{degree}} student',
  studentStatus: 'Student',
  overloaded: 'Neural capacity exceeded.',
  restoring: 'Restoring stability…',
  introduction: 'I’m {{name}}.',
  back: 'Back home',
  backProjects: 'Back to projects',
  backSkills: 'Back to skills',
  backCatalog: 'Back to catalog',
  seeCatalog: 'View catalog',
  nextProject: 'Next project',
  stack: 'Technologies',
  features: 'Features',
  architecture: 'Architecture',
  decisions: 'Technical decisions',
  repo: 'View repository',
  demo: 'Open demo',
  notFound: 'Page not found',
  missing: 'This link doesn’t match any available page or project.',
  contactTitle: 'Get in touch',
  sendEmail: 'Send email',
  call: 'Call',
  copyEmail: 'Copy email',
  copied: 'Copied',
  manualCopy: 'Couldn’t copy automatically. Copy the address from this field.',
  emailAddress: 'Email address',
  top: 'Back to top',
  flow: 'Data flow',
}
declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof es }
  }
}
const key = 'mc-language'
function initialLanguage(): Language {
  try {
    return localStorage.getItem(key) === 'en' ? 'en' : 'es'
  } catch {
    return 'es'
  }
}
i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
  try {
    localStorage.setItem(key, language)
  } catch {
    /* Storage is optional in private browsing. */
  }
})
void i18n.use(initReactI18next).init({
  resources: { es: { translation: es }, en: { translation: en } },
  lng: initialLanguage(),
  fallbackLng: 'es',
  interpolation: { escapeValue: false },
})
export function useCopy() {
  const { t, i18n } = useTranslation()
  const lang: Language = i18n.language === 'en' ? 'en' : 'es'
  return {
    t,
    lang,
    translate: (text: Text) => text[lang],
    switchLanguage: () => i18n.changeLanguage(lang === 'es' ? 'en' : 'es'),
  }
}
