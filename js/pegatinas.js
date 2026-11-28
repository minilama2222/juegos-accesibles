// Pegatinas: premio de final de partida, guardado en el dispositivo.
// La lógica es pura salvo por el almacén inyectable, así se prueba en node.

export const CLAVE_PEGATINAS = 'juegos.pegatinas.v1';

// Catálogo de pegatinas. El niño no lee: cada pegatina se reconoce por su
// dibujo, y el dibujo es siempre un pictograma ARASAAC (`pictograma`, un
// concepto de `js/arasaac.js`). El regalo y el balón usan el mismo pictograma
// que el objetivo de su mundo: lo que se gana es lo que se toca.
export const PEGATINAS = [
  { id: 'estrella', nombre: 'Estrella', pictograma: 'estrella' },
  { id: 'regalo', nombre: 'Regalo', pictograma: 'regalo' },
  { id: 'gato', nombre: 'Gato', pictograma: 'gato' },
  { id: 'balon', nombre: 'Balón', pictograma: 'balon' },
  { id: 'pulpo', nombre: 'Pulpo', pictograma: 'pulpo' },
  { id: 'trofeo', nombre: 'Trofeo', pictograma: 'trofeo' },
  { id: 'pato', nombre: 'Pato', pictograma: 'pato' },
  { id: 'huevo', nombre: 'Huevo', pictograma: 'huevo' },
];

// Los ids de pegatina son canónicos, pero una colección guardada puede traer
// los antiguos. Se migran sumando las veces: renombrar nunca quita progreso.
export const MIGRACIONES_PEGATINAS = {
  bicho: 'pulpo',
};

function almacenPorDefecto() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

// Deja solo pegatinas conocidas y con un contador entero positivo. Antes de
// filtrar, migra los ids antiguos sumando sus veces al id canónico.
export function normalizarColeccion(dato) {
  const salida = {};
  if (!dato || typeof dato !== 'object') return salida;
  const bruto = { ...dato };
  for (const [viejo, nuevo] of Object.entries(MIGRACIONES_PEGATINAS)) {
    const veces = Number(bruto[viejo]);
    if (Number.isFinite(veces) && veces > 0) {
      bruto[nuevo] = (Number(bruto[nuevo]) || 0) + veces;
    }
    delete bruto[viejo];
  }
  for (const p of PEGATINAS) {
    const valor = Number(bruto[p.id]);
    if (Number.isFinite(valor) && valor > 0) salida[p.id] = Math.floor(valor);
  }
  return salida;
}

export function leerColeccion(almacen = almacenPorDefecto()) {
  try {
    const bruto = almacen?.getItem?.(CLAVE_PEGATINAS);
    if (!bruto) return {};
    return normalizarColeccion(JSON.parse(bruto));
  } catch {
    return {};
  }
}

export function guardarColeccion(coleccion, almacen = almacenPorDefecto()) {
  const limpia = normalizarColeccion(coleccion);
  try {
    almacen?.setItem?.(CLAVE_PEGATINAS, JSON.stringify(limpia));
  } catch {}
  return limpia;
}

// La primera que falta. Si ya están todas, se repite una al azar: repetir no es un castigo.
export function elegirPegatina(coleccion = {}, azar = Math.random) {
  const limpia = normalizarColeccion(coleccion);
  const libre = PEGATINAS.find((p) => !(limpia[p.id] > 0));
  if (libre) return libre.id;
  const indice = Math.min(PEGATINAS.length - 1, Math.max(0, Math.floor(azar() * PEGATINAS.length)));
  return PEGATINAS[indice].id;
}

export function ganarPegatina({ almacen = almacenPorDefecto(), azar = Math.random } = {}) {
  const actual = leerColeccion(almacen);
  const id = elegirPegatina(actual, azar);
  const nueva = !(actual[id] > 0);
  const coleccion = guardarColeccion({ ...actual, [id]: (actual[id] ?? 0) + 1 }, almacen);
  return { id, nueva, coleccion };
}

export function coleccionVisible(coleccion = {}) {
  const limpia = normalizarColeccion(coleccion);
  return PEGATINAS.map((p) => ({
    ...p,
    veces: limpia[p.id] ?? 0,
    ganada: (limpia[p.id] ?? 0) > 0,
  }));
}
