import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MUNDOS, MECANICAS } from '../js/contenido.js';
import { PEGATINAS } from '../js/pegatinas.js';
import { PICTOGRAMAS_ARASAAC } from '../js/arasaac.js';
import { PIEZAS, pieza, dibujo, imagen, imagenSegura, dataUri, fondo, cargarArte } from '../js/arte.js';

// Arte (docs/adr/0003-arte-arasaac-primero.md y 0004-catalogo-de-piezas.md):
// el manifiesto es la única fuente de verdad. Las piezas propias viven en un
// SVG por fichero, ARASAAC es arte externo y los fondos siguen siendo
// generadores paramétricos declarados en el mismo catálogo.
const raiz = new URL('..', import.meta.url);
const ruta = (relativa) => fileURLToPath(new URL(relativa, raiz));
const existe = (relativa) => existsSync(ruta(relativa));
const leer = (relativa) => readFileSync(ruta(relativa), 'utf8');

// Las piezas propias no se enumeran a mano: salen de la carpeta, que es lo que
// se compara contra el manifiesto. Así un SVG nuevo sin ficha (o una ficha sin
// fichero) hace fallar los tests en vez de quedarse fuera de la lista.
const PROPIOS = readdirSync(ruta('assets/propios'))
  .filter((f) => f.endsWith('.svg'))
  .map((f) => f.slice(0, -4))
  .sort();

const VARIANTES = {
  silencio: 'sonido',
  musicaApagada: 'musica',
  pantallaSalir: 'pantalla',
};

const ESTADOS = ['boceto', 'aprobado'];

const FONDOS = ['navidad', 'animalitos', 'futbol', 'amarillo'];
const CAMPOS = ['id', 'nombre', 'tipo', 'fuente', 'licencia', 'usos', 'tamanos', 'estado', 'nota'];
const TIPOS = ['propio', 'arasaac', 'fondo'];

const esPropio = (id) => pieza(id)?.tipo === 'propio';

test('cada pieza propia tiene su ficha y su fichero SVG', () => {
  assert.ok(PIEZAS && typeof PIEZAS === 'object', 'js/arte.js exporta el manifiesto');
  const propios = Object.values(PIEZAS).filter((p) => p.tipo === 'propio').map((p) => p.id);
  assert.deepEqual(
    propios.sort(),
    [...PROPIOS].sort(),
    'las fichas propias no coinciden con los SVG de assets/propios',
  );
  for (const id of PROPIOS) {
    assert.ok(existe(`assets/propios/${id}.svg`), `${id}: falta assets/propios/${id}.svg`);
  }
});

test('no quedan SVG propios sin ficha ni fichas sin fichero', () => {
  for (const id of PROPIOS) {
    assert.equal(pieza(id)?.tipo, 'propio', `assets/propios/${id}.svg: le falta su ficha en js/arte.js`);
  }
  for (const p of Object.values(PIEZAS)) {
    if (p.tipo !== 'propio') continue;
    assert.ok(existe(`assets/propios/${p.id}.svg`), `${p.id}: falta assets/propios/${p.id}.svg`);
  }
});

