# Arte: cómo rediseñar una pieza

Proceso para mejorar el arte propio sin tocar reglas, posiciones ni lógica de juego. Cada pieza
tiene un id, un fichero y una ficha en `js/arte.js`; el catálogo y la galería leen siempre de ahí
(ADR [0004](../adr/0004-catalogo-de-piezas.md)).

La lista de lo que falta vive en [la auditoría](auditoria.md) y en la galería: las piezas
`boceto` son las pendientes. `catalogo.html?estado=boceto` enseña solo esas.

## Proceso de 6 pasos

1. **Elegir una pieza `boceto`.** Abre
   [la galería](https://minilama2222.github.io/juegos-accesibles/catalogo.html?estado=boceto) y
   empieza por la primera de [la auditoría](auditoria.md) o por la prioridad más alta. No mezcles
   dos piezas en el mismo cambio.
2. **Editar solo su SVG.** Abre `assets/propios/<id>.svg` y rediseña el dibujo. Mantén el
   significado, el lienzo `viewBox="0 0 120 120"`, el contorno o trazo y al menos dos tonos
   (ADR [0003](../adr/0003-arte-arasaac-primero.md)). Sin texto, sin scripts y sin recursos
   externos. No toques `js/contenido.js`, las mecánicas ni las posiciones.
3. **Verla a tamaño real.** Recarga `catalogo.html` y mira esa pieza a **40, 100 y 300 px**
   sobre **claro, oscuro y los cuatro fondos de mundo**. La galería ya pinta las seis
   combinaciones de cada tamaño; no hace falta montar otra página.
4. **Comparar y anotar en el manifiesto.** Contrasta con el dibujo anterior y con las piezas
   vecinas. Edita `problema`, `prioridad` y `nota` en la ficha de `js/arte.js`; no toques
   [la auditoría](auditoria.md) a mano. Después ejecuta `npm run arte:auditoria` para
   regenerarla. Al añadir o borrar un SVG, ejecuta también `npm run arte:indice`.
5. **Aprobar solo si se lee.** Cambia `estado` a `aprobado` en `js/arte.js` **solo** si se
   reconoce a 40 px y mantiene el significado a 100 y 300 px sobre los seis fondos. Si falla en
   uno solo, déjala en `boceto` y explica por qué en la ficha. Regenera la auditoría después
   del cambio.
6. **Comprobar y publicar.** Ejecuta `npm run check` y `npm test` completos, commitea y publica
   en la rama del ticket. Después comprueba que
   [Pages](https://minilama2222.github.io/juegos-accesibles/catalogo.html) enseña el cambio y que
   el contador de pendientes ha bajado.

## Orden recomendado de los siguientes rediseños

1. `aparicion` — el reloj se convierte en una mancha a 40 px y es icono de mecánica.
2. `arrastre` — el gesto desaparece a tamaño pequeño y es la mecánica avanzada.
3. `porteria` — la rejilla y el marco claro compiten a 40 px.
4. `coleccion` — la caja y las pegatinas se amontonan a 40 px.
5. `tactil` — la mano y el puntero necesitan una silueta más simple.

`otro-juego` y `lugar` se corrigieron en la pasada de revisión del catálogo: ahora tienen
contorno y segundo tono y pasan a `aprobado`.

La pieza piloto de este proceso fue `destello`: se rediseñó de sol simétrico a explosión de
chispas, se comprobó a los tres tamaños y sobre los seis fondos, y pasó a `aprobado` sin cambiar
ninguna regla ni posición.
