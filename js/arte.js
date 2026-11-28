// Manifiesto único de arte (docs/adr/0004-catalogo-de-piezas.md).
//
// Cada imagen con identidad propia es una pieza: un id, un significado y una
// fuente. Las piezas propias viven en `assets/propios/<id>.svg`; los conceptos
// de ARASAAC siguen siendo arte externo y su lista de ids vive en
// `js/arasaac.js`; los cuatro fondos siguen siendo generadores de
// `js/fondos.js`, pero se declaran aquí como una pieza más.
//
// Nadie pinta un dibujo suelto: quien quiera arte pide una pieza al catálogo.
import { PICTOGRAMAS_ARASAAC } from './arasaac.js';
import { fondoSvg } from './fondos.js';

const LICENCIA_PROPIA = 'Propia (juegos-accesibles)';
const LICENCIA_ARASAAC = 'CC BY-NC-SA 4.0';

const dataUri = (cadena) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cadena);

// Piezas propias: id, nombre, estado, tamaños en px, usos, nota y —si la hay—
// la pieza de la que es variante. El fichero es siempre
// `assets/propios/<id>.svg` y su lienzo, de 120×120. El estado sale de la
// auditoría visual de `docs/arte/auditoria.md` (ticket 17): `boceto` es una
// pieza pendiente de rediseño; `aprobado`, una que ya se lee a 40/100/300.
const PROPIAS = [
  // Iconos de las mecánicas (≈150 px).
  ['destello', 'Destello', 'aprobado', [150], ['menú: icono de causa-efecto'], 'Un golpe que revienta en chispas.'],
  ['aguantar', 'Aguantar', 'aprobado', [150], ['menú: icono de hover'], 'La bola dentro de un aro que se llena.'],
  ['clickEstatico', 'Click estático', 'aprobado', [150], ['menú: icono de click estático'], 'Una diana quieta con el cursor de clic encima.'],
  ['aparicion', 'Aparición', 'boceto', [150], ['menú: icono de aparición'], 'Un reloj que marca la espera.'],
  ['movimiento', 'Movimiento lento', 'aprobado', [150], ['menú: icono de movimiento lento'], 'Un recorrido en bucle con la bola en marcha.'],
  ['porteria', 'Portería', 'boceto', [150], ['menú: icono de tiro a portería'], 'El marco con huecos y el balón dentro.'],
  ['arrastre', 'Arrastre', 'boceto', [150], ['menú: icono de arrastre'], 'Un dibujo que se lleva hasta su zona de guiones.'],
  // Iconos del tablero de parejas, con la rejilla ya dibujada.
  ['parejas4', 'Parejas de 4', 'aprobado', [150], ['menú: tablero de 4 parejas'], 'Cuatro columnas y dos filas de cartas.'],
  ['parejas6', 'Parejas de 6', 'aprobado', [150], ['menú: tablero de 6 parejas'], 'Cuatro columnas y tres filas de cartas.'],
  ['parejas8', 'Parejas de 8', 'aprobado', [150], ['menú: tablero de 8 parejas'], 'Cuatro columnas y cuatro filas de cartas.'],

  // Controles del menú (40–50 px).
  ['lugar', 'Lugar', 'boceto', [48], ['menú: cambiar de mundo'], 'Una casa rellena con el color del mundo (currentColor).'],
  ['sonido', 'Sonido', 'aprobado', [48], ['menú y partida: activar efectos'], 'Altavoz con ondas.'],
  ['silencio', 'Silencio', 'aprobado', [48], ['menú y partida: silenciar efectos'], 'El mismo altavoz, tachado.', 'sonido'],
  ['musica', 'Música', 'aprobado', [48], ['menú y partida: poner música'], 'Dos notas musicales.'],
  ['musicaApagada', 'Música apagada', 'aprobado', [48], ['menú y partida: quitar música'], 'Las notas, tachadas.', 'musica'],
  ['pantalla', 'Pantalla completa', 'aprobado', [48], ['menú y partida: entrar en pantalla completa'], 'Esquinas hacia fuera.'],
  ['pantallaSalir', 'Salir de pantalla completa', 'aprobado', [48], ['menú y partida: salir de pantalla completa'], 'Esquinas hacia dentro.', 'pantalla'],
  ['coleccion', 'Colección', 'boceto', [48], ['menú: mis pegatinas'], 'Una caja abierta llena de pegatinas.'],
  ['tactil', 'Táctil', 'boceto', [48], ['menú: aviso de puntero táctil'], 'Una mano con el dedo índice.'],
  ['volver', 'Volver', 'aprobado', [48], ['colección: volver al menú'], 'Flecha de trazo gordo hacia atrás.'],

  // El gesto del refuerzo del monstruo amarillo (≈50 px).
  ['chispa', 'Chispa', 'aprobado', [50], ['refuerzo del monstruo amarillo'], 'Estrella de cuatro puntas; es un gesto, no un objeto.'],

  // Reserva única: no es contenido, solo evita un `src` vacío.
  ['sin-dibujo', 'Sin dibujo', 'aprobado', [50], ['reserva: sustituye a una pieza que falta'], 'Estrella de cuatro puntas cuando no hay dibujo que pintar.'],

  // Navegación de partida.
  ['otro-juego', 'Otro juego', 'boceto', [72], ['partida: volver al menú'], 'Flecha de salida, la única navegación de la partida.'],
];