test('cada SVG propio es editable por separado y sin contenido prohibido', () => {
  for (const id of PROPIOS) {
    const svg = leer(`assets/propios/${id}.svg`);
    assert.match(svg, /^<svg [^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, `${id}: es un SVG`);
    assert.match(svg, /viewBox="0 0 120 120"/, `${id}: lienzo de 120×120`);
    assert.doesNotMatch(svg, /<text/i, `${id}: el juego no usa texto`);
    assert.doesNotMatch(svg, /<script/i, `${id}: sin scripts`);
    assert.doesNotMatch(svg, /<image|href=/i, `${id}: sin recursos externos`);
  }
});

test('la ficha de cada pieza está completa y con un tipo conocido', () => {
  for (const [id, p] of Object.entries(PIEZAS)) {
    assert.equal(p.id, id, `${id}: el id de la ficha coincide`);
    for (const campo of CAMPOS) {
      assert.ok(p[campo] !== undefined && p[campo] !== null, `${id}: falta ${campo}`);
    }
    assert.ok(TIPOS.includes(p.tipo), `${id}: tipo ${p.tipo}`);
    assert.ok(Array.isArray(p.usos), `${id}: usos es lista`);
    assert.ok(Array.isArray(p.tamanos) && p.tamanos.length > 0, `${id}: declara tamaños`);
    assert.ok(p.tamanos.every((n) => Number.isFinite(n) && n > 0), `${id}: tamaños en píxeles`);
    assert.equal(typeof p.nota, 'string');
    assert.ok(p.nota.length > 0, `${id}: nota para el adulto`);
    assert.ok(ESTADOS.includes(p.estado), `${id}: estado «${p.estado}» fuera de boceto/aprobado`);
    assert.ok(p.usos.length > 0, `${id}: una pieza sin uso es una reserva muerta`);
  }
});

test('toda pieza propia declara un estado auditado; ARASAAC y fondos siguen aprobados', () => {
  for (const p of Object.values(PIEZAS)) {
    if (p.tipo === 'propio') assert.ok(ESTADOS.includes(p.estado), `${p.id}: estado auditado`);
    else assert.equal(p.estado, 'aprobado', `${p.id}: arte ya elegido`);
  }
});

test('las variantes se declaran sin duplicar el dibujo', () => {
  for (const [id, base] of Object.entries(VARIANTES)) {
    const variante = pieza(id);
    const original = pieza(base);
    assert.ok(variante, `${id}: la variante existe`);
    assert.ok(original, `${id}: la pieza base ${base} existe`);
    assert.equal(variante.varianteDe, base, `${id}: declara de quién es variante`);
    assert.equal(variante.tipo, original.tipo, `${id}: misma fuente de arte que ${base}`);
    assert.notEqual(variante.fuente, original.fuente, `${id}: conserva su propio fichero`);
    assert.ok(existe(variante.fuente), `${id}: su SVG está en el repo`);
  }
  for (const p of Object.values(PIEZAS)) {
    if (p.varianteDe === undefined) continue;
    assert.equal(p.tipo, 'propio', `${p.id}: solo el arte propio declara variantes`);
    assert.equal(p.varianteDe, VARIANTES[p.id], `${p.id}: variante declarada a mano`);
  }
});

test('una pieza es un id, una fuente y un significado', () => {
  const porFuente = new Map();
  for (const p of Object.values(PIEZAS)) {
    if (p.tipo === 'fondo') continue; // cuatro fondos comparten el generador
    const previa = porFuente.get(p.fuente);
    assert.equal(previa, undefined, `${p.id} y ${previa?.id} apuntan al mismo dibujo`);
    porFuente.set(p.fuente, p);
  }
  const ids = Object.values(PICTOGRAMAS_ARASAAC);
  assert.equal(new Set(ids).size, ids.length, 'ningún id de ARASAAC se declara dos veces');
});

test('cada dibujo tiene un nombre canónico, sin sufijo de fuente', () => {
  for (const id of Object.keys(PIEZAS)) {
    assert.doesNotMatch(id, /arasaac/i, `${id}: la fuente es un metadato, no parte del nombre`);
  }
  assert.equal(pieza('pulpo')?.fuente, 'assets/arasaac/3379.png', 'el pulpo es el PNG 3379');
  assert.equal(pieza('estrella')?.fuente, 'assets/arasaac/3100.png', 'la estrella es el PNG 3100');
  assert.equal(pieza('chispa')?.tipo, 'propio', 'la chispa es un gesto propio');
  assert.equal(pieza('sin-dibujo')?.tipo, 'propio', 'la reserva no es una pieza de contenido');
});

test('los usos de ARASAAC reflejan cartas, sprites y pegatinas reales', () => {
  const usos = (id) => pieza(id).usos.join(' ').toLowerCase();
  assert.match(usos('huella'), /monstruo amarillo/, 'huella también es carta del mundo amarillo');
  assert.match(usos('huevo'), /sprite/, 'huevo también es sprite del mundo amarillo');
  assert.match(usos('pulpo'), /sprite/, 'pulpo también es sprite del mundo amarillo');
  for (const id of ['estrella', 'galleta', 'huella', 'sol', 'pulpo']) {
    assert.match(usos(id), /amarillo/, `${id}: declara su uso en el monstruo amarillo`);
  }
  for (const id of ['regalo', 'gato', 'balon']) {
    assert.match(usos(id), /sprite/, `${id}: es objetivo, sprite y pegatina`);
    assert.match(usos(id), /pegatina/, `${id}: es objetivo, sprite y pegatina`);
  }
  assert.match(usos('trofeo'), /sprite.*pegatina|pegatina.*sprite/);
  assert.match(usos('pato'), /sprite.*pegatina|pegatina.*sprite/);
});

test('sol sustituye a la chispa en cartas y sprites del mundo amarillo', () => {
  const amarillo = MUNDOS.find((m) => m.id === 'amarillo');
  assert.ok(amarillo.sprites.includes('sol'), 'el sprite del mundo amarillo es el sol');
  assert.ok(amarillo.parejas.includes('sol'), 'la carta del mundo amarillo es el sol');
  assert.ok(!amarillo.sprites.includes('chispa') && !amarillo.parejas.includes('chispa'));
  assert.equal(amarillo.refuerzo, 'chispa', 'el refuerzo propio se queda en la chispa');
  assert.equal(pieza('sol').fuente, 'assets/arasaac/7252.png');
  assert.match(pieza('sol').usos.join(' ').toLowerCase(), /sprite.*carta|carta.*sprite/);
});

test('los 32 conceptos de ARASAAC se registran desde js/arasaac.js sin duplicar ids', () => {
  const conceptos = Object.keys(PICTOGRAMAS_ARASAAC);
  assert.equal(conceptos.length, 32, '32 conceptos en el catálogo de ARASAAC');
  for (const nombre of ['copo', 'huella', 'estrella', 'pulpo', 'silbato', 'sol']) {
    assert.ok(conceptos.includes(nombre), `el concepto canónico «${nombre}» existe`);
  }
  for (const viejo of ['copoArasaac', 'huellaArasaac', 'estrellaArasaac', 'bichoArasaac', 'silbatoArasaac', 'chispaArasaac']) {
    assert.ok(!conceptos.includes(viejo), `«${viejo}» ya no se declara`);
  }
  let cuantos = 0;
  for (const concepto of conceptos) {
    const p = pieza(concepto);
    assert.ok(p, `${concepto}: está en el manifiesto`);
    assert.equal(p.tipo, 'arasaac', `${concepto}: es arte externo`);
    assert.equal(p.fuente, `assets/arasaac/${PICTOGRAMAS_ARASAAC[concepto]}.png`, `${concepto}: su PNG`);
    assert.equal(p.licencia, 'CC BY-NC-SA 4.0', `${concepto}: licencia`);
  }
  for (const p of Object.values(PIEZAS)) if (p.tipo === 'arasaac') cuantos += 1;
  assert.equal(cuantos, conceptos.length, 'no se declaran conceptos ARASAAC de más');
});

test('cada concepto de ARASAAC tiene su PNG de 500 px en el repo', () => {
  const ids = new Set(Object.values(PICTOGRAMAS_ARASAAC));
  assert.ok(ids.size >= 20, 'hay un catálogo, no cuatro sueltos');
  for (const [concepto, id] of Object.entries(PICTOGRAMAS_ARASAAC)) {
    assert.ok(Number.isInteger(id) && id > 0, `${concepto}: el id es un entero`);
    const relativa = `assets/arasaac/${id}.png`;
    assert.ok(existe(relativa), `${concepto}: falta ${relativa}`);
    const cabecera = readFileSync(ruta(relativa)).subarray(0, 24);
    assert.equal(cabecera.subarray(1, 4).toString('ascii'), 'PNG', `${concepto}: es PNG`);
    assert.equal(cabecera.readUInt32BE(16), 500, `${concepto}: 500 px de ancho`);
    assert.equal(cabecera.readUInt32BE(20), 500, `${concepto}: 500 px de alto`);
  }
});

test('no quedan PNG sueltos sin catálogo', () => {
  const usados = new Set(Object.values(PICTOGRAMAS_ARASAAC).map((id) => `${id}.png`));
  for (const fichero of readdirSync(ruta('assets/arasaac'))) {
    if (!fichero.endsWith('.png')) continue;
    assert.ok(usados.has(fichero), `assets/arasaac/${fichero} no lo usa ningún concepto`);
  }
});

test('los cuatro fondos se declaran con js/fondos.js como fuente', () => {
  const fondos = Object.values(PIEZAS).filter((p) => p.tipo === 'fondo').map((p) => p.id);
  assert.deepEqual(fondos.sort(), [...FONDOS].sort());
  for (const id of FONDOS) {
    const p = pieza(id);
    assert.equal(p.fuente, 'js/fondos.js', `${id}: el generador es la fuente`);
    assert.equal(typeof p.generar, 'function', `${id}: se puede generar`);
    const mundo = MUNDOS.find((m) => m.fondoArte === id);
    assert.equal(fondo(mundo).id, id, `${mundo.id}: resuelve su fondo`);
    assert.equal(fondo(mundo).generar(mundo), p.generar(mundo), `${id}: un solo generador`);
  }
  assert.equal(fondo({ fondoArte: 'no-existe' }).id, 'navidad', 'sin fondo conocido cae en navidad');
});

test('imagen devuelve ruta de ARASAAC o data-URI propio, nunca un nombre', () => {
  assert.equal(imagen('gato'), `assets/arasaac/${PICTOGRAMAS_ARASAAC.gato}.png`);
  assert.equal(MUNDOS.find((m) => m.id === 'animalitos').imagen, imagen('gato'));
  assert.equal(imagen('no-existe'), null);
  assert.equal(dibujo('gato'), null, 'ARASAAC no es un dibujo propio');
  assert.equal(pieza('no-existe'), null);
});

test('dataUri codifica un SVG para usarlo como src', () => {
  assert.equal(
    dataUri('<svg xmlns="http://www.w3.org/2000/svg"></svg>'),
    'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg"></svg>'),
  );
});

