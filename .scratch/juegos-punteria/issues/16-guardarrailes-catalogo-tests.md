# 16: Guardarraíles del catálogo en los tests

**What to build:** Que el catálogo no se pueda quedar viejo ni volver a llenarse de duplicados.
Los tests pasan a comprobar la coherencia entre manifiesto, ficheros y usos reales.

**Blocked by:** 14 — Nombres canónicos, variantes y fin de las repeticiones

**Status:** hecho

**Hecho:** `tests/catalogo.test.js` bloquea ids duplicados, fichas incompletas, SVG/PNG que faltan o sobran, fuentes repetidas, variantes rotas, piezas sin uso, SVG inline y refuerzos que caen en la reserva. El test de mecánicas implementadas exige que cada icono de menú —incluidos `parejas4/6/8`— sea una pieza del catálogo y no `sin-dibujo`; para cerrarlo, click estático estrena la pieza propia `clickEstatico` (diana quieta con cursor). El test de navegador comprueba `catalogo.html` (59 piezas, filtros y cero fuentes rotas).

- [x] Añadir `tests/catalogo.test.js` con estas comprobaciones:
  - [x] Todo id del manifiesto es único.
  - [x] Toda pieza tiene `id`, `nombre`, `tipo`, `fuente`, `licencia`, `usos`, `tamanos` y
    `estado`; `usos` no está vacío.
  - [x] No hay dos piezas con la misma `fuente`, salvo que sea una variante declarada y la
    fuente sea realmente distinta (dos ficheros, dos variantes).
  - [x] Toda pieza propia tiene su `assets/propios/<id>.svg` y todo SVG de esa carpeta tiene
    su ficha. Un fichero huérfano o una ficha sin fichero fallan.
  - [x] Todo SVG propio empieza por `<svg`, tiene `viewBox="0 0 120 120"`, no contiene
    `<text>`, `<script>`, `<image>`, `href=` ni `url(`.
  - [x] Toda pieza ARASAAC tiene su PNG en `assets/arasaac/<id>.png`, cabecera PNG y 500×500.
  - [x] Todo fondo tiene su generador en `js/fondos.js` y su `id` coincide con `fondoArte` de
    algún mundo.
  - [x] Toda `varianteDe` apunta a una pieza existente y no crea un ciclo.
  - [x] Ninguna pieza de contenido queda sin uso: si es una reserva, se llama `sin-dibujo` y
    está justificada; no se admiten reservas de contenido.
- [x] Sustituir la lista cerrada `PROPIOS` de `tests/arte.test.js` por la lectura del
  manifiesto, manteniendo la comprobación de que no se cuelan dibujos nuevos sin ficha.
- [x] Añadir un test que falle si aparece un `<svg>` inline en `js/` fuera de `js/arte.js` y
  `js/fondos.js` (la flecha de `main.js` ya no debe existir).
- [x] Añadir un test de que los refuerzos de los cuatro mundos resuelven a una pieza del
  catálogo y no a la reserva.
- [x] Añadir un test de que toda mecánica implementada tiene un icono de menú que es una pieza
  del catálogo (los tres tableros de parejas incluidos), nunca `sin-dibujo`.
- [x] Mantener los tests de navegador existentes; añadir uno que abra `catalogo.html` y
  compruebe que pinta al menos una pieza de cada tipo.
- [x] `npm run check` y `npm test` en verde.

**Criterio de aceptación:** renombrar una pieza, borrar un SVG o añadir un dibujo sin ficha
rompe un test con un mensaje que dice exactamente qué falta.
