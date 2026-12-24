# Historial de refinamiento del portfolio

Este documento conserva el plan original posterior a la [v1.0.0](audits/v1.0.0.md) y las mediciones realizadas en cada etapa. Las ramas y las cifras de las pruebas son referencias históricas. El [README](../README.md) describe el uso actual y el [registro de cambios](../CHANGELOG.md) resume lo incorporado a `main`.

## Seguimiento

| Etapa | Objetivo | Estado | Prioridad | Complejidad | Depende de | Rama |
| --- | --- | --- | --- | --- | --- | --- |
| 00 | Consolidar la v1 | Completa | Alta | Baja | — | `codex/portfolio-v1` |
| 01 | Pausar dibujos innecesarios | Integrada en `develop` | Alta | Baja | 00 | `fix/canvas-performance` |
| 02 | Simplificar navegación y retornos | Integrada en `develop` | Alta | Baja | 00 | `fix/navigation-consistency` |
| 03 | Unificar tipografía y espacios | Integrada en `develop` | Alta | Media | 00 | `refactor/design-system` |
| 04 | Diferenciar proyectos destacados | Integrada en `develop` | Muy alta | Alta | 02, 03 | `feat/featured-projects` |
| 05 | Mejorar lectura de fichas | Integrada en `develop` | Muy alta | Alta | 04 | `feat/project-details` |
| 06 | Rediseñar diagramas técnicos | Integrada en `develop` | Alta | Alta | 05 | `feat/architecture-diagrams` |
| 07 | Priorizar conocimientos | Integrada en `develop` | Alta | Media | 03 | `refactor/skills-section` |
| 08 | Personalizar la biografía | Integrada en `develop` | Media | Media | 07 | `refactor/about-section` |
| 09 | Adaptar ventanas de poca altura | Integrada en `develop` | Media | Media | 03, 04, 05, 06, 07, 08 | `fix/responsive-landscape` |
| 10 | Afinar contacto y pie | Integrada en `develop` | Media | Baja | 02, 03 | `feat/contact-improvements` |
| 11 | Revisar movimiento secundario | Integrada en `develop` | Media | Media | 01, 04, 06, 09, 10 | `refactor/motion-polish` |
| 12 | Cerrar el ciclo de refinamiento | Cierre en `main`, sin nueva etiqueta | Alta | Media | 01 a 11 | `main` |

## Trabajo por etapa

Las etapas se integraron en `develop`. La rama `codex/portfolio-v1` conserva el cierre original y `main` reúne el trabajo posterior. Los commits se agrupan por responsabilidad.

En etapas visuales, comparar primero la propuesta con las [decisiones adoptadas](design-decisions.md). Revisar el resultado en escritorio y móvil, en ES y EN, con teclado y con movimiento reducido. Para cada cierre, registrar pruebas, limitaciones y commit en el seguimiento. Los comandos comunes están en el [README](../README.md).

## Alcance, aceptación y pruebas

### 00 · Consolidación

- **Alcance.** Guardar la interactividad, documentar diseño y auditoría, identificar la versión y preparar la rama de integración.
- **Aceptación.** El tag anotado `v1.0.0` y la rama inicial `develop` apuntan al mismo commit. Los valores de contacto locales y archivos generados quedan fuera de Git.
- **Pruebas.** Instalación con lockfile congelado, lint, tipos, Vitest, build, Playwright, revisión del índice y comprobación de referencias Git.

### 01 · Canvas

- **Alcance.** A1 de la auditoría. Revisar el criterio de visibilidad en la presentación y su interacción con la cabecera fija.
- **Aceptación.** La red deja de dibujarse cuando solo queda una franja cubierta. Vuelve a animarse al regresar, sin saltos, y conserva la respuesta a clic y toque.
- **Pruebas.** Repetir la medición de A1 tras usar la flecha, al desplazarse manualmente y al volver al inicio. Comprobar también pestaña oculta y movimiento reducido.

**Resultado · `5fabda0878`.** La zona observada descuenta la altura de la cabecera contextual mientras está montada. La red y el terreno conservan sus dimensiones y solo se animan si queda superficie visible. Los fondos de las demás secciones mantienen su propio ciclo.

Se contaron llamadas a `clearRect` de la red durante un segundo en Edge. La columna de desplazamiento manual corresponde a dejar 40 px bajo la cabecera. Cada par compara la v1 con la corrección.

