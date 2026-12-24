# Sistema de diseño del portfolio

Esta guía describe el diseño actual. Los valores compartidos viven en [globals.css](../src/styles/globals.css). Los módulos CSS de cada componente definen las adaptaciones locales. El [historial de refinamiento](refinement-roadmap.md) conserva las mediciones de etapas anteriores.

## Dirección visual

La presentación pone el nombre de Marcos Coloma a la izquierda y deja que la red ocupe el espacio libre hacia el horizonte. El paisaje reaparece al final de Contacto. Entre ambos extremos, los fondos pierden intensidad para facilitar la lectura.

## Paleta

| Variable | Valor | Uso |
| --- | --- | --- |
| `--bg` | `#0a0a0c` | Fondo de página y transición del paisaje |
| `--surface` | `#121215` | Tarjetas |
| `--raised` | `#1b1b20` | Etiquetas tecnológicas y controles activos |
| `--border` | `#323237` | Contornos |
| `--rule` | `#26262b` | Separación entre filas |
| `--white` | `#f7f7f9` | Títulos y foco |
| `--text` | `#c3c3ca` | Lectura secundaria |
| `--muted` | `#a6a6af` | Información complementaria |
| `--silver` | `#b9bac1` | Líneas de sección y categorías |

## Tipografía

Inter variable se sirve localmente en redonda y cursiva, con pesos de 100 a 900. La escala combina `rem` y ancho de pantalla. Con una raíz de 16 px, el navegador calcula los siguientes tamaños en píxeles.

| Uso | Variable | 320 | 393 | 480 | 760 | 768 | 1440 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Título de sección | `--type-section` | 22 | 22 | 22,6 | 24,7 | 24,76 | 29,8 |
| Categoría y título de tarjeta | `--type-subheading` | 17 | 17 | 17 | 17,12 | 17,14 | 18,48 |
| Cuerpo y descripción de tarjeta | `--type-body` | 16 | 16 | 16 | 16 | 16 | 16,8 |

Los títulos de página y sección usan peso 640. Las categorías y títulos de tarjeta usan peso 590 e interlineado de 1,35. El cuerpo usa interlineado de 1,65 y las fichas limitan los párrafos a 76 ch. El catálogo y las fichas adaptan `--type-page` al ancho disponible. La navegación y los metadatos usan `--type-small`, y las etiquetas e idiomas usan `--type-caption`.

La portada conserva una escala propia. El nombre usa peso 690, con degradado gris en el apellido. El rol usa peso 510. La introducción conserva la cursiva, la línea izquierda y un ancho de hasta 27 em en escritorio, 21,5 em en móvil vertical y 26 em en horizontal de poca altura.

Sobre el fondo liso `--bg`, los contrastes de `--white`, `--text` y `--muted` son 18,49:1, 11,28:1 y 8,19:1. Sobre `--surface` son 17,48:1, 10,67:1 y 7,74:1. Las capas de luz y degradados requieren revisión visual adicional.

## Composición y espaciado

- El contenedor mide el 88 % del ancho hasta un máximo de 1490 px. Pasa al 91 % hasta 1100 px y al 89 % hasta 760 px.
- La portada ocupa como mínimo `100svh`. Puede crecer en pantallas bajas. La flecha de avance tiene un área de 48 × 48 px.
- Entre secciones, `--gap-section` va de 4 a 9 rem. Proyectos conserva `clamp(54px, 9svh, 110px)` al salir de la portada. El pie deja entre 12 y 48 px tras las montañas de inicio. En las demás páginas usa `--gap-footer` de 64 a 112 px.
- Entre bloques, `--gap-block` va de 1,5 a 2,5 rem. Después del título y entre tarjetas, `--gap-heading` va de 1 a 2 rem. Entre una categoría y su texto, `--gap-text` mide 0,5 rem.
- La grilla de proyectos usa dos columnas y tarjetas con radio de 16 px. Las fichas tienen un ancho máximo de 1000 px.
- La cabecera mide entre 68 y 82 px en escritorio y 62 px hasta 760 px. Las anclas reservan su altura y un margen adicional de 26 px para las secciones de contenido.

## Adaptaciones

