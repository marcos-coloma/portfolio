import { copy, type Text } from './types'

export const interests = [
  {
    title: copy('Backend', 'Backend'),
    description: copy('APIs, servicios y arquitectura.', 'APIs, services and architecture.'),
  },
  {
    title: copy('Seguridad', 'Security'),
    description: copy('Autenticación y control de acceso.', 'Authentication and access control.'),
  },
  {
    title: copy('Inteligencia artificial', 'Artificial intelligence'),
    description: copy(
      'Aprendizaje automático y análisis de datos.',
      'Machine learning and data analysis.',
    ),
  },
]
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
    ],
  },
  {
    key: 'interests',
    title: copy('Áreas de interés', 'Areas of interest'),
    entries: [
      {
        area: copy('Seguridad informática', 'Cybersecurity'),
        items: copy(
          'Fundamentos de autenticación y autorización · JWT · BCrypt',
          'Authentication and authorization fundamentals · JWT · BCrypt',
        ),
      },
      {
        area: copy('Inteligencia artificial', 'Artificial intelligence'),
        items: copy(
          'Fundamentos de aprendizaje automático · Redes neuronales · scikit-learn',
          'Machine learning fundamentals · Neural networks · scikit-learn',
        ),
      },
    ],
  },
]