| Ventana | Flecha a Proyectos | Desplazamiento manual | Al volver al inicio |
| --- | ---: | ---: | ---: |
| 1440 × 900 | 61 → 0 | 61 → 0 | 61 → 60 |
| 1920 × 1080 | 61 → 0 | 61 → 0 | 61 → 60 |
| 393 × 852 | 0 → 0 | 31 → 0 | 31 → 30 |

El terreno también registró cero dibujos durante las pausas. Las diferencias de una llamada al volver están dentro de la variación de la muestra. Se verificó la onda de clic después del regreso. Pasaron lint, tipos, compilación, 7 pruebas unitarias y 25 de navegador, incluidas las de toque y movimiento reducido.

La ventana móvil se emuló en Edge. La instancia sin interfaz mantuvo `visibilityState` en `visible` al alternar pestañas. Se simuló `document.hidden` con el evento `visibilitychange` y se verificaron la pausa y la reanudación. Queda pendiente corroborar ese caso con una pestaña real en segundo plano.

### 02 · Navegación

- **Alcance.** A2. Revisar «Ver todos», «Volver a proyectos», «Inicio» y «Volver arriba». Mantener la ruta del catálogo.
- **Aceptación.** El catálogo sigue accesible por URL. Cada acceso visible ofrece un destino útil y el retorno conserva contexto, foco y desplazamiento.
- **Pruebas.** Casos con cero destacados, todos destacados y selección parcial. Recorrer catálogo y ficha con teclado, historial y menú móvil. Actualizar las expectativas de Playwright.

**Resultado · `5756e94622`.** El inicio muestra «Ver todos» cuando hay una selección parcial de proyectos publicados. El catálogo conserva su ruta y «Inicio» en la cabecera. Las fichas recuperan la tarjeta de origen al volver desde el detalle. Un acceso directo ofrece «Ver catálogo». El pie detecta si hay desplazamiento vertical y actualiza «Volver arriba» al cambiar el tamaño de la ventana.

Pasaron lint, tipos, compilación, 10 pruebas unitarias y 30 de navegador. Se verificaron teclado, historial, foco, posición de lectura, menú móvil, rutas directas y accesibilidad automática. En Edge local se probaron también las tres configuraciones de destacados con variantes en memoria, sin modificar los proyectos guardados. La revisión móvil se hizo con tamaños de pantalla emulados.

### 03 · Sistema de diseño

- **Alcance.** A3. Revisar encabezados, texto, espacios entre secciones y reglas compartidas. Contrastar las variantes de portada por separado.
- **Aceptación.** Secciones, categorías y cuerpo se distinguen con claridad en todos los anchos. La escala aprobada queda en la [guía de diseño](design-system.md).
- **Pruebas.** Medir tamaños calculados en 320, 393, 480, 760, 768 y 1440 px. Revisar saltos de línea, ampliación de texto y contraste.

**Resultado · `271db96dc6`.** Los títulos de sección superan en tamaño y peso a las categorías en los seis anchos. En 393 px, «Conocimientos» pasó de 16,64 a 22 px, las categorías de 16,96 a 17 px y el texto de 15,36 a 16 px. La [guía](design-system.md) registra las medidas, los espacios y el contraste sobre fondos lisos.

En portada se compararon el nombre blanco, el degradado continuo, una versión sin línea ni cursiva y una fuente alternativa. Se conservan Inter, el apellido plateado y la introducción en cursiva para distinguir el nombre de la red y la voz personal del rol. Cuando el texto ampliado ocupa la zona de los nodos, se atenúa el fondo en formato horizontal.

Pasaron lint, tipos, compilación, 10 pruebas unitarias y 32 de navegador, incluidas las de teclado y accesibilidad automática. Se revisaron en Edge cuatro rutas en ES y EN con ocho anchos y tamaño de fuente raíz al 100 %, 125 % y 200 %. Las 192 combinaciones quedaron sin desplazamiento horizontal de página. La revisión móvil se hizo con ventanas emuladas y la ampliación se simuló mediante CSS.

### 04 · Destacados

- **Alcance.** Diferenciar la API de favoritos y el sistema colaborativo mediante representaciones de su funcionamiento. Comparar composición compacta y extendida.
- **Aceptación.** Se reconoce el problema de cada proyecto y su aporte técnico antes de abrir la ficha. Los elementos gráficos siguen la identidad de la portada y dejan visibles los enlaces.
- **Pruebas.** Comparar capturas con uno y dos destacados, títulos largos y anchos pequeños. Verificar foco y apertura con teclado y toque.