| Condición | Resultado |
| --- | --- |
| Desde 1201 px y proporción de al menos 17/10 | El nombre ajusta su tamaño a la altura disponible. |
| Hasta 1200 px | Se reducen el nombre y los espacios de la portada. La red ajusta su encuadre por debajo de 1200 px. |
| Desde 761 px en formato cuadrado o vertical | El paisaje ocupa su propio espacio debajo de la presentación. |
| Contenedor de hasta 56,25 rem | La navegación contextual se despliega mediante un botón de menú. |
| Contenedor de hasta 53,125 rem | Las decisiones pasan a una columna. |
| Contenedor de hasta 47,5 rem | Proyectos, conocimientos, biografía y contacto pasan a una columna. |
| Hasta 760 px en vertical | El nombre ocupa dos líneas y la red sigue el margen derecho antes de cruzar el horizonte. |
| Hasta 760 px y altura de 720 px o menos | El nombre vuelve a una línea. |
| Horizontal desde 761 px de ancho y entre 541 y 680 px de alto | Se acortan los espacios verticales de la portada. |
| Horizontal desde 440 px de ancho y hasta 540 px de alto | El texto ocupa la izquierda y la red se ve a la derecha. La portada puede crecer al ampliar el texto. |
| Horizontal hasta 540 px de alto y cabecera de 30 a 56,25 rem | El menú desplegable muestra dos columnas de enlaces con una altura mínima de 48 px. Por debajo de 30 rem vuelve a una columna. |
| Contenedor de hasta 30 rem | El icono de proyecto se ubica sobre el texto. |
| Contenedor menor a 19,5 rem | Se oculta el trazo decorativo para dar espacio al título de sección. |
| Contenedor menor a 15 rem | El nombre ajusta su tamaño al ancho disponible. |

## Proyectos destacados

La portada muestra cuatro tarjetas en dos columnas. En la primera fila aparecen Kinesiología y MiniMars. En la segunda, Realtime Collaboration y ExpenseTracker. Hasta 47,5 rem de ancho disponible, las tarjetas se apilan en ese mismo orden. «Ver todos» lleva al catálogo, donde también se encuentra la API de productos y favoritos.

Las capturas WebP se muestran completas dentro de un marco común de proporción 20:9. Al pasar el puntero o enfocar la tarjeta recuperan su brillo original. La etiqueta superior identifica los proyectos colaborativos. Las tecnologías se alinean al pie.

Las tarjetas con ficha son enlaces con foco visible y flecha. Las capturas decorativas llevan texto alternativo vacío. Kinesiología muestra «Próximamente» y carece de imagen, flecha y enlace. La navegación entre fichas omite este proyecto.

## Fichas de proyecto

La primera fila reúne el retorno y los enlaces disponibles al repositorio o a la demo. La categoría y el título identifican el proyecto. Las fichas provisionales muestran el resumen, las tecnologías, la captura y un aviso de que la ficha técnica está en preparación.

En las fichas completas, el texto de apertura plantea el problema y el primer encabezado de segundo nivel presenta la decisión principal. Si hay una ilustración, aparece al lado de la respuesta y pasa debajo en anchos de hasta 42 rem.

Las decisiones restantes relacionan cada título con su explicación. Las funcionalidades y las tecnologías se muestran en paralelo y se apilan hasta 53,125 rem. Los grupos de tecnologías usan una lista de descripción que pasa a una columna cuando su contenedor mide menos de 26 rem.

La arquitectura cierra el contenido técnico. El enlace al siguiente proyecto identifica el destino por su título. El botón Atrás del navegador vuelve a la ficha anterior y recupera el foco del enlace utilizado. El retorno a la lista lleva a la tarjeta original.

## Diagramas de arquitectura

Cada sistema tiene un servidor central resaltado. Las flechas indican el sentido de los datos representados. En la API se sigue la solicitud HTTP hasta Spring Boot y la escritura de favoritos en PostgreSQL mediante JPA. En Realtime, WebSocket permite enviar acciones y recibir cambios. SSE entrega el estado a la pantalla, que ordena los productos por votos. En ambos casos la rama de DummyJSON muestra la consulta y la respuesta del catálogo.

Desde 47 rem de ancho disponible, el recorrido principal se lee de izquierda a derecha y el catálogo queda debajo del servidor. Con menos espacio, la entrada aparece arriba y las dos ramas se alinean debajo. Las etiquetas se mantienen horizontales. Por debajo de 16 rem se muestran las tres descripciones que también usan los lectores de pantalla. El gráfico es estático y sus flechas e iconos adoptan el color del texto del sistema en modo de colores forzados.

## Conocimientos

La lectura empieza por Backend y sistemas, continúa con Otras competencias y termina con Áreas de interés. Cloud e infraestructura aparece a la izquierda y Ciberseguridad a la derecha. Las herramientas de IA generativa se agrupan en Otras competencias. En Sobre mí, el nivel de inglés acompaña a la ubicación y la formación conserva su propia columna.