const NOMBRES_ARASAAC = {
  regalo: 'Regalo',
  gato: 'Gato',
  balon: 'Balón',
  carita: 'Carita',
  estrella: 'Estrella',
  canica: 'Canica',
  reno: 'Reno',
  copo: 'Copo de nieve',
  campana: 'Campana',
  galleta: 'Galleta',
  calcetin: 'Calcetín',
  perro: 'Perro',
  pato: 'Pato',
  vaca: 'Vaca',
  huevo: 'Huevo',
  hueso: 'Hueso',
  pez: 'Pez',
  huella: 'Huella',
  botas: 'Botas',
  trofeo: 'Trofeo',
  bandera: 'Bandera',
  silbato: 'Silbato',
  guante: 'Guante',
  camiseta: 'Camiseta',
  cono: 'Cono',
  pulpo: 'Pulpo',
  sol: 'Sol',
  corazon: 'Corazón',
  nube: 'Nube',
  rayo: 'Rayo',
  contento: 'Carita contenta',
  contenta: 'Carita contenta de pelo largo',
};

const FONDOS = [
  ['navidad', 'Fondo de Navidad', ['menú', 'partida']],
  ['animalitos', 'Fondo de Animalitos', ['menú', 'partida']],
  ['futbol', 'Fondo de Fútbol', ['menú', 'partida']],
  ['amarillo', 'Fondo del monstruo amarillo', ['menú', 'partida']],
];

export const PIEZAS = {};

for (const [id, nombre, estado, tamanos, usos, nota, varianteDe] of PROPIAS) {
  PIEZAS[id] = {
    id,
    nombre,
    tipo: 'propio',
    fuente: `assets/propios/${id}.svg`,
    licencia: LICENCIA_PROPIA,
    usos,
    tamanos,
    estado,
    nota,
  };
  if (varianteDe) PIEZAS[id].varianteDe = varianteDe;
}

// ARASAAC: la lista de ids es la de `js/arasaac.js`; aquí solo se envuelve con
// metadatos. Cada concepto se identifica por el nombre que ya usan los mundos.
for (const [concepto, idArasaac] of Object.entries(PICTOGRAMAS_ARASAAC)) {
  PIEZAS[concepto] = {
    id: concepto,
    nombre: NOMBRES_ARASAAC[concepto] ?? concepto,
    tipo: 'arasaac',
    fuente: `assets/arasaac/${idArasaac}.png`,
    licencia: LICENCIA_ARASAAC,
    usos: [],
    tamanos: [48, 150, 500],
    estado: 'aprobado',
    nota: `Pictograma de ARASAAC ${idArasaac}, de Sergio Palao (Gobierno de Aragón).`,
  };
}

for (const [id, nombre, usos] of FONDOS) {
  PIEZAS[id] = {
    id,
    nombre,
    tipo: 'fondo',
    fuente: 'js/fondos.js',
    licencia: LICENCIA_PROPIA,
    usos,
    tamanos: [1600],
    estado: 'aprobado',
    nota: 'Generador paramétrico a partir de la paleta del mundo; no es un fichero.',
    generar: fondoSvg,
  };
}