**Resultado · `c1e788df6a`.** Dos ilustraciones SVG y sus descripciones bilingües presentan el control de permisos de la API y el uso de WebSocket y SSE en la votación. A 1440 px se compararon dos columnas (483 px de alto para la sección) y dos filas extendidas (502 px). Se eligieron las columnas para comparar las tecnologías y los diagramas a la misma altura. Un destacado único aprovecha la fila completa. El catálogo conserva sus tarjetas compactas.

Pasaron lint, tipos, compilación, 10 pruebas unitarias y 34 de navegador. En Edge se verificaron navegación por teclado, toque emulado, foco al volver y accesibilidad automática. Se probaron uno y dos destacados, títulos largos y el enlace al catálogo con variantes temporales. En las tarjetas reales se comprobaron 12 anchos de 320 a 1920 px, ES y EN, con fuente raíz al 100 %, 125 % y 200 %, sin desbordes internos. Las pruebas móviles usaron emulación.

### 05 · Fichas

- **Alcance.** A4. Ordenar problema, solución y decisiones, agrupar tecnologías por función y revisar los enlaces entre proyectos.
- **Aceptación.** Cada ficha permite localizar la principal decisión técnica al comienzo de la lectura. Los contenidos, enlaces y limitaciones se pueden contrastar con el proyecto.
- **Pruebas.** Abrir las dos rutas directamente y desde inicio. Revisar enlaces opcionales, idioma, orden de encabezados, 404 y retorno.

**Resultado · `21ac408b0b`.** En 393 × 852 la primera decisión técnica de Realtime Collaboration comienza a 396 px del inicio. En la etapa anterior, el bloque de decisiones comenzaba a 2084 px. En la API pasó de 1986 a 405 px. Las dos respuestas entran completas en la primera pantalla en ES y EN. Las fichas ahora agrupan las tecnologías por función. La altura móvil total aumentó de 2890 a 3186 px en Realtime y de 2740 a 3080 px en la API. El diagrama conserva el formato de la etapa 04 hasta la revisión de arquitectura.

Se contrastaron los permisos de origen y destino con `ListaServiceImpl` y el README de Web II. Para Realtime se revisaron el README, `ProductService` y las decisiones funcionales sobre desconexión, reconexión y fallos parciales. «Siguiente proyecto» conserva la ruta de vuelta a la tarjeta original.

Pasaron lint, tipos, compilación, 12 pruebas unitarias y 37 de navegador. Se comprobaron los dos idiomas, la jerarquía de encabezados, el acceso directo, el foco, el historial, las rutas 404 y el regreso al inicio y al catálogo. En Edge se revisaron ambas fichas en 12 anchos de 320 a 1440 px con fuente raíz al 100 %, 125 % y 200 %. Las combinaciones de enlaces opcionales y el caso de un único proyecto publicado se probaron con datos temporales. La revisión móvil se hizo con emulación.

### 06 · Arquitectura

- **Alcance.** A4. Adaptar cada flujo al sistema que describe. Evaluar un servidor compartido para los canales de Realtime Collaboration.
- **Aceptación.** El lector distingue participantes, servidor, ranking y catálogo. Se conservan el sentido y el propósito de cada conexión, también sin animación y mediante texto.
- **Pruebas.** Contrastar ambos diagramas con las fichas. Comparar la altura móvil con los 669 px de referencia y revisar el ancho alrededor de 850 px, etiquetas en inglés y lectura asistida.

**Resultado · `9ceee585e5`.** Cada diagrama muestra un servidor compartido. La API distingue el acceso al catálogo de la escritura en PostgreSQL. En Realtime, la pantalla recibe el estado por SSE y ordena los productos por votos. Se corrigió esta explicación en la tarjeta y la ficha tras revisar `docs/protocol.md`, `SSEBroadcaster.ts` y `RankingList.tsx` del proyecto.

En 393 × 852 ambos diagramas miden 368 px de alto. Realtime medía 669 px en la auditoría original y 662 px en la etapa 05. La API medía 573 px en la etapa 05. En 1440 px el nuevo diseño ocupa 323 px de alto, frente a 241 y 174 px respectivamente.