Cada grupo tiene un encabezado de nivel 3 y una lista de descripción. El título del primer grupo se destaca en blanco. Hasta 70 rem de ancho, los títulos pasan de la columna lateral a la parte superior de cada grupo. Hasta 47,5 rem, las categorías se apilan en el orden de lectura. Los ejemplos enlazan a fichas publicadas y conservan un área interactiva de al menos 44 px de alto.

## Contacto y pie

GitHub, LinkedIn y el CV opcional llevan una flecha diagonal. El correo y el teléfono muestran la acción y el dato de contacto. Hasta 47,5 rem, los perfiles preceden al correo y al teléfono en una sola columna. Si faltan ambos datos, se conservan los enlaces disponibles.

El botón de 44 × 44 px copia únicamente la dirección de correo. La confirmación dura 2,5 segundos y se anuncia con `role="status"`. Por debajo de 19 rem el botón y la confirmación pasan debajo del enlace. Cuando el navegador impide la copia, un campo de solo lectura recibe el foco y selecciona la dirección para copiarla manualmente.

El pie conserva el copyright en todas las rutas. «Volver arriba» aparece solo si la página permite desplazarse y devuelve el foco al contenido principal.

## Componentes y comportamiento

| Componente | Responsabilidad |
| --- | --- |
| [Layout](../src/components/Layout.tsx) | Idioma, cabecera contextual, menú, restauración del desplazamiento, foco y pie. |
| [Home](../src/pages/Home.tsx) | Presentación, áreas de interés, conocimientos, biografía, formación y composición de las secciones. |
| [Contact](../src/components/Contact.tsx) | Enlaces de perfil, correo, llamada y copia de la dirección. |
| [Shared](../src/components/Shared.tsx) | Encabezados de sección, tarjetas enlazadas y etiquetas. La tarjeta muestra hasta cuatro tecnologías seleccionadas. |
| [Projects](../src/pages/Projects.tsx) | Catálogo, fichas técnicas, navegación entre proyectos y vista 404. |
| [ArchitectureDiagram](../src/components/ArchitectureDiagram.tsx) | Nodos y canales de cada sistema, flechas y descripción textual equivalente. |
| [HeroScene](../src/components/scene/HeroScene.tsx) | Dos superficies Canvas 2D para el terreno y la red. |
| [Ambient](../src/components/scene/Ambient.tsx) y [ClosingLandscape](../src/components/scene/ClosingLandscape.tsx) | Curvas y conexiones laterales en las secciones, paisaje invertido en el cierre. |

Los iconos de Lucide acompañan texto o controles con nombre accesible. La flecha diagonal se reutiliza en tarjetas y enlaces de contacto. La dirección de las flechas del diagrama también se comunica con texto para lectores de pantalla.

## Movimiento y accesibilidad

[motion.ts](../src/components/scene/motion.ts) limita la portada en reposo a 30 dibujos por segundo. En escritorio, permite hasta 60 mientras se mueve el puntero, durante los 700 ms de desaceleración y mientras se propaga una onda. En ventanas de hasta 760 px se mantienen los 30. El paisaje final tiene un límite de 30 y los fondos de lectura, de 20. El rendimiento real depende del dispositivo.

El [seguimiento del puntero](../src/components/scene/pointer.ts) tarda unos 350 ms en cubrir el 90 % de un cambio brusco de posición. Al salir de la escena, la influencia se desvanece en la última posición. Los nodos suavizan tanto el desplazamiento como el brillo. El clic y el toque breve mantienen la onda en el punto de contacto. Las tres capas de montañas se desplazan con distinta amplitud y la respuesta es menor en el cierre.

La presentación entra en menos de 800 ms. Al recorrer la página, los títulos y las capturas de los proyectos entran una vez con `--entrance` de 520 ms y hasta 8 px de recorrido. Las zonas interactivas de las tarjetas mantienen su posición. El menú, la cabecera y las flechas de los enlaces usan `--feedback` de 240 ms.

Los clics o toques rápidos cerca de los nodos activan [Neural Overload](../src/components/scene/overload.ts). La iluminación plateada y los destellos azules siguen la intensidad de la red. El desplazamiento queda bloqueado desde el colapso hasta el final de la recuperación, durante 6,65 segundos. Escape permite cancelar el efecto y la flecha permite continuar a Proyectos.

Con movimiento reducido, la escena permanece fija y se desactivan transiciones y animaciones CSS. Los lienzos decorativos quedan fuera del árbol de accesibilidad. El sitio incluye salto al contenido, foco visible de 2 px, cierre del menú con Escape y textos en ES y EN. Al revisar cambios, comprobá el recorrido con teclado, la lectura con fondos activos y las alternativas sin Canvas ni almacenamiento local.
