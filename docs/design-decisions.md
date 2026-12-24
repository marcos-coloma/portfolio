# Decisiones de diseño · v1.0.0

Este documento conserva las decisiones de la versión etiquetada `v1.0.0`. Para conocer el estado actual, consultá el [sistema de diseño](design-system.md). La [auditoría inicial](audits/v1.0.0.md) y el [historial de refinamiento](refinement-roadmap.md) explican cómo evolucionó la interfaz.

## Decisiones adoptadas

| Decisión | Motivo y aplicación |
| --- | --- |
| Dar prioridad a Marcos Coloma | El visitante debe reconocer al autor en la primera pantalla. «Software Developer» ocupa el segundo nivel y la formación aporta contexto. La biografía vuelve a identificar al autor. |
| Mantener una identidad monocromática | Las variaciones de gris separan contenido, superficies y profundidad sin competir con la luz de los nodos. |
| Usar la red y el paisaje como elementos propios | Las conexiones aluden al interés por backend y sistemas. El horizonte abre la experiencia y reaparece en Contacto. Una semilla fija permite encuadrar el mismo paisaje en distintos tamaños. |
| Liberar la parte superior de la portada | Se retiraron la barra inicial y la marca MC. El selector de idioma se conserva en la esquina superior derecha. |
| Evitar accesos repetidos en la presentación | Se quitaron los botones de Proyectos, Conocimientos y Sobre mí. La flecha conduce a la primera sección disponible y el desplazamiento permite recorrer el resto. |
| Mostrar navegación según el contexto | Al quedar aproximadamente un cuarto de pantalla de portada aparece la cabecera. En catálogo y fichas está disponible desde el inicio para volver a las secciones. |
| Diseñar una composición móvil propia | Alinear la red con el margen derecho conserva espacio para el nombre. La formación se divide en dos líneas. Los tres intereses comparten una fila sin descripciones para dejar lugar al paisaje. |
| Graduar la intensidad del movimiento | La portada concentra la interacción. Las secciones de lectura reciben curvas y conexiones tenues. Contacto recupera la profundidad del paisaje y el pie cierra el recorrido en reposo. |
| Conservar la continuidad entre fondos | Los extremos del paisaje se funden con el fondo para evitar cortes visibles al pasar a Proyectos y al pie. |
| Dar acceso a ambos idiomas | ES y EN comparten rutas y estructura. El idioma se conserva localmente cuando el navegador lo permite. Cada contenido nuevo incluye las dos versiones. |
| Presentar experiencia verificable | Las fichas documentan el funcionamiento, la arquitectura y las decisiones reales de los proyectos. Las secciones sin contenido y el CV sin configurar se ocultan. |
| Mantener el trabajo privado y local | El repositorio conserva el código y la documentación. Los valores de contacto configurables se mantienen fuera de Git. Las compilaciones locales pueden incluirlos. |

## Propuestas al cierre de la v1.0.0

El refinamiento puede revisar la tipografía del nombre, la cursiva, la línea superior, el texto de presentación y el peso de las especialidades. También quedan abiertos el formato de los destacados, la reorganización de fichas y conocimientos, los diagramas, la copia de correo y la reducción de animaciones secundarias.

Cada cambio visual se contrasta primero con el propósito de la sección y con la versión etiquetada. La comparación debe incluir escritorio, móvil, ambos idiomas y movimiento reducido cuando corresponda. Al aceptar una variante, registrá la decisión, su motivo y la etapa que la incorporó. Conservá el historial de la v1.
