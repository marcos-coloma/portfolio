import { copy } from './types'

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
export const skills = [
  {
    area: copy('Backend y programación', 'Backend and programming'),
    items: 'Java · Spring Boot · Node.js · Express · APIs REST · TypeScript · JavaScript · C',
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
  {
    area: copy('Redes y comunicación', 'Networking and communication'),
    items: copy(
      'HTTP · WebSocket · SSE · Sistemas en tiempo real · Fundamentos de redes',
      'HTTP · WebSocket · SSE · Real-time systems · Networking fundamentals',
    ),
  },
  {
    area: copy('Seguridad informática', 'Cybersecurity'),
    items: copy(
      'Autenticación · Autorización · JWT · BCrypt',
      'Authentication · Authorization · JWT · BCrypt',
    ),
    learning: true,
  },
  {
    area: copy('Inteligencia artificial', 'Artificial intelligence'),
    items: copy(
      'Fundamentos de machine learning · scikit-learn · Redes neuronales',
      'Machine learning fundamentals · scikit-learn · Neural networks',
    ),
    learning: true,
  },
  {
    area: copy('Calidad y herramientas', 'Quality and tools'),
    items:
      'Git · GitHub Actions · Maven · pnpm · JUnit · Mockito · Testcontainers · Vitest · JaCoCo · Sonar · Docker · Vercel',
  },
  {
    area: copy('Frontend', 'Frontend'),
    items: 'HTML · CSS · React · Vite · React Native · Expo · PWA',
  },
]
