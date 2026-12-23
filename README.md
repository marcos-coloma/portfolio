# MC · Portfolio de Marcos Coloma

Portfolio personal bilingüe de desarrollo de software. La portada reúne los proyectos destacados, los conocimientos técnicos, el perfil académico y las formas de contacto. Cada proyecto tiene una página con su arquitectura, sus funcionalidades y las decisiones de implementación.

## Versión y documentación

La etiqueta local `v1.0.0` identifica el cierre de la primera versión. El refinamiento de la v1.1 parte de `develop`. El trabajo y las revisiones se mantienen en local.

- [Sistema de diseño](docs/design-system.md) y [decisiones adoptadas](docs/design-decisions.md).
- [Auditoría de la v1.0.0](docs/audits/v1.0.0.md) con mediciones, valoración visual y resultados de verificación.
- [Plan de refinamiento](docs/refinement-roadmap.md) con alcance, ramas y criterios de aceptación por etapa.
- [Registro de cambios](CHANGELOG.md).

## Ejecución local

Entorno comprobado en Windows con Node.js 24.11.1 y pnpm 11.12.0. El proyecto usa módulos ES y fija la versión de pnpm en `package.json`.

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

Abrí la dirección local que muestra Vite en la terminal. Para detener el servidor usá Ctrl+C. Las fuentes Inter, los iconos y el contenido se sirven desde el propio proyecto. Una vez instaladas las dependencias, las páginas se pueden recorrer sin conexión externa. Los enlaces a perfiles y repositorios requieren conexión.

### Datos de contacto

GitHub y LinkedIn están en `src/content/profile.ts`. El correo y el número telefónico se leen de `.env.local`, un archivo ignorado por Git. En una copia nueva, creá ese archivo a partir de `.env.example` y completá solo los campos que quieras mostrar. Reiniciá Vite después de modificarlos.

| Variable | Uso |
| --- | --- |
| `VITE_CONTACT_EMAIL` | Dirección visible y enlace de correo |
| `VITE_CONTACT_PHONE` | Número visible con código de país y enlace de llamada |

**Las variables VITE son públicas para quien accede al sitio.** Al compilar, estos valores quedan incluidos en los archivos de `dist/`. Antes de compartir una compilación, revisá los campos, vaciá los que quieras ocultar y volvé a compilar. Nunca guardes secretos en estas variables. El CV queda oculto hasta configurar `contacts.cv` con una URL o la ruta a un archivo disponible en `public/`.

## Verificación

| Comando | Qué comprueba |
| --- | --- |
| `pnpm lint` | ESLint y reglas de React Hooks |
| `pnpm typecheck` | TypeScript estricto sin emitir archivos |
| `pnpm test` | Selección y resolución de proyectos, slugs y campos opcionales con Vitest |
| `pnpm build` | Tipos y compilación estática de producción en `dist/` |
| `pnpm preview` | Vista local de la última compilación |
| `pnpm test:e2e` | Navegación, recargas, teclado, idioma, diseño adaptable, Canvas, movimiento y comprobaciones automáticas de accesibilidad |

Ejecutá `pnpm build` antes de `pnpm test:e2e`. Playwright inicia y cierra su propio servidor de vista previa en el puerto 4173. Dejá ese puerto libre. En Windows usa Edge instalado. En otros sistemas usa Chromium de Playwright, que se instala con `pnpm exec playwright install chromium`. Para usarlo también en Windows, definí `$env:PLAYWRIGHT_CHANNEL = 'chromium'` en PowerShell. Las pruebas de navegador esperan el contenido inicial de esta versión. Si reemplazás los dos proyectos o agregás experiencia, actualizá esas expectativas.

## Organización