test('no quedan ficheros de arte con nombre antiguo', () => {
  assert.equal(existe('js/pictogramas.js'), false, 'js/pictogramas.js ya no tiene importadores');
  assert.equal(existe('js/svg.js'), false, 'js/svg.js ya no tiene importadores');
});

test('js/contenido.js pide la imagen al catálogo, no a la fachada de ARASAAC', () => {
  const contenido = leer('js/contenido.js');
  assert.doesNotMatch(contenido, /imagenArasaac/, 'contenido usa imagen() de js/arte.js');
  assert.doesNotMatch(contenido, /from '\.\/arasaac\.js'/, 'contenido no importa la fachada de ARASAAC');
  assert.match(contenido, /import \{ imagen \} from '\.\/arte\.js'/);
});

test('cargarArte precarga los SVG propios una sola vez', async () => {
  const llamadas = [];
  const leerSvg = async (id) => {
    llamadas.push(id);
    return leer(`assets/propios/${id}.svg`);
  };
  await cargarArte({ cargar: leerSvg });
  assert.deepEqual(llamadas.sort(), [...PROPIOS].sort(), 'precarga todas las piezas propias');
  for (const id of PROPIOS) {
    assert.equal(dibujo(id), leer(`assets/propios/${id}.svg`), `${id}: queda cargado en memoria`);
    assert.match(imagen(id), /^data:image\/svg\+xml;charset=utf-8,/, `${id}: listo para <img>`);
  }
  const antes = llamadas.length;
  await cargarArte({ cargar: leerSvg });
  assert.equal(llamadas.length, antes, 'la segunda llamada no vuelve a pedir ficheros');
});

