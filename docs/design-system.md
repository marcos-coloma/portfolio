# Sistema de diseño · v1.0.0

Esta guía describe la versión etiquetada. Para evaluar una modificación, compará su resultado con los [criterios de la etapa correspondiente](refinement-roadmap.md). Los valores compartidos viven en [globals.css](../src/styles/globals.css). Los módulos CSS de cada componente definen las adaptaciones locales.

## Dirección visual

La presentación pone el nombre de Marcos Coloma a la izquierda y deja que la red ocupe el espacio libre hacia el horizonte. El paisaje reaparece al final de Contacto. Entre ambos extremos, los fondos pierden intensidad para facilitar la lectura.

## Paleta

| Variable | Valor | Uso |
| --- | --- | --- |
| `--bg` | `#0a0a0c` | Fondo de página y transición del paisaje |
| `--surface` | `#121215` | Tarjetas y diagramas |
| `--raised` | `#1b1b20` | Etiquetas tecnológicas y nodos de los diagramas |
| `--border` | `#323237` | Contornos |
| `--rule` | `#26262b` | Separación entre filas |
| `--white` | `#f7f7f9` | Títulos y foco |
| `--text` | `#c3c3ca` | Lectura secundaria |
| `--muted` | `#a6a6af` | Información complementaria |
| `--silver` | `#b9bac1` | Líneas de sección y categorías |

## Tipografía

Inter variable se sirve localmente en redonda y cursiva, con pesos disponibles de 100 a 900. El cuerpo hereda una altura de línea de 1,55. Los encabezados generales usan peso 620, altura de línea de 1,22 y espaciado de −0,025 em.

| Elemento | Tratamiento de la v1 |
| --- | --- |
| Nombre | Peso 690. En escritorio usa entre 4,3 y 6,45 rem, con ajustes por proporción y ancho. El apellido lleva un degradado gris. |
| Rol | Peso 510. Entre 1,8 y 2,4 rem en escritorio. |
| Introducción | Cursiva, borde izquierdo y hasta 27 em en escritorio. En móvil se limita a 21,5 em. |
| Título de sección | Entre 1,35 y 1,9 rem en escritorio, 1,14 rem hasta 760 px y 1,04 rem hasta 480 px. |
| Categorías de conocimientos | 1,06 rem y peso 580. La inversión de jerarquía en móvil está registrada en la auditoría. |
| Ficha de proyecto | Título entre 2,15 y 4,8 rem. Párrafos de hasta 76 ch con altura de línea de 1,78. |

## Composición y espaciado

- El contenedor mide el 88 % del ancho hasta un máximo de 1490 px. Pasa al 91 % hasta 1100 px y al 89 % hasta 760 px.
- La portada ocupa como mínimo `100svh`. Puede crecer en pantallas bajas. La flecha de avance tiene un área de 48 × 48 px.
- Las secciones se separan con `clamp(86px, 9.5vw, 172px)`. Proyectos usa `clamp(54px, 9svh, 110px)` al salir de la portada.
- La grilla de proyectos usa dos columnas, un espacio de 18 a 32 px y tarjetas con radio de 16 px. Las fichas tienen un ancho máximo de 1000 px.
- La cabecera mide entre 68 y 82 px en escritorio y 62 px hasta 760 px. Las anclas reservan su altura y un margen adicional de 26 px para las secciones de contenido.

## Adaptaciones

| Condición | Resultado |
| --- | --- |
| Desde 1201 px y proporción de al menos 17/10 | El nombre ajusta su tamaño a la altura disponible. |
| Hasta 1200 px | Se reducen el nombre y los espacios de la portada. La red ajusta su encuadre por debajo de 1200 px. |
| Desde 761 px en formato cuadrado o vertical | El paisaje ocupa su propio espacio entre descripción y áreas. |
| Hasta 900 px | La navegación contextual se despliega mediante un botón de menú. |
| Hasta 850 px | Los flujos de arquitectura se leen en vertical y las decisiones pasan a una columna. |
| Hasta 760 px | Nombre en dos líneas, red sobre el margen derecho y tres áreas con icono y título. Proyectos, conocimientos, biografía y contacto pasan a una columna. |
| Hasta 760 px y altura de 720 px o menos | El nombre vuelve a una línea. |
| Hasta 480 px | El icono de proyecto se ubica sobre el texto. Se reducen los encabezados de sección. |
| Hasta 380 px | Se oculta la línea decorativa que precede a los títulos de sección. |

## Componentes y comportamiento

| Componente | Responsabilidad |
| --- | --- |
| [Layout](../src/components/Layout.tsx) | Idioma, cabecera contextual, menú, restauración del desplazamiento, foco y pie. |
| [Home](../src/pages/Home.tsx) | Presentación, accesos, áreas de interés, conocimientos, biografía, formación y contacto. |
| [Shared](../src/components/Shared.tsx) | Encabezados de sección, tarjetas enlazadas y etiquetas. Las cuatro primeras tecnologías aparecen en la tarjeta. |
| [Projects](../src/pages/Projects.tsx) | Catálogo, fichas técnicas, diagramas direccionales y vista 404. |
| [HeroScene](../src/components/scene/HeroScene.tsx) | Dos superficies Canvas 2D para el terreno y la red. |
| [Ambient](../src/components/scene/Ambient.tsx) y [ClosingLandscape](../src/components/scene/ClosingLandscape.tsx) | Curvas y conexiones laterales en las secciones, paisaje invertido en el cierre. |

Los iconos de Lucide acompañan texto o controles con nombre accesible. La flecha diagonal se reutiliza en tarjetas y enlaces de contacto. La dirección de las flechas del diagrama también se comunica con texto para lectores de pantalla.

## Movimiento y accesibilidad

[motion.ts](../src/components/scene/motion.ts) limita la frecuencia de dibujo. Los límites son 60 cuadros por segundo para la portada en escritorio, 30 en móvil y en el cierre, y 20 para los fondos. Son máximos de diseño. El rendimiento real depende del dispositivo.

La red responde a proximidad, clic y toque breve. Las tres capas de montañas se desplazan con distinta amplitud. El contenido conserva los gestos nativos de desplazamiento. Las entradas de encabezados y tarjetas duran 520 ms y ocurren una vez por montaje. El pie queda estático.

Con movimiento reducido, la escena permanece fija y se desactivan transiciones y animaciones CSS. Los lienzos decorativos quedan fuera del árbol de accesibilidad. El sitio incluye salto al contenido, foco visible de 2 px, cierre del menú con Escape y textos en ES y EN. Al revisar cambios, comprobá el recorrido con teclado, la lectura con fondos activos y las alternativas sin Canvas ni almacenamiento local.