// Los usos de ARASAAC se rellenan al final, cuando ya están todos los ids.
const USOS_ARASAAC = {
  regalo: 'objetivo y pegatina de Navidad',
  gato: 'objetivo, carta y pegatina de Animalitos',
  balon: 'objetivo, carta y pegatina de Fútbol',
  carita: 'objetivo de El monstruo amarillo',
  estrella: 'carta de Navidad y del monstruo amarillo',
  canica: 'carta de Navidad',
  reno: 'carta de Navidad',
  copo: 'refuerzo y carta de Navidad',
  campana: 'carta de Navidad',
  galleta: 'carta de Navidad y del monstruo amarillo',
  calcetin: 'carta de Navidad',
  perro: 'carta de Animalitos',
  pato: 'carta de Animalitos',
  vaca: 'carta de Animalitos',
  huevo: 'carta de Animalitos y del monstruo amarillo',
  hueso: 'carta de Animalitos',
  pez: 'carta de Animalitos',
  huella: 'refuerzo y carta de Animalitos',
  botas: 'carta de Fútbol',
  trofeo: 'carta y pegatina de Fútbol',
  bandera: 'carta de Fútbol',
  silbato: 'refuerzo y carta de Fútbol',
  guante: 'carta de Fútbol',
  camiseta: 'carta de Fútbol',
  cono: 'carta de Fútbol',
  pulpo: 'carta y pegatina del monstruo amarillo',
  sol: 'carta y sprite del monstruo amarillo',
  corazon: 'carta del monstruo amarillo',
  nube: 'carta del monstruo amarillo',
  rayo: 'carta del monstruo amarillo',
  contento: 'avatar',
  contenta: 'avatar',
};
for (const [concepto, uso] of Object.entries(USOS_ARASAAC)) {
  if (PIEZAS[concepto]) PIEZAS[concepto].usos = [uso];
}

export function pieza(id) {
  return PIEZAS[id] ?? null;
}

// SVG propio ya cargado. Antes de `cargarArte` devuelve null: nadie pinta una
// pieza a medias.
export function dibujo(id) {
  const p = PIEZAS[id];
  if (!p || p.tipo !== 'propio') return null;
  return CARGADAS.get(id) ?? null;
}

export function imagen(id) {
  const p = PIEZAS[id];
  if (!p) return null;
  if (p.tipo === 'propio') {
    const svg = dibujo(id);
    return svg === null ? null : dataUri(svg);
  }
  if (p.tipo === 'arasaac') return p.fuente;
  return null;
}

// El fondo del mundo: su ficha, con el generador dentro. Un mundo sin fondo
// conocido cae en navidad, igual que `js/fondos.js`.
export function fondo(mundo) {
  return PIEZAS[mundo?.fondoArte] ?? PIEZAS.navidad;
}

const CARGADAS = new Map();
let carga = null;

async function cargarDeRed(id) {
  const respuesta = await fetch(PIEZAS[id].fuente);
  if (!respuesta.ok) throw new Error(`No se pudo cargar ${PIEZAS[id].fuente} (${respuesta.status})`);
  return respuesta.text();
}

// Precarga una sola vez todos los SVG propios. Si uno falla, la promesa se
// rechaza y no se guarda nada: `main.js` enseña el error en vez de arrancar a
// medias. El parámetro `cargar` permite probarlo sin navegador.
export function cargarArte({ cargar = cargarDeRed } = {}) {
  if (carga) return carga;
  const propias = Object.values(PIEZAS).filter((p) => p.tipo === 'propio');
  carga = Promise.all(
    propias.map(async (p) => {
      const svg = await cargar(p.id);
      if (typeof svg !== 'string' || !/<svg[\s>]/i.test(svg)) {
        throw new Error(`${p.fuente} no es un SVG`);
      }
      return [p.id, svg];
    }),
  )
    .then((pares) => {
      for (const [id, svg] of pares) CARGADAS.set(id, svg);
    })
    .catch((error) => {
      CARGADAS.clear();
      carga = null;
      throw error;
    });
  return carga;
}