- `src/main.tsx` configura React Router y sus vistas. El encabezado, el pie, el foco y la restauración de desplazamiento se comparten en `src/components/Layout.tsx`.
- `src/pages/Home.tsx` compone la portada. `src/pages/Projects.tsx` contiene el catálogo, los detalles y la vista de error.
- `src/content/` contiene perfil, formación, experiencia, conocimientos, proyectos y tipos. `src/app/sections.ts` determina qué secciones tienen contenido.
- `src/app/i18n.ts` define las etiquetas de interfaz ES y EN. Cada texto del contenido usa `copy(es, en)` o su alias `t` en proyectos. La preferencia se guarda en `localStorage` bajo `mc-language`. Si el navegador bloquea el almacenamiento, el selector sigue funcionando durante la sesión de la página.
- `src/styles/globals.css` define fuentes, colores, anchos de contenido, foco y estilos compartidos. Los CSS Modules agrupan los estilos por vista o componente.

## Actualizar el portfolio

### Proyectos

Agregá una entrada a `projects` en `src/content/projects.ts`, siguiendo el tipo `Project` de `types.ts`. Podés duplicar una entrada existente y editar sus campos.

1. Elegí un `slug` único en minúsculas con letras, números y guiones. Se usa en `/projects/:slug`.
2. Completá título, categoría, resumen y detalle en ambos idiomas. Elegí hasta cuatro tecnologías para `cardTechnologies`. En `details.stack`, agrupá todas las tecnologías por función e incluí las de la tarjeta. Cada grupo tiene un nombre bilingüe en `group` y una lista de herramientas en `items`.
3. Planteá el problema en `details.context`. La primera entrada de `details.decisions` es obligatoria y explica la solución al comienzo de la ficha. Usá las siguientes para explicar otras decisiones, sus motivos y las limitaciones reales.
4. Incluí solo los enlaces comprobados en `links`. La imagen y su texto alternativo bilingüe son opcionales.
5. Con `published: true` el proyecto tiene página y aparece en `/projects`. Con `featured: true` también aparece en la portada si está publicado. Un slug desconocido o despublicado muestra la página 404.

En un destacado podés agregar `highlight`. Usá `description` para explicar en ambos idiomas qué problema resuelve el proyecto y cómo lo hace. En `illustration` usá la URL de un SVG local importado desde [illustrations](src/content/illustrations), con proporción 520 × 184. La ilustración acompaña lo que ya explica el texto. Si omitís `highlight`, el inicio usa la tarjeta compacta del catálogo con su icono y resumen. La imagen de la ficha se configura por separado en `image`.

Describí la arquitectura en `details.architecture`. El diagrama opcional `details.diagram` representa un servidor con una entrada, una salida y un catálogo externo. Si el proyecto tiene otra estructura, podés dejar solo el texto.

- Usá `name` y `role` para identificar cada nodo en ES y EN. El servidor se define una sola vez en `server`.
- `input` apunta al servidor. `output` y `catalog` parten del servidor. Cada conexión indica su icono en `icon`, el canal en `via` y, si corresponde, `twoWay: true` para mostrar ambas direcciones.
- Escribí una `description` bilingüe por conexión que identifique origen, destino, canal y datos intercambiados. Este texto se usa con lectores de pantalla y cuando la ampliación deja menos de 16 rem de ancho.

La selección de [proyectos](src/app/sections.ts) determina qué accesos se muestran en el inicio.

| Proyectos publicados | Sección de inicio | Destino del menú «Proyectos» |
| --- | --- | --- |
| Todos destacados | «Proyectos», sin enlace adicional | `/#proyectos` |
| Solo algunos destacados | «Proyectos destacados» con «Ver todos» | `/#proyectos` |
| Ninguno destacado | Se omite la sección | `/projects` |
| Ninguno publicado | Se omite la sección | Se omite el enlace |

«Siguiente proyecto» recorre los publicados en el orden de `projects` y vuelve al primero después del último. Se oculta cuando solo hay uno. Al volver desde una ficha abierta en el sitio, el historial recupera la lista, la posición y el foco de la tarjeta original, incluso después de recorrer otras fichas. Si se abre la ficha por URL o en otra pestaña, «Ver catálogo» ofrece una salida directa a `/projects`. La cabecera conserva «Inicio» y el pie ofrece «Volver arriba» cuando el contenido supera la altura de la ventana.

