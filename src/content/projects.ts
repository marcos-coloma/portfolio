import { copy as t, type Project, type ProjectDiagram } from './types'
import favorites from './illustrations/favorites.svg'
import voting from './illustrations/voting.svg'
import apiScreenshot from './screenshots/web2-api.webp'
import rankingScreenshot from './screenshots/realtime-collaboration.webp'
import marsScreenshot from './screenshots/minimars.webp'
import expenseScreenshot from './screenshots/expense-tracker.webp'

const label = (name: string) => t(name, name)
const catalog: ProjectDiagram['catalog'] = {
  name: label('DummyJSON'),
  role: t('Catálogo externo', 'External catalog'),
  icon: 'catalog',
  via: 'HTTP',
  twoWay: true,
  description: t(
    'El servidor consulta el catálogo por HTTP y DummyJSON devuelve los datos de los productos.',
    'The server queries the catalog over HTTP and DummyJSON returns product data.',
  ),
}
export const projects: Project[] = [
  {
    slug: 'kinesiologia',
    published: true,
    featured: true,
    collaborative: true,
    title: t('Kinesiología', 'Physiotherapy'),
    category: t('Proyecto real', 'Real-world project'),
    summary: t(
      'Me sumaré al equipo de desarrollo de un proyecto de software para el área de kinesiología.',
      'I’ll be joining the development team on a software project for physiotherapy.',
    ),
    cardTechnologies: [],
    links: {},
    details: 'upcoming',
  },
  {
    slug: 'minimars',
    published: true,
    featured: true,
    collaborative: true,
    icon: 'orbit',
    title: label('MiniMars'),
    category: label('NASA Space Apps Challenge'),
    summary: t(
      'Prototipo de investigación para el NASA Space Apps Challenge. Permite explorar el cráter Gale con datos de Curiosity y simular una expedición a Marte.',
      'A research prototype for the NASA Space Apps Challenge. Explore Gale Crater with data from Curiosity and simulate a Mars expedition.',
    ),
    highlight: { screenshot: { src: marsScreenshot, background: '#0b0b15' } },
    cardTechnologies: ['Next.js', 'TypeScript', 'tRPC', 'Leaflet'],
    links: { repository: 'https://github.com/FabianDev033/miniMars-SpaceApp' },
    details: 'preview',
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
      screenshot: { src: rankingScreenshot, background: '#f7f3ed' },
      description: t(
        'El servidor recibe propuestas y votos por WebSocket. La pantalla de ranking usa los datos que llegan por SSE para ordenar los productos por votos.',
        'Participants suggest products and vote over WebSocket. The ranking screen uses updates from SSE to sort products by vote count.',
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
        'Express entrega las dos vistas de React y mantiene la sesión en memoria. Cuando alguien propone un producto, el servidor consulta el catálogo. Cada cambio de estado llega a ambas vistas.',
        'Express serves both React views and keeps the session in memory. When someone suggests a product, the server queries the catalog. Both views receive each state change.',
      ),
      diagram: {
        input: {
          name: t('Participantes', 'Participants'),
          role: t('Propuestas y votos', 'Proposals and votes'),
          icon: 'people',
          via: 'WebSocket',
          twoWay: true,
          description: t(
            'Los participantes envían propuestas y votos al servidor Node.js con Express y reciben el estado de la sesión por WebSocket.',
            'Participants send proposals and votes to the Node.js and Express server and receive session state over WebSocket.',
          ),
        },
        server: {
          name: label('Node.js / Express'),
          role: t('Estado en memoria', 'In-memory state'),
        },
        output: {
          name: t('Pantalla de ranking', 'Ranking screen'),
          role: t('Orden por votos', 'Sorted by votes'),
          icon: 'screen',
          via: 'SSE',
          description: t(
            'El servidor envía el estado por SSE a la pantalla de ranking, que solo recibe datos y ordena los productos por votos.',
            'The server streams state over SSE to the read-only ranking screen, which sorts products by vote count.',
          ),
        },
        catalog,
      },
      decisions: [
        {
          title: t(
            'WebSocket para votar, SSE para el ranking',
            'WebSocket for voting, SSE for the ranking',
          ),
          body: t(
            'Los participantes votan y reciben cambios por WebSocket. La pantalla de ranking solo recibe el estado de la sesión por Server-Sent Events (SSE) y ordena los productos por cantidad de votos.',
            'Participants vote and receive updates over WebSocket. The read-only ranking screen receives session state via Server-Sent Events (SSE) and sorts products by vote count.',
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
  {
    slug: 'expense-tracker',
    published: true,
    featured: true,
    collaborative: true,
    icon: 'wallet',
    title: label('ExpenseTracker'),
    category: t('Aplicación móvil y PWA', 'Mobile app and PWA'),
    summary: t(
      'Aplicación académica para registrar gastos personales, revisar movimientos por categoría y adjuntar comprobantes desde el celular.',
      'An academic project for tracking personal expenses, reviewing transactions by category and attaching receipts from a phone.',
    ),
    highlight: { screenshot: { src: expenseScreenshot, background: '#212132' } },
    cardTechnologies: ['React Native', 'Expo', 'TypeScript', 'Firebase'],
    links: { repository: 'https://github.com/FabianDev033/ExpenseTracker' },
    details: 'preview',
  },
  {
    slug: 'web2-api',
    published: true,
    featured: false,
    icon: 'database',
    title: t('Web II · API de productos y favoritos', 'Web II · Products and favorites API'),
    category: t('Backend / API REST', 'Backend / REST API'),
    summary: t(
      'API REST para consultar productos y guardar favoritos en listas personales.',
      'A REST API for browsing products and saving favorites to personal lists.',
    ),
    highlight: {
      illustration: favorites,
      screenshot: { src: apiScreenshot, background: '#fafafa' },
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
      diagram: {
        input: {
          name: t('Cliente', 'Client'),
          role: t('Solicitudes REST', 'REST requests'),
          icon: 'client',
          via: 'HTTP',
          description: t(
            'El cliente envía solicitudes HTTP a Spring Boot. Los controladores delegan las operaciones en los servicios.',
            'The client sends HTTP requests to Spring Boot. Controllers delegate operations to services.',
          ),
        },
        server: {
          name: label('Spring Boot'),
          role: t('Controladores y servicios', 'Controllers and services'),
        },
        output: {
          name: label('PostgreSQL'),
          role: t('Listas y favoritos', 'Lists and favorites'),
          icon: 'database',
          via: 'JPA',
          description: t(
            'Los servicios guardan listas y favoritos en PostgreSQL mediante repositorios JPA.',
            'Services save lists and favorites to PostgreSQL through JPA repositories.',
          ),
        },
        catalog,
      },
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
]
export function publishedProjects(entries: Project[]) {
  return entries.filter((project) => project.published)
}
export function featuredProjects(entries: Project[]) {
  return publishedProjects(entries).filter((project) => project.featured)
}
function projectsWithDetails(entries: Project[]) {
  return publishedProjects(entries).filter((project) => project.details !== 'upcoming')
}
export function findProject(slug: string | undefined, entries = projects) {
  return projectsWithDetails(entries).find((project) => project.slug === slug)
}
export function nextProject(slug: string, entries = projects) {
  const visible = projectsWithDetails(entries)
  const index = visible.findIndex((project) => project.slug === slug)
  if (index < 0 || visible.length < 2) return undefined
  return visible[(index + 1) % visible.length]
}
