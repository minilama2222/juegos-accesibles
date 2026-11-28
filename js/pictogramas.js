// Fachada temporal del arte propio. Los dibujos ya no viven aquí: cada pieza
// es un fichero en `assets/propios/<id>.svg` y el manifiesto es `js/arte.js`
// (docs/adr/0004-catalogo-de-piezas.md). Se mantiene solo para no romper a
// quien todavía llame por el nombre antiguo; el código nuevo pide al catálogo.
import { dibujo, imagen } from './arte.js';

export function pictograma(id) {
  return dibujo(id) ?? dibujo('sin-dibujo');
}

// Data-URI del dibujo propio, listo para un `src` de `<img>`.
export function imagenPictograma(id) {
  return dibujo(id) === null ? imagen('sin-dibujo') : imagen(id);
}