El filtrado de proyectos es de presentación. El contenido estático puede terminar en el paquete del navegador incluso si una entrada está oculta. Mantené fuera del código cualquier dato privado.

Los dos proyectos iniciales se contrastaron con los README de [Web II](https://github.com/marcos-coloma/web2-tp2) y [Realtime Collaboration](https://github.com/marcos-coloma/realtime-collaboration). Los diagramas son conceptuales. Las fichas se mantienen a mano y no consultan GitHub al abrir el portfolio.

### Conocimientos, estudios y experiencia

- En `src/content/skills.ts`, `skills` agrupa las competencias principales, las complementarias y las áreas de interés. Agregá cada tema a `entries` con `area` e `items`. Los grupos vacíos se ocultan. Las tres áreas de la portada se editan en `interests`.
- Para vincular una aplicación concreta, agregá `example` con el `slug` del proyecto y un `label` bilingüe. El enlace solo aparece si el proyecto existe y está publicado. Al volver a Conocimientos se recuperan el foco del enlace y la posición de lectura.
- En `src/content/profile.ts`, cada entrada de `profile.bio` es un párrafo en español e inglés. El nombre se agrega en negrita al comienzo del primero. La primera entrada de `education` alimenta el subtítulo académico.
- Para mostrar experiencia, incorporá en `experience` un objeto con `role: copy(...)`, `organization` y `summary: copy(...)`. Cuando el arreglo está vacío también se oculta su enlace en el menú.

### Escenas y movimiento

En `src/components/scene`, `landscape.ts` define la geometría de la red y las montañas en Canvas 2D. `network.ts` mueve los nodos compartidos, ilumina los que se acercan al puntero y propaga una onda con cada clic o toque breve. Al acercarse al horizonte, los pulsos de luz iluminan la malla. `terrain.ts` guarda las cordilleras en tres capas y las desplaza a distintas velocidades en la portada y en Contacto.

`Ambient.tsx` anima las curvas de Proyectos y las conexiones de los márgenes. `motion.ts` gestiona el puntero, el desplazamiento y el ciclo de dibujo. Los eventos son pasivos para respetar el scroll táctil. Las escenas se pausan fuera de pantalla y en pestañas ocultas. La portada se limita a 60 cuadros por segundo en escritorio y 30 en móvil, el paisaje final a 30 y los detalles de fondo a 20.

La presentación ocupa al menos una pantalla. Una flecha permite avanzar a la primera sección disponible. La navegación aparece al dejar atrás la mayor parte de la portada. Hasta 760 px de ancho, la red sigue el margen derecho y cruza el horizonte sobre las tres áreas de interés, que muestran solo sus iconos y títulos. En tablet vertical, el paisaje tiene espacio propio entre la descripción y las áreas. Con movimiento reducido se conserva la escena estática. Si Canvas falla, se mantienen los gradientes y curvas CSS. Para incorporar una escena 3D más adelante, reemplazá el interior de `HeroScene` y conservá su contenedor decorativo, el comportamiento accesible y el diseño móvil.

## Rutas y publicación futura

La SPA usa `/` con anclas, `/projects`, `/projects/:slug` y una vista 404. `vercel.json` prepara la reescritura de rutas de aplicación a `index.html`, excluyendo `/assets/` y rutas con extensión de archivo. La vista 404 la genera React y el servidor estático puede responder HTTP 200. Los títulos y las descripciones cambian en el navegador. Para metadatos por proyecto en el HTML inicial habría que añadir prerenderizado o renderizado en servidor.

Esta versión se desarrolló para revisión local. El comportamiento del alojamiento real queda pendiente de una futura prueba de despliegue.
