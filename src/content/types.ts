export type Language = 'es' | 'en'
export type Text = Record<Language, string>
export function copy(es: string, en: string): Text {
  return { es, en }
}

export interface Project {
  slug: string
  published: boolean
  featured: boolean
  icon?: 'database' | 'network'
  title: Text
  category: Text
  summary: Text
  highlight?: { illustration: string; description: Text }
  technologies: string[]
  links: { repository?: string; demo?: string }
  image?: { src: string; alt: Text }
  details: {
    context: Text
    features: Text[]
    architecture: Text
    flows: { nodes: Text[]; twoWay?: boolean }[]
    decisions: { title: Text; body: Text }[]
  }
}
