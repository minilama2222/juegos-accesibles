# 14: Nombres canónicos, variantes y fin de las repeticiones

**What to build:** Que cada dibujo tenga un solo nombre y un solo significado, que las variantes
se declaren como tales y que desaparezcan las repeticiones detectadas. Incluye arreglar el
refuerzo del mundo, que hoy cae siempre en la estrella de reserva.

**Blocked by:** 13 — Catálogo único y piezas propias como SVG

**Status:** hecho

- [x] Aplicar la regla de nombres: id en español, singular y sin sufijo de fuente. La fuente es
  un metadato (`tipo`/`fuente`), no parte del nombre.
- [x] Quitar el sufijo `Arasaac` cuando ya no haga falta:
  - `copoArasaac` → `copo`
  - `huellaArasaac` → `huella`
  - `estrellaArasaac` → `estrella`
  - `bichoArasaac` → `pulpo` (el PNG 3379 es un pulpo, no un bicho genérico)
- [x] Resolver la colisión de la estrella:
  - `estrella` queda como el pictograma ARASAAC 3100 (pegatina y Navidad).
  - `chispa` queda como el gesto propio del refuerzo del mundo amarillo.
  - Se elimina `chispaArasaac` y el id 3100 deja de estar declarado dos veces.
- [x] Retirar las reservas muertas del arte propio: `copo`, `huella` y `bicho`. La estrella
  propia de reserva pasa a `sin-dibujo` y solo se usa como fallback cuando falta una pieza; no
  es una pieza de contenido.
- [x] Declarar las variantes con `varianteDe`, sin fusionar ficheros:
  - `silencio` → variante de `sonido`
  - `musicaApagada` → variante de `musica`
  - `pantallaSalir` → variante de `pantalla`
  Cada una conserva su propio SVG y se puede rediseñar por separado.
- [x] Arreglar `mostrarSello` en `main.js`: el refuerzo se resuelve por el catálogo y respeta
  el tipo de pieza. Un refuerzo ARASAAC pinta su PNG; un refuerzo propio pinta su SVG. Hoy
  `copoArasaac`, `huellaArasaac`, `silbatoArasaac` y `chispaArasaac` acaban en la estrella.
- [x] Actualizar `js/contenido.js`, `js/pegatinas.js`, `js/main.js` y los tests con los nombres
  canónicos.
- [x] Migrar la colección guardada si cambia algún id de pegatina: `bicho` → `pulpo` debe
  conservar las veces ganadas. Nada de perder progreso del niño por un renombrado.
- [x] Regenerar la tabla de `ATTRIBUTION.md` con `npm run arasaac:licencia`.
- [x] Comprobar que no hay dos fichas con la misma `fuente`, salvo que sean el mismo dibujo
  declarado como variante (y en ese caso la fuente también es distinta).

**Criterio de aceptación:** no existe ninguna pareja de ids apuntando al mismo dibujo; no queda
ninguna reserva muerta; los cuatro refuerzos de mundo pintan el dibujo que les toca; `npm test`
en verde y la colección antigua se conserva.

## Hecho

- Ids canónicos sin sufijo de fuente: `copo`, `huella`, `estrella`, `pulpo` (PNG 3379) y `silbato`.
  `chispaArasaac` ya no existe y el id 3100 queda solo para `estrella`.
- `chispa` es ahora la pieza propia del refuerzo del mundo amarillo; en cartas y sprites la
  sustituye el pictograma nuevo `sol` (ARASAAC 7252), para no meter un gesto propio en una carta.
- Retiradas las reservas muertas `copo`, `huella` y `bicho` (fichas y SVG). La antigua estrella de
  reserva pasa a `sin-dibujo`, única y solo como fallback.
- Variantes declaradas con `varianteDe` y fichero propio: `silencio`→`sonido`,
  `musicaApagada`→`musica`, `pantallaSalir`→`pantalla`.
- `estado` normalizado a `boceto` (piezas propias, pendientes del ticket 17) y `aprobado`
  (ARASAAC y fondos); todos los `usos` tienen contenido.
- `mostrarSello` resuelve el refuerzo con `imagen()` del catálogo: los tres refuerzos ARASAAC
  pintan su PNG y la chispa su SVG; el fallback es `sin-dibujo`.
- Migración de la colección guardada `bicho`→`pulpo` sumando las veces, con test unitario.
- `npm run arasaac:licencia` añadido y `ATTRIBUTION.md` regenerado (32 pictogramas).
- Tests nuevos de unicidad de fuente (salvo fondos), unicidad de ids ARASAAC, variantes, estados,
  refuerzos y sello en navegador. `npm run check` y `npm test` en verde.
