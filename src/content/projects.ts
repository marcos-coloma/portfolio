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
    cardTechnologies: ['Java', 'Spring Boot', 'PostgreSQL', 'JWT'],
    links: { repository: 'https://github.com/marcos-coloma/web2-tp2' },
    details: {
      context: t(
        'Cualquiera puede consultar el catálogo. ¿Cómo evitar que alguien mueva favoritos a una lista ajena?',
        'Anyone can browse the catalog. How do you prevent someone from moving favorites into another user’s list?',
      ),
      stack: [
        { group: label('API REST'), items: ['Java', 'Spring Boot'] },
        { group: t('Seguridad', 'Security'), items: ['Spring Security', 'JWT', 'BCrypt'] },
        {
          group: t('Persistencia', 'Persistence'),
          items: ['PostgreSQL', 'Spring Data JPA', 'Flyway'],
        },
        {
          group: t('Pruebas e integración', 'Testing and CI'),
          items: ['JUnit', 'Testcontainers', 'Maven', 'GitHub Actions'],
        },
      ],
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
          title: t('Permisos en ambas listas', 'Checking access to both lists'),
          body: t(
            'El JWT identifica al usuario. Antes de mover un favorito, el servicio comprueba que sea dueño de las listas de origen y destino o que tenga el rol de administrador.',
            'The JWT identifies the user. Before moving a favorite, the service checks that the user owns both the source and destination lists or has the administrator role.',
          ),
        },
        {
          title: t('Autorización centralizada', 'Centralized authorization'),
          body: t(
            'Consultar una lista, ver sus favoritos y eliminarla requieren el mismo permiso. Al concentrar la regla en el servicio de listas, cada controlador puede delegar esa comprobación.',
            'Reading a list, viewing its favorites and deleting it all require the same permission. Keeping the rule in the list service lets every controller delegate that check.',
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
    cardTechnologies: ['Node.js', 'TypeScript', 'WebSocket', 'SSE'],
    links: { repository: 'https://github.com/marcos-coloma/realtime-collaboration' },
    details: {
      context: t(
        'Varias personas proponen productos y votan a la vez. ¿Cómo mantener el ranking de una segunda pantalla sincronizado con cada voto?',
        'Several people suggest products and vote at the same time. How can a second screen keep the ranking in sync with every vote?',
      ),
      stack: [
        { group: t('Servidor', 'Server'), items: ['Node.js', 'TypeScript', 'Express'] },
        { group: t('Tiempo real', 'Real time'), items: ['WebSocket', 'SSE'] },
        { group: t('Interfaz', 'Interface'), items: ['React', 'Vite'] },
        {
          group: t('Pruebas e integración', 'Testing and CI'),
          items: ['Vitest', 'pnpm', 'GitHub Actions'],
        },
      ],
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
          title: t(
            'WebSocket para votar, SSE para el ranking',
            'WebSocket for voting, SSE for the ranking',
          ),
          body: t(
            'Los participantes envían votos y reciben cambios por WebSocket. La pantalla del ranking solo necesita escuchar al servidor, que le envía las posiciones actualizadas mediante Server-Sent Events (SSE).',
            'Participants send votes and receive updates over WebSocket. The ranking screen only needs to listen, so the server streams the latest standings to it using Server-Sent Events (SSE).',
          ),
        },
        {
          title: t('Fallos parciales', 'Partial failures'),
          body: t(
            'El servidor consulta los productos en paralelo. Si una consulta supera el tiempo límite, informa qué producto falló y conserva los que pudo agregar.',
            'The server looks up products in parallel. If a request times out, it reports which product failed and keeps the ones it added successfully.',
          ),
        },
        {
          title: t('Propuestas simultáneas', 'Concurrent proposals'),
          body: t(
            'El servidor registra los identificadores que está consultando. Si dos personas proponen el mismo producto a la vez, la segunda recibe un aviso de duplicado.',
            'The server tracks product IDs while requests are in flight. If two people suggest the same product at once, the second person gets a duplicate warning.',
          ),
        },
        {
          title: t('Duración de la sesión', 'Session lifetime'),
          body: t(
            'Los votos se conservan si alguien se desconecta, pero al volver recibe una identidad nueva. El estado vive en memoria y se pierde al reiniciar el servidor.',
            'Votes survive a disconnect, but participants get a new identity when they rejoin. The server keeps the session in memory, so a restart clears it.',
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
export function nextProject(slug: string, entries = projects) {
  const visible = publishedProjects(entries)
  const index = visible.findIndex((project) => project.slug === slug)
  if (index < 0 || visible.length < 2) return undefined
  return visible[(index + 1) % visible.length]
}
