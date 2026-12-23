export type Language = 'es' | 'en'
export type Text = Record<Language, string>
export function copy(es: string, en: string): Text {
  return { es, en }
}

interface Decision {
  title: Text
  body: Text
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
  cardTechnologies: string[]
  links: { repository?: string; demo?: string }
  image?: { src: string; alt: Text }
  details: {
    context: Text
    stack: { group: Text; items: string[] }[]
    features: Text[]
    architecture: Text
    flows: { nodes: Text[]; twoWay?: boolean }[]
    decisions: [Decision, ...Decision[]]
  }
}
