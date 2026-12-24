import { copy, type Text } from './types'

interface SkillGroup {
  key: 'core' | 'supporting' | 'interests'
  title: Text
  entries: {
    area: Text
    items: string | Text
    example?: { slug: string; label: Text }
  }[]
}

export const skills: SkillGroup[] = [
  {
    key: 'core',
    title: copy('Backend y sistemas', 'Backend and systems'),
    entries: [
      {
        area: copy('Programación y APIs', 'Programming and APIs'),
        items: copy(
          'Java · Spring Boot · Node.js · Express · APIs REST · TypeScript · JavaScript · C',
          'Java · Spring Boot · Node.js · Express · REST APIs · TypeScript · JavaScript · C',
        ),
        example: {
          slug: 'web2-api',
          label: copy('Permisos en la API de favoritos', 'Permissions in the favorites API'),
        },
      },
      {
        area: copy('Redes y comunicación', 'Networking and communication'),
        items: copy(
          'HTTP · WebSocket · SSE · Sistemas en tiempo real · Fundamentos de redes',
          'HTTP · WebSocket · SSE · Real-time systems · Networking fundamentals',
        ),
        example: {
          slug: 'realtime-collaboration',
          label: copy('Votación en tiempo real', 'Real-time voting'),
        },
      },
      {
        area: copy('Bases de datos', 'Databases'),
        items: 'SQL · PostgreSQL · MySQL · SQLite · Firestore · JDBC · JPA · Flyway',
      },
      {
        area: copy('Arquitectura', 'Architecture'),
        items: copy(
          'MVC · Service · DAO · Patrones de diseño · Separación de responsabilidades',
          'MVC · Service · DAO · Design patterns · Separation of concerns',
        ),
      },
    ],
  },
  {
    key: 'supporting',
    title: copy('Otras competencias', 'Supporting skills'),
    entries: [
      {
        area: copy('Calidad y herramientas', 'Quality and tools'),
        items:
          'Git · GitHub Actions · Maven · pnpm · JUnit · Mockito · Testcontainers · Vitest · JaCoCo · Sonar · Docker · Vercel',
      },
      {
        area: copy('Frontend', 'Frontend'),
        items: 'HTML · CSS · React · Vite · React Native · Expo · PWA',
      },
      {
        area: copy('Herramientas de IA generativa', 'Generative AI tools'),
        items: 'Claude · ChatGPT · Codex',
      },
      {
        area: copy('Gestión y colaboración', 'Project management and collaboration'),
        items: 'Jira · ClickUp',
      },
    ],
  },
  {
    key: 'interests',
    title: copy('Áreas de interés', 'Areas of interest'),
    entries: [
      {
        area: copy('Cloud e infraestructura', 'Cloud and infrastructure'),
        items: copy(
          'Despliegue en la nube · Contenedores · Infraestructura como código',
          'Cloud deployment · Containers · Infrastructure as code',
        ),
      },
      {
        area: copy('Ciberseguridad', 'Cybersecurity'),
        items: copy(
          'Seguridad de redes · Protección de APIs · Gestión de identidades y accesos',
          'Network security · API protection · Identity and access management',
        ),
      },
    ],
  },
]
