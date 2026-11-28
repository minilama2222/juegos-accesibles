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

export const dataUri = (cadena) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cadena);

// Piezas propias: campos nombrados. El estado, el problema, la prioridad y la
// nota son la fuente de verdad de la auditoría: `docs/arte/auditoria.md` se
// regenera desde aquí con `npm run arte:auditoria`. El fichero es siempre
// `assets/propios/<id>.svg` y su lienzo, de 120×120. `boceto` es una pieza
// pendiente de rediseño; `aprobado`, una que ya se lee a 40/100/300.
const PROPIAS = [
  // Iconos de las mecánicas (≈150 px).
  {
    id: 'destello',
    nombre: 'Destello',
    estado: 'aprobado',
    tamanos: [150],
    usos: ['menú: icono de causa-efecto'],
    problema: 'Se leía como un sol: rayos simétricos y núcleo celeste, sin gesto de golpe.',
    prioridad: 'alta',
    nota: 'Rediseñada en el ticket 17: explosión irregular, chispas desprendidas y contraste a 40 px.',
  },
  {
    id: 'aguantar',
    nombre: 'Aguantar',
    estado: 'aprobado',
    tamanos: [150],
    usos: ['menú: icono de hover'],
    problema: 'Ninguno relevante: el aro y la bola se distinguen a 40 px sobre los seis fondos.',
    prioridad: '—',
    nota: 'Legible a 40/100/300; el trazo blanco separa la bola del fondo.',
  },
  {
    id: 'clickEstatico',
    nombre: 'Click estático',
    estado: 'aprobado',
    tamanos: [150],
    usos: ['menú: icono de click estático'],
    problema: 'Ninguno relevante: la diana y el cursor conservan silueta y contraste.',
    prioridad: '—',
    nota: 'Legible a 40/100/300; el cursor amarillo se separa de la diana.',
  },
  {
    id: 'aparicion',
    nombre: 'Aparición',
    estado: 'boceto',
    tamanos: [150],
    usos: ['menú: icono de aparición'],
    problema: 'A 40 px las agujas del reloj se funden y el icono parece una piruleta.',
    prioridad: 'alta',
    nota: 'Simplificar: una sola aguja gruesa y marcas de hora, sin núcleo amarillo dominante.',
  },
  {
    id: 'movimiento',
    nombre: 'Movimiento lento',
    estado: 'aprobado',
    tamanos: [150],
    usos: ['menú: icono de movimiento lento'],
    problema: 'Ninguno relevante: el bucle discontinuo y la bola se leen a 40 px.',
    prioridad: '—',
    nota: 'Legible a 40/100/300; la flecha refuerza el sentido de recorrido.',
  },
  {
    id: 'porteria',
    nombre: 'Portería',
    estado: 'boceto',
    tamanos: [150],
    usos: ['menú: icono de tiro a portería'],
    problema: 'A 40 px la rejilla y los huecos se amontonan; el marco blanco desaparece sobre claro.',
    prioridad: 'media',
    nota: 'Reducir la rejilla a tres líneas y oscurecer el marco para separarlo del fondo claro.',
  },
  {
    id: 'arrastre',
    nombre: 'Arrastre',
    estado: 'boceto',
    tamanos: [150],
    usos: ['menú: icono de arrastre'],
    problema: 'A 40 px la zona de guiones y la flecha se convierten en motas; no se ve el gesto.',
    prioridad: 'alta',
    nota: 'Sustituir los guiones por un destino sólido y engordar la flecha de unión.',
  },
  // Iconos del tablero de parejas, con la rejilla ya dibujada.
  {
    id: 'parejas4',
    nombre: 'Parejas de 4',
    estado: 'aprobado',
    tamanos: [150],
    usos: ['menú: tablero de 4 parejas'],
    problema: 'Ninguno relevante: se distinguen cuatro columnas y dos filas a 40 px.',
    prioridad: '—',
    nota: 'Legible a 40/100/300; las cartas tienen contorno y relleno propios.',
  },
  {
    id: 'parejas6',
    nombre: 'Parejas de 6',
    estado: 'aprobado',
    tamanos: [150],
    usos: ['menú: tablero de 6 parejas'],
    problema: 'Ninguno relevante: se distinguen cuatro columnas y tres filas a 40 px.',
    prioridad: '—',
    nota: 'Legible a 40/100/300; las cartas tienen contorno y relleno propios.',
  },
  {
    id: 'parejas8',
    nombre: 'Parejas de 8',
    estado: 'aprobado',
    tamanos: [150],
    usos: ['menú: tablero de 8 parejas'],
    problema: 'Ninguno relevante: la retícula de cuatro por cuatro se lee incluso a 40 px.',
    prioridad: '—',
    nota: 'Legible a 40/100/300; las cartas mantienen el contorno a tamaño pequeño.',
  },

  // Controles del menú (40–50 px).
  {
    id: 'lugar',
    nombre: 'Lugar',
    estado: 'aprobado',
    tamanos: [48],
    usos: ['menú: cambiar de mundo'],
    problema: 'Ninguno relevante: la casa de dos tonos y su contorno se leen a 40 px.',
    prioridad: '—',
    nota: 'Rediseñada en la corrección: cuerpo blanco con contorno oscuro y tejado/puerta en el color del mundo (currentColor); legible a 40/100/150.',
  },
  {
    id: 'sonido',
    nombre: 'Sonido',
    estado: 'aprobado',
    tamanos: [48],
    usos: ['menú y partida: activar efectos'],
    problema: 'Ninguno relevante: altavoz y ondas se leen a 40 px sobre los seis fondos.',
    prioridad: '—',
    nota: 'Legible a 40/100/300; las ondas tienen grosor suficiente.',
  },
  {
    id: 'silencio',
    nombre: 'Silencio',
    estado: 'aprobado',
    tamanos: [48],
    usos: ['menú y partida: silenciar efectos'],
    problema: 'Ninguno relevante: el altavoz tachado se reconoce a 40 px.',
    prioridad: '—',
    nota: 'Legible a 40/100/300; la cruz roja conserva contraste sobre todos los fondos.',
    varianteDe: 'sonido',
  },
  {
    id: 'musica',
    nombre: 'Música',
    estado: 'aprobado',
    tamanos: [48],
    usos: ['menú y partida: poner música'],
    problema: 'Ninguno relevante: las dos notas se leen a 40 px.',
    prioridad: '—',
    nota: 'Legible a 40/100/300; la silueta blanca tiene contraste en los seis fondos.',
  },
  {
    id: 'musicaApagada',
    nombre: 'Música apagada',
    estado: 'aprobado',
    tamanos: [48],
    usos: ['menú y partida: quitar música'],
    problema: 'Ninguno relevante: las notas y el tachado se distinguen a 40 px.',
    prioridad: '—',
    nota: 'Legible a 40/100/300; el tachado rojo no tapa las notas.',
    varianteDe: 'musica',
  },
  {
    id: 'pantalla',
    nombre: 'Pantalla completa',
    estado: 'aprobado',
    tamanos: [48],
    usos: ['menú y partida: entrar en pantalla completa'],
    problema: 'Ninguno relevante: las cuatro esquinas hacia fuera se leen a 40 px.',
    prioridad: '—',
    nota: 'Legible a 40/100/300; el trazo grueso aguanta el tamaño pequeño.',
  },
  {
    id: 'pantallaSalir',
    nombre: 'Salir de pantalla completa',
    estado: 'aprobado',
    tamanos: [48],
    usos: ['menú y partida: salir de pantalla completa'],
    problema: 'Ninguno relevante: las esquinas hacia dentro se distinguen de `pantalla` a 40 px.',
    prioridad: '—',
    nota: 'Legible a 40/100/300; comparte familia con `pantalla` sin duplicar el dibujo.',
    varianteDe: 'pantalla',
  },
  {
    id: 'coleccion',
    nombre: 'Colección',
    estado: 'boceto',
    tamanos: [48],
    usos: ['menú: mis pegatinas'],
    problema: 'A 40 px la caja y las pegatinas se convierten en manchas; la tapa se funde sobre claro.',
    prioridad: 'media',
    nota: 'Simplificar a una caja con tres pegatinas grandes y contorno oscuro; quitar la tapa translúcida.',
  },
  {
    id: 'tactil',
    nombre: 'Táctil',
    estado: 'boceto',
    tamanos: [48],
    usos: ['menú: aviso de puntero táctil'],
    problema: 'La mano se lee como un guante fundido y a 40 px el dedo y el círculo se mezclan.',
    prioridad: 'media',
    nota: 'Redibujar la mano con dedos separados y un puntero más simple; contorno más grueso.',
  },
  {
    id: 'volver',
    nombre: 'Volver',
    estado: 'aprobado',
    tamanos: [48],
    usos: ['colección: volver al menú'],
    problema: 'Ninguno relevante: la flecha de trazo grueso se lee a 40 px.',
    prioridad: '—',
    nota: 'Legible a 40/100/300; el punto final equilibra la flecha.',
  },

  // El gesto del refuerzo del monstruo amarillo (≈50 px).
  {
    id: 'chispa',
    nombre: 'Chispa',
    estado: 'aprobado',
    tamanos: [50],
    usos: ['refuerzo del monstruo amarillo'],
    problema: 'Ninguno relevante: la estrella de cuatro puntas conserva su silueta a 40 px.',
    prioridad: '—',
    nota: 'Legible a 40/100/300; el contorno blanco la separa de cualquier fondo.',
  },

  // Reserva única: no es contenido, solo evita un `src` vacío.
  {
    id: 'sin-dibujo',
    nombre: 'Sin dibujo',
    estado: 'aprobado',
    tamanos: [50],
    usos: ['reserva: sustituye a una pieza que falta'],
    problema: 'Ninguno relevante: la estrella de reserva se reconoce a 40 px.',
    prioridad: '—',
    nota: 'Legible a 40/100/300; mantiene el contorno que la hace visible en los seis fondos.',
  },

  // Navegación de partida.
  {
    id: 'otro-juego',
    nombre: 'Otro juego',
    estado: 'aprobado',
    tamanos: [72],
    usos: ['partida: volver al menú'],
    problema: 'Ninguno relevante: la flecha de dos tonos y su contorno se leen a 40 px.',
    prioridad: '—',
    nota: 'Rediseñada en la corrección: flecha amarilla con contorno oscuro y sin el punto final; legible a 40/100/150.',
  },
];