Pasaron lint, tipos, compilación, 12 pruebas unitarias y 39 de navegador. En Edge se probaron 14 anchos entre 320 y 1440 px, incluidos 849, 850 y 851 px, en ES y EN con fuente raíz al 100 %, 125 % y 200 %. Se revisaron las descripciones en el árbol de accesibilidad y la presentación con movimiento reducido y colores forzados. La comprobación móvil fue emulada y quedó pendiente la escucha con un lector de pantalla real.

### 07 · Conocimientos

- **Alcance.** Organizar competencias principales, complementarias y áreas de interés. Evaluar vínculos a usos reales en proyectos.
- **Aceptación.** Backend y sistemas se identifican como foco. Seguridad e IA se presentan como áreas que Marcos quiere profundizar a partir de sus conocimientos básicos. Cada ejemplo remite a una implementación verificable.
- **Pruebas.** Revisar orden de lectura en una y dos columnas, categorías largas y referencias a proyectos ocultos.

**Resultado · `345168a99b`.** Las ocho categorías se distribuyen entre Backend y sistemas, Otras competencias y Áreas de interés. La portada y la sección distinguen el interés por profundizar en seguridad informática e inteligencia artificial de los estudios universitarios en curso. Los ejemplos de permisos y votación enlazan a las fichas y permiten volver a la posición y al enlace originales.

Pasaron lint, tipos, compilación, 12 pruebas unitarias y 41 de navegador. Se revisaron ambas versiones en Edge con 14 anchos entre 320 y 1920 px y fuente raíz al 100 %, 125 % y 200 %. Se probaron títulos largos y variantes temporales con uno y dos proyectos ocultos. La revisión móvil se hizo con emulación. En 393 px de ancho, la sección pasó de 977 a 1147 px de alto al incorporar los encabezados y enlaces.

### 08 · Sobre mí

- **Alcance.** Diferenciar la biografía de la introducción y conservar la formación y la ubicación.
- **Aceptación.** Cada párrafo aporta información confirmada por Marcos. El inglés preserva el sentido de la versión en español.
- **Pruebas.** Revisión editorial de ambas versiones, legibilidad móvil y comportamiento sin datos opcionales.

**Resultado · `96149668a0`.** La biografía conserva el texto aprobado por Marcos en dos párrafos y su traducción al inglés. La presentación en negrita abre el primer párrafo. El segundo describe el final de la carrera y la búsqueda de una oportunidad profesional. Se mantienen la formación y la ubicación.

Pasaron lint, tipos, compilación, 12 pruebas unitarias y 41 de navegador. En Edge se comprobó la coincidencia exacta del español y se revisaron ambos idiomas en cinco anchos entre 320 y 1440 px con texto al 100 % y al 200 %. También se verificaron la navegación por teclado y las variantes sin ubicación, sin formación y sin ambas. La revisión móvil fue emulada.

### 09 · Formato horizontal

- **Alcance.** A5. Revisar composición de portada, menú y legibilidad en poca altura.
- **Aceptación.** El texto y la red se distinguen, la continuación del recorrido es clara y ningún control se solapa o queda inaccesible. El formato vertical mantiene la composición aprobada.
- **Pruebas.** Comparar 667 × 375 y 844 × 390 con A5. Rotar el dispositivo emulado y revisar también 393 × 852, 768 × 1024 y 1024 × 768.

**Resultado · `b8e62379ed`.** Con el tamaño de texto predeterminado, la portada en español pasó de 658 a 375 px en 667 × 375 y de 646 a 390 px en 844 × 390. Las tres áreas y la flecha quedan a la vista en ambos idiomas. El menú aprovecha dos columnas cuando hay espacio. Al girar el dispositivo desde el inicio de una sección seleccionada, se conservan la posición del título y el menú abierto.

Pasaron lint, tipos, compilación, 12 pruebas unitarias y 44 de navegador. En Edge se revisaron 568 × 320, 667 × 375, 844 × 390, 915 × 412 y 1024 × 600 en ES y EN con texto al 100 % y al 200 %. Al ampliar el texto, la portada crece y se recorre con desplazamiento vertical. Se probó el giro entre 393 × 852 y 852 × 393, incluido el cierre del menú con Escape y la navegación táctil. Las capturas con movimiento reducido conservaron la composición en 393 × 852, 768 × 1024, 1024 × 768, 1366 × 768 y 1440 × 900. La revisión móvil fue emulada.

### 10 · Contacto