test('imagenSegura centraliza la reserva sin repetir la expresión', () => {
  const reserva = imagen('sin-dibujo');
  assert.ok(reserva, 'la reserva está cargada');
  assert.equal(imagenSegura('no-existe'), reserva);
  assert.equal(imagenSegura('destello'), imagen('destello'));
  // `arte.js` define la función; el resto la usa y no repite el `??`.
  for (const fichero of readdirSync(ruta('js')).filter((f) => f.endsWith('.js') && f !== 'arte.js')) {
    assert.doesNotMatch(
      leer(`js/${fichero}`),
      /imagen\([^)]*\)\s*\?\?\s*imagen\(['"]sin-dibujo['"]\)/,
      `js/${fichero}: la reserva se pide con imagenSegura`,
    );
  }
});

test('si un SVG propio no carga, cargarArte falla y no deja la app a medias', async () => {
  const mod = await import(`../js/arte.js?fallo=${Date.now()}`);
  await assert.rejects(
    mod.cargarArte({ cargar: async () => Promise.reject(new Error('404')) }),
    /404/,
    'el fallo llega a main.js',
  );
  assert.equal(mod.dibujo('destello'), null, 'no se guarda una pieza a medias');
});

test('los objetivos de los cuatro mundos son pictogramas ARASAAC', () => {
  const esperados = { navidad: 'regalo', animalitos: 'gato', futbol: 'balon', amarillo: 'carita' };
  assert.deepEqual(Object.fromEntries(MUNDOS.map((m) => [m.id, m.objetivo])), esperados);
  for (const m of MUNDOS) {
    assert.equal(m.imagen, imagen(m.objetivo), `${m.id}: la imagen es la del objetivo`);
  }
});

test('cada carta y sprite es un pictograma ARASAAC; el refuerzo viene del catálogo', () => {
  for (const m of MUNDOS) {
    for (const campo of ['parejas', 'sprites']) {
      for (const concepto of m[campo]) {
        assert.equal(pieza(concepto)?.tipo, 'arasaac', `${m.id}.${campo}: «${concepto}» no es ARASAAC`);
      }
    }
    assert.ok(pieza(m.refuerzo), `${m.id}: el refuerzo está en el catálogo`);
    assert.ok(['arasaac', 'propio'].includes(pieza(m.refuerzo).tipo), `${m.id}: tipo de refuerzo`);
  }
});

test('cada refuerzo es el dibujo que le toca', () => {
  const esperados = {
    navidad: ['copo', 'arasaac'],
    animalitos: ['huella', 'arasaac'],
    futbol: ['silbato', 'arasaac'],
    amarillo: ['chispa', 'propio'],
  };
  for (const m of MUNDOS) {
    assert.deepEqual([m.refuerzo, pieza(m.refuerzo)?.tipo], esperados[m.id], `${m.id}: refuerzo correcto`);
  }
});

test('lo que se transformó deja de usar el dibujo propio', () => {
  const propiosEnCartas = MUNDOS.flatMap((m) => [m.objetivo, ...m.parejas, ...m.sprites]).filter(esPropio);
  assert.deepEqual(propiosEnCartas, [], 'objetivos, cartas y sprites no se dibujan a mano');
  for (const p of PEGATINAS) {
    assert.equal(pieza(p.pictograma)?.tipo, 'arasaac', `pegatina ${p.id}: pictograma de ARASAAC`);
    assert.equal(p.icono, undefined, `pegatina ${p.id}: ya no lleva dibujo propio`);
  }
});

test('el mismo concepto usa el mismo pictograma en carta, objetivo y pegatina', () => {
  const futbol = MUNDOS.find((m) => m.id === 'futbol');
  const balon = PEGATINAS.find((p) => p.id === 'balon');
  assert.equal(imagen(balon.pictograma), futbol.imagen);
  const regalo = PEGATINAS.find((p) => p.id === 'regalo');
  assert.equal(imagen(regalo.pictograma), MUNDOS.find((m) => m.id === 'navidad').imagen);
});

test('no queda ningún dibujo de contenido inline en JS', () => {
  for (const fichero of ['main.js', 'escena-parejas.js']) {
    const js = leer(`js/${fichero}`);
    assert.doesNotMatch(js, /<svg[\s>]/i, `${fichero}: sin SVG inline`);
    assert.doesNotMatch(js, /<path[\s>]|<circle[\s>]|<ellipse[\s>]/i, `${fichero}: sin dibujo inline`);
  }
});
