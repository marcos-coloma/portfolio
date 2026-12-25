# Marcos Coloma · Portfolio

**[Ver portfolio en línea](https://marcos-coloma.vercel.app/)**

Portfolio personal en español e inglés, con foco en backend y sistemas. Incluye una portada interactiva en Canvas 2D, un catálogo de proyectos y fichas técnicas. Está hecho con React, TypeScript y Vite.

## Correr en local

Usá Node.js 24.11.1 o posterior y pnpm 11.12.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Abrí [localhost:5173](http://localhost:5173) o la dirección que indique Vite. El archivo `index.html` necesita el servidor de desarrollo para cargar los módulos.

## Dónde editar cada cosa

| Contenido | Archivo |
| --- | --- |
| Presentación, biografía, idiomas, formación y contacto | [profile.ts](src/content/profile.ts) |
| Conocimientos y áreas de interés | [skills.ts](src/content/skills.ts) |
| Tarjetas, orden, enlaces y fichas | [projects.ts](src/content/projects.ts) |
| Capturas WebP e ilustraciones SVG | [screenshots](src/content/screenshots/) · [illustrations](src/content/illustrations/) |
| Textos de interfaz en español e inglés | [i18n.ts](src/app/i18n.ts) |
| Portada, catálogo y fichas | [Home.tsx](src/pages/Home.tsx) · [Projects.tsx](src/pages/Projects.tsx) |
| Red, montañas y Neural Overload | [scene](src/components/scene/) |
| Tipografía, paleta base y estilos compartidos | [globals.css](src/styles/globals.css) |

## Proyectos

En [projects.ts](src/content/projects.ts), `published` incluye una tarjeta en el catálogo y `featured` la destaca en la portada. El orden del arreglo determina el orden de lectura. «Ver todos» aparece cuando hay más proyectos en el catálogo que en la portada.

| Estado de la ficha | Campo `details` | Proyectos |
| --- | --- | --- |
| Próximamente, sin enlace | `'upcoming'` | Kinesiología |
| Ficha provisional | `'preview'` | MiniMars y ExpenseTracker |
| Ficha técnica completa | Objeto con contexto, tecnologías, funcionalidades, arquitectura y decisiones | Realtime Collaboration y Web II |

Para ampliar una ficha, conservá su `slug` y completá los campos del [tipo Project](src/content/types.ts) en ambos idiomas. Usá `collaborative: true` para identificar los proyectos en equipo.

## Contacto y despliegue

El sitio funciona sin variables de entorno. Para mostrar el correo o el teléfono, copiá [.env.example](.env.example) a `.env.local`, completá `VITE_CONTACT_EMAIL` o `VITE_CONTACT_PHONE` y reiniciá Vite. El CV se muestra al definir `contacts.cv` en [profile.ts](src/content/profile.ts).

**Los valores `VITE_*` quedan visibles en la compilación.** Mantené los secretos fuera de esas variables y de los archivos de contenido.

En Vercel, usá `pnpm build` y el directorio de salida `dist/`. [vercel.json](vercel.json) permite abrir directamente `/projects` y `/projects/:slug`. Si configurás datos de contacto en Vercel, volvé a compilar para aplicar los cambios.

## Verificación

```sh
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
```

El build comprueba los tipos. Playwright usa esa compilación y levanta su propio servidor en el puerto 4173. En Windows usa Edge. En otros sistemas, instalá Chromium con `pnpm exec playwright install chromium`. Para revisar el build manualmente, ejecutá `pnpm preview` al terminar las pruebas.

[Sistema de diseño](docs/design-system.md) · [Registro de cambios](CHANGELOG.md) · [Historial de refinamiento](docs/refinement-roadmap.md)
