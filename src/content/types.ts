export type Language = 'es' | 'en'
export type Text = Record<Language, string>
export function copy(es: string, en: string): Text {
  return { es, en }
}

interface Decision {
  title: Text
  body: Text
}

interface DiagramNode {
  name: Text
  role: Text
}

interface Connection extends DiagramNode {
  icon: 'client' | 'people' | 'screen' | 'database' | 'catalog'
  via: string
  twoWay?: boolean
  description: Text
}

export interface ProjectDiagram {
  server: DiagramNode
  input: Connection
  output: Connection
  catalog: Connection
}

export interface Project {
  slug: string
  published: boolean
  featured: boolean
  icon?: 'database' | 'network' | 'orbit' | 'wallet'
  collaborative?: boolean
  title: Text
  category: Text
  summary: Text
  highlight?: {
    illustration?: string
    screenshot?: { src: string; background: string }
    description?: Text
  }
  cardTechnologies: string[]
  links: { repository?: string; demo?: string }
  image?: { src: string; alt: Text }
  details:
    | 'upcoming'
    | 'preview'
    | {
        context: Text
        stack: { group: Text; items: string[] }[]
        features: Text[]
        architecture: Text
        diagram?: ProjectDiagram
        decisions: [Decision, ...Decision[]]
      }
}
