// Catálogo de pictogramas ARASAAC del juego (docs/adr/0003-arte-arasaac-primero.md).
// Nadie pinta un nombre: lo que se pinta es un id, que apunta a un PNG de
// `assets/arasaac/`. Así un mundo, una carta o una pegatina solo necesitan el
// concepto, y el pictograma elegido vive en un único sitio.
//
// Los conceptos se nombran en español, en singular y sin sufijo de fuente: la
// fuente es un metadato del catálogo (`tipo`), no parte del nombre. Un dibujo
// propio con otro significado (la chispa del refuerzo) tiene su propio id y no
// ocupa el nombre de un pictograma.
//
// El fichero se comprueba contra ARASAAC y contra `assets/arasaac/` con
// `npm run arasaac:licencia`.
export const PICTOGRAMAS_ARASAAC = {
  // Objetivos de los cuatro mundos.
  regalo: 25381,
  gato: 7114,
  balon: 2269,
  carita: 13354,

  // Navidad.
  estrella: 3100,
  canica: 36507,
  reno: 9069,
  copo: 38027,
  campana: 5938,
  galleta: 8312,
  calcetin: 8339,

  // Animalitos.
  perro: 7202,
  pato: 2563,
  vaca: 2609,
  huevo: 2427,
  hueso: 6528,
  pez: 2520,
  huella: 9071,

  // Fútbol.
  botas: 2287,
  trofeo: 3162,
  bandera: 5918,
  silbato: 6182,
  guante: 8595,
  camiseta: 2309,
  cono: 4928,

  // El monstruo amarillo.
  pulpo: 3379,
  sol: 7252,
  corazon: 2715,
  nube: 2883,
  rayo: 34545,
  contento: 3245,
  contenta: 28647,
};

export function idArasaac(nombre) {
  return PICTOGRAMAS_ARASAAC[nombre] ?? null;
}

// Ruta del PNG en el repo. Un nombre desconocido devuelve null: quien pinta
// decide la reserva, pero nunca acaba mostrando un dibujo que no existe.
export function imagenArasaac(nombre) {
  const id = idArasaac(nombre);
  return id === null ? null : `assets/arasaac/${id}.png`;
}