- **Alcance.** Distinguir enlaces de perfil, correo y llamada. Evaluar copia del correo con confirmación accesible. Conservar el cierre visual.
- **Aceptación.** Los datos ausentes se ocultan. Si se añade copia, el usuario puede recuperar el correo aunque el portapapeles esté bloqueado.
- **Pruebas.** Validar con y sin variables locales, comprobar destinos sin iniciar llamadas ni enviar mensajes, y revisar el pie en páginas cortas y largas.

**Resultado · `de22c8cf47`.** Los perfiles acompañan a «Hablemos». El correo y el teléfono muestran acciones distintas. El botón de copia confirma el resultado en ES y EN. Si el navegador no permite copiar, un campo selecciona la dirección para la copia manual. El pie queda más cerca del paisaje y conserva el retorno al inicio en las páginas largas.

Pasaron lint, tipos, compilación, 13 pruebas unitarias y 46 de navegador. Se revisó el cierre en Edge con ambos idiomas, anchos de 320 a 1903 px y texto al 100 % y al 200 %. Se comprobó la vista sin variables locales en 393 y 1440 px. Se simularon la copia, el rechazo y la ausencia de la API sin modificar el portapapeles del equipo. Se verificaron los destinos sin iniciar llamadas ni enviar correos. La revisión móvil fue emulada.

### 11 · Movimiento

- **Alcance.** Revisar las entradas de secciones y tarjetas, el movimiento ambiental y la transición al paisaje final.
- **Aceptación.** La portada concentra la atención. La lectura, el foco y las acciones permanecen estables durante el desplazamiento. El modo reducido conserva el contenido.
- **Pruebas.** Regresión de A1, navegación rápida entre anclas, puntero, toque, ausencia de Canvas y cambio de preferencia de movimiento durante la sesión.

**Resultado · `7475714a5f` y `86386cee12`.** El seguimiento amortigua los cambios de dirección y la salida del puntero. La respuesta de posición de la red y las montañas de portada se redujo un 25 %. Los fondos laterales pierden brillo de forma gradual. Las entradas de los títulos y las ilustraciones mantienen quietos los enlaces. En 568 × 320 las áreas de interés aparecen mediante opacidad para dejar libre la flecha.

En Edge a 1440 × 900 se midió el seguimiento de un cambio de 800 px y se contaron dibujos mediante `clearRect` durante un segundo. Las cifras son muestras locales de actividad del Canvas. El consumo de CPU y GPU depende también del costo de cada dibujo.

| Medición | Etapa 10 | Etapa 11 |
| --- | ---: | ---: |
| Tiempo del seguimiento hasta el 90 % del recorrido | 199 ms | 359 ms |
| Tiempo hasta perder el 90 % de la influencia al salir | 199 ms | 335 ms |
| Dibujos de red y terreno con el cursor quieto sobre la portada | 61 y 61 | 30 y 30 |
| Dibujos de red y terreno con el cursor en movimiento | 61 y 60 | 60 y 60 |

En 393 × 852, 667 × 375, 1440 × 900 y 1920 × 1080 ambos lienzos registraron cero dibujos tras ir a Proyectos o dejar 40 px cubiertos por la cabecera. Al volver al inicio registraron 30 cada uno en un segundo. Se comprobó la pausa y la reanudación al cambiar la preferencia de movimiento y al simular `document.hidden`. La revisión móvil fue emulada.

Pasaron lint, tipos, compilación, 16 pruebas unitarias y 47 de navegador. La cobertura incluye cambios rápidos entre anclas, foco, puntero, toque, ausencia de Canvas y movimiento reducido.

### 12 · Cierre

- **Alcance.** Repetir la auditoría, comparar con la v1 y actualizar documentación, versión y registro de cambios.
- **Aceptación.** Cada hallazgo inicial tiene una resolución o un aplazamiento justificado. Las verificaciones pasan y se identifican las pruebas manuales que sigan pendientes antes de etiquetar la v1.1.
- **Pruebas.** Instalación reproducible, lint, tipos, pruebas unitarias y de navegador, compilación, accesibilidad y comparación visual. Revisar datos privados, archivos versionados y estado de Git.

**Resultado del cierre.** Se verificaron ESLint, TypeScript, el build de producción, 20 pruebas unitarias y 50 de navegador en Edge. Las pruebas incluyen navegación por teclado, vistas móviles emuladas, accesibilidad automática, movimiento reducido y recuperación de la portada. La auditoría original sigue siendo la referencia de la v1.0.0. Este cierre no incluye una nueva auditoría manual completa, pruebas en teléfonos físicos ni una nueva etiqueta de versión.