// Un solo mapa por concepto: nombre para el adulto y uso real en el juego.
// Si `js/arasaac.js` estrena un concepto sin ficha aquí, el manifiesto falla
// en vez de inventarse un nombre o dejar la pieza sin uso.
const ARASAAC_META = {
  regalo: { nombre: 'Regalo', usos: ['objetivo, sprite y pegatina de Navidad'] },
  gato: { nombre: 'Gato', usos: ['objetivo, sprite y pegatina de Animalitos'] },
  balon: { nombre: 'Balón', usos: ['objetivo, sprite y pegatina de Fútbol'] },
  carita: { nombre: 'Carita', usos: ['objetivo de El monstruo amarillo'] },
  estrella: {
    nombre: 'Estrella',
    usos: ['sprite y carta de Navidad; carta del monstruo amarillo; pegatina'],
  },
  canica: { nombre: 'Canica', usos: ['sprite y carta de Navidad'] },
  reno: { nombre: 'Reno', usos: ['sprite y carta de Navidad'] },
  copo: { nombre: 'Copo de nieve', usos: ['refuerzo y carta de Navidad'] },
  campana: { nombre: 'Campana', usos: ['carta de Navidad'] },
  galleta: { nombre: 'Galleta', usos: ['carta de Navidad y del monstruo amarillo'] },
  calcetin: { nombre: 'Calcetín', usos: ['carta de Navidad'] },
  perro: { nombre: 'Perro', usos: ['sprite y carta de Animalitos'] },
  pato: { nombre: 'Pato', usos: ['sprite, carta y pegatina de Animalitos'] },
  vaca: { nombre: 'Vaca', usos: ['sprite y carta de Animalitos'] },
  huevo: {
    nombre: 'Huevo',
    usos: ['carta de Animalitos; sprite del monstruo amarillo; pegatina'],
  },
  hueso: { nombre: 'Hueso', usos: ['carta de Animalitos'] },
  pez: { nombre: 'Pez', usos: ['carta de Animalitos'] },
  huella: {
    nombre: 'Huella',
    usos: ['refuerzo y carta de Animalitos; carta del monstruo amarillo'],
  },
  botas: { nombre: 'Botas', usos: ['sprite y carta de Fútbol'] },
  trofeo: { nombre: 'Trofeo', usos: ['sprite, carta y pegatina de Fútbol'] },
  bandera: { nombre: 'Bandera', usos: ['sprite y carta de Fútbol'] },
  silbato: { nombre: 'Silbato', usos: ['refuerzo y carta de Fútbol'] },
  guante: { nombre: 'Guante', usos: ['carta de Fútbol'] },
  camiseta: { nombre: 'Camiseta', usos: ['carta de Fútbol'] },
  cono: { nombre: 'Cono', usos: ['carta de Fútbol'] },
  pulpo: {
    nombre: 'Pulpo',
    usos: ['sprite y carta del monstruo amarillo; pegatina'],
  },
  sol: { nombre: 'Sol', usos: ['sprite y carta del monstruo amarillo'] },
  corazon: { nombre: 'Corazón', usos: ['carta del monstruo amarillo'] },
  nube: { nombre: 'Nube', usos: ['carta del monstruo amarillo'] },
  rayo: { nombre: 'Rayo', usos: ['carta del monstruo amarillo'] },
  contento: { nombre: 'Carita contenta', usos: ['avatar'] },
  contenta: { nombre: 'Carita contenta de pelo largo', usos: ['avatar'] },
};

