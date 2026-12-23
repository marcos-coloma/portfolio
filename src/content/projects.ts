import { copy as t, type Project } from './types'
import favorites from './illustrations/favorites.svg'
import voting from './illustrations/voting.svg'

const label = (name: string) => t(name, name)
export const projects: Project[] = [
  {
    slug: 'web2-api',
    published: true,
    featured: true,
    icon: 'database',
    title: t('Web II · API de productos y favoritos', 'Web II · Products and favorites API'),
    category: t('Backend / API REST', 'Backend / REST API'),
    summary: t(
      'API REST para consultar productos y guardar favoritos en listas personales.',
      'A REST API for browsing products and saving favorites to personal lists.',
    ),
    highlight: {
      illustration: favorites,
      description: t(
        'El catálogo es público. Antes de modificar una lista de favoritos, la API verifica quién es su dueño y qué rol tiene el usuario.',
        'Anyone can browse the catalog. Before changing a favorites list, the API checks who owns it and which role the user has.',
      ),
    },
    technologies: [
      'Java',
      'Spring Boot',
      'PostgreSQL',
      'JWT',
      'Spring Data JPA',
      'Flyway',
      'Spring Security',
      'BCrypt',
      'JUnit',
      'Testcontainers',
      'Maven',
      'GitHub Actions',
    ],
    links: { repository: 'https://github.com/marcos-coloma/web2-tp2' },
    details: {
      context: t(
        'En Web II, el proyecto empezó con una consulta a un catálogo externo. A medida que se incorporaron favoritos, listas y cuentas de usuario, surgió una pregunta clave. ¿Quién puede consultar o modificar cada lista?',
        'This Web II project started with a query to an external catalog. Adding favorites, lists and user accounts raised a key question. Who can view or change each list?',
      ),
      features: [
        t(
          'Consultar el catálogo de DummyJSON sin iniciar sesión.',
          'Browse the DummyJSON catalog without signing in.',
        ),
        t(
          'Crear una cuenta e iniciar sesión para gestionar favoritos.',
          'Sign up and sign in to manage favorites.',
        ),
        t(
          'Crear y eliminar listas, consultar su contenido y mover favoritos entre ellas.',
          'Create and delete lists, view their contents and move favorites between them.',
        ),
      ],
      architecture: t(
        'Spring Security valida el token en las rutas protegidas. Los controladores reciben las solicitudes HTTP y delegan en servicios. El catálogo se consulta en DummyJSON y los repositorios JPA guardan los datos de la aplicación en PostgreSQL.',
        'Spring Security validates the token on protected routes. Controllers receive HTTP requests and delegate to services. DummyJSON supplies the catalog and JPA repositories persist application data in PostgreSQL.',
      ),
      flows: [
        {
          nodes: [
            t('Cliente', 'Client'),
            label('Spring Boot'),
            t('Servicios', 'Services'),
            label('JPA'),
            label('PostgreSQL'),
          ],
        },
        {
          nodes: [t('Servicio de productos', 'Product service'), label('DummyJSON')],
          twoWay: true,
        },
      ],
      decisions: [
        {
          title: t('Permisos en los servicios', 'Permissions in the service layer'),
          body: t(
            'El token identifica al usuario. Antes de modificar una lista, el servicio comprueba el propietario y el rol. Así, todos los puntos de entrada aplican la misma regla.',
            'The token identifies the user. Before changing a list, the service checks ownership and role. This keeps the rule consistent across entry points.',
          ),
        },
        {
          title: t('Cambios de esquema', 'Schema changes'),
          body: t(
            'Flyway aplica las migraciones en orden. Hibernate comprueba que el esquema coincida con las entidades al iniciar la aplicación.',
            'Flyway applies migrations in order. At startup, Hibernate checks that the schema matches the application entities.',
          ),
        },
        {
          title: t('Pruebas de integración', 'Integration tests'),
          body: t(
            'Testcontainers permite probar la persistencia contra PostgreSQL. GitHub Actions ejecuta la verificación de Maven con las pruebas unitarias y de integración.',
            'Testcontainers makes it possible to test persistence against PostgreSQL. GitHub Actions runs Maven verification with unit and integration tests.',
          ),
        },
      ],
    },
  },
  {
    slug: 'realtime-collaboration',
    published: true,
    featured: true,
    icon: 'network',
    title: label('Realtime Collaboration'),
    category: t('Backend / Tiempo real', 'Backend / Real time'),
    summary: t(
      'Sistema colaborativo para proponer productos, votar y seguir el ranking en tiempo real.',
      'A shared space to suggest products, vote and follow a live ranking.',
    ),
    highlight: {
      illustration: voting,
      description: t(
        'El servidor recibe propuestas y votos por WebSocket y actualiza el ranking de productos en otra pantalla mediante SSE.',
        'Participants suggest products and vote over WebSocket. A second screen receives live ranking updates via SSE.',
      ),
    },
    technologies: [
      'Node.js',
      'TypeScript',
      'WebSocket',
      'SSE',
      'Express',
      'React',
      'Vite',
      'Vitest',
      'pnpm',
      'GitHub Actions',
    ],
    links: { repository: 'https://github.com/marcos-coloma/realtime-collaboration' },
    details: {
      context: t(
        'En este trabajo de programación asíncrona, varias personas arman una lista de productos y votan al mismo tiempo. Una segunda pantalla muestra el ranking en vivo. El desafío es mantener ambas vistas sincronizadas aunque las consultas al catálogo tarden o fallen.',
        'In this asynchronous programming assignment, participants build a product list and vote at the same time. A second screen displays the live ranking. The challenge is keeping both views in sync when catalog requests are slow or fail.',
      ),
      features: [
        t(
          'Entrar con un nombre único y ver quién está conectado.',
          'Join with a unique name and see who is connected.',
        ),
        t(
          'Proponer varios productos del catálogo en paralelo y distinguir los resultados de cada consulta.',
          'Suggest multiple catalog products concurrently and see the outcome of each request.',
        ),
        t(
          'Votar, retirar votos y ver cómo cambia el orden de los productos.',
          'Vote, remove votes and see the product order change.',
        ),
      ],
      architecture: t(
        'Express sirve las dos vistas de React y mantiene el estado compartido en memoria. El servidor valida las operaciones, consulta el catálogo y distribuye los cambios a través de dos canales.',
        'Express serves both React views and holds shared state in memory. The server validates operations, queries the catalog and distributes changes over two channels.',
      ),
      flows: [
        {
          nodes: [
            t('Participantes', 'Participants'),
            label('WebSocket'),
            label('Node.js / Express'),
          ],
          twoWay: true,
        },
        {
          nodes: [
            label('Node.js / Express'),
            label('SSE'),
            t('Pantalla de ranking', 'Ranking screen'),
          ],
        },
        { nodes: [label('Node.js / Express'), label('DummyJSON')], twoWay: true },
      ],
      decisions: [
        {
          title: t('Dos canales para dos usos', 'Two channels for two use cases'),
          body: t(
            'Los participantes envían propuestas y reciben cambios por WebSocket. La pantalla de ranking solo recibe actualizaciones, por lo que basta un flujo unidireccional mediante SSE.',
            'Participants submit proposals and receive updates over WebSocket. The ranking screen only receives updates, so a one-way SSE stream is enough.',
          ),
        },
        {
          title: t('Fallos parciales', 'Partial failures'),
          body: t(
            'Las consultas a DummyJSON tienen un tiempo límite. Si una falla, se puede informar el problema y conservar las propuestas que sí llegaron.',
            'DummyJSON requests have a timeout. If one fails, the app can report the problem and keep the successful proposals.',
          ),
        },
        {
          title: t('Duración de la sesión', 'Session lifetime'),
          body: t(
            'El estado en memoria simplifica las votaciones en una sesión compartida. Al reiniciar el servidor se pierden los votos y las propuestas. Una reconexión tampoco recupera la identidad anterior.',
            'In-memory state simplifies voting in a shared session. Restarting the server clears votes and proposals. Reconnecting does not restore the previous identity.',
          ),
        },
      ],
    },
  },
]
export function publishedProjects(entries: Project[]) {
  return entries.filter((project) => project.published)
}
export function featuredProjects(entries: Project[]) {
  return publishedProjects(entries).filter((project) => project.featured)
}
export function findProject(slug: string | undefined, entries = projects) {
  return publishedProjects(entries).find((project) => project.slug === slug)
}