const FONDOS = [
  ['navidad', 'Fondo de Navidad', ['menú', 'partida']],
  ['animalitos', 'Fondo de Animalitos', ['menú', 'partida']],
  ['futbol', 'Fondo de Fútbol', ['menú', 'partida']],
  ['amarillo', 'Fondo del monstruo amarillo', ['menú', 'partida']],
];

export const PIEZAS = {};

for (const p of PROPIAS) {
  const { id, nombre, estado, tamanos, usos, problema, prioridad, nota, varianteDe } = p;
  PIEZAS[id] = {
    id,
    nombre,
    tipo: 'propio',
    fuente: `assets/propios/${id}.svg`,
    licencia: LICENCIA_PROPIA,
    usos,
    tamanos,
    estado,
    problema,
    prioridad,
    nota,
  };
  if (varianteDe) PIEZAS[id].varianteDe = varianteDe;
}

// ARASAAC: la lista de ids es la de `js/arasaac.js`; aquí solo se envuelve con
// metadatos. Cada concepto se identifica por el nombre que ya usan los mundos.
for (const [concepto, idArasaac] of Object.entries(PICTOGRAMAS_ARASAAC)) {
  const meta = ARASAAC_META[concepto];
  if (!meta) {
    throw new Error(
      `ARASAAC_META no define «${concepto}»: añade su nombre y su uso real en js/arte.js.`,
    );
  }
  PIEZAS[concepto] = {
    id: concepto,
    nombre: meta.nombre,
    tipo: 'arasaac',
    fuente: `assets/arasaac/${idArasaac}.png`,
    licencia: LICENCIA_ARASAAC,
    usos: [...meta.usos],
    tamanos: [48, 150, 500],
    estado: 'aprobado',
    nota: `Pictograma de ARASAAC ${idArasaac}, de Sergio Palao (Gobierno de Aragón).`,
  };
}

for (const concepto of Object.keys(ARASAAC_META)) {
  if (!PICTOGRAMAS_ARASAAC[concepto]) {
    throw new Error(`ARASAAC_META define «${concepto}», que ya no está en js/arasaac.js.`);
  }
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

// La única reserva: quien pinta una pieza de contenido pide esta función y
// nunca repite el `??` por su cuenta.
export function imagenSegura(id) {
  return imagen(id) ?? imagen('sin-dibujo');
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
