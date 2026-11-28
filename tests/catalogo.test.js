import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PIEZAS, pieza } from '../js/arte.js';
import { PICTOGRAMAS_ARASAAC } from '../js/arasaac.js';
import { MUNDOS, MECANICAS } from '../js/contenido.js';
import { PEGATINAS } from '../js/pegatinas.js';
import { auditoriaMarkdown } from '../scripts/arte-auditoria.mjs';

// Guardarraíles del catálogo (docs/adr/0004-catalogo-de-piezas.md, ticket 16):
// el manifiesto, los ficheros de `assets/` y los usos reales tienen que contar
// la misma historia. Un dibujo nuevo sin ficha, una ficha sin fichero, una
// fuente repetida o una pieza que ya no pinta nadie rompen aquí con un mensaje
// que dice qué falta.
const raiz = new URL('..', import.meta.url);
const ruta = (relativa) => fileURLToPath(new URL(relativa, raiz));
const existe = (relativa) => existsSync(ruta(relativa));
const leer = (relativa) => readFileSync(ruta(relativa), 'utf8');

const CAMPOS = ['id', 'nombre', 'tipo', 'fuente', 'licencia', 'usos', 'tamanos', 'estado', 'nota'];
const TIPOS = ['propio', 'arasaac', 'fondo'];
const ESTADOS = ['boceto', 'aprobado'];
// La única reserva admitida: cubre un hueco, no es contenido.
const RESERVA = 'sin-dibujo';

const piezas = () => Object.values(PIEZAS);
const deTipo = (tipo) => piezas().filter((p) => p.tipo === tipo);

// La auditoría se genera desde el manifiesto: una decisión visual no vive solo
// en la cabeza de quien la tomó. Si la tabla y `js/arte.js` se separan, este
// test lo dice antes de publicar.

test('el manifiesto no repite ids y cada ficha se identifica con el suyo', () => {
  const ids = piezas().map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length, 'hay ids repetidos en PIEZAS');
  for (const [clave, p] of Object.entries(PIEZAS)) {
    assert.equal(p.id, clave, `${clave}: la clave del manifiesto y su id no coinciden`);
  }
});

test('toda ficha está completa, con uso y en un estado conocido', () => {
  for (const p of piezas()) {
    for (const campo of CAMPOS) {
      assert.ok(p[campo] !== undefined && p[campo] !== null, `${p.id}: falta «${campo}» en la ficha`);
    }
    assert.ok(TIPOS.includes(p.tipo), `${p.id}: tipo «${p.tipo}» desconocido`);
    assert.ok(Array.isArray(p.usos) && p.usos.length > 0, `${p.id}: la ficha no declara ningún uso`);
    assert.ok(Array.isArray(p.tamanos) && p.tamanos.length > 0, `${p.id}: no declara tamaños`);
    assert.ok(ESTADOS.includes(p.estado), `${p.id}: estado «${p.estado}» fuera de boceto/aprobado`);
    assert.equal(typeof p.nota, 'string', `${p.id}: falta la nota para el adulto`);
    assert.ok(p.nota.length > 0, `${p.id}: la nota está vacía`);
  }
});

test('cada pieza propia tiene su SVG y cada SVG de assets/propios tiene su ficha', () => {
  const ficheros = readdirSync(ruta('assets/propios'))
    .filter((f) => f.endsWith('.svg'))
    .map((f) => f.slice(0, -4))
    .sort();
  const fichas = deTipo('propio').map((p) => p.id).sort();
  for (const id of fichas) {
    assert.ok(existe(`assets/propios/${id}.svg`), `${id}: la ficha no tiene assets/propios/${id}.svg`);
  }
  for (const id of ficheros) {
    assert.ok(pieza(id)?.tipo === 'propio', `assets/propios/${id}.svg no tiene ficha propia en js/arte.js`);
  }
  assert.deepEqual(fichas, ficheros, 'las fichas propias y los SVG de assets/propios no coinciden');
});

test('la auditoría se regenera desde el manifiesto y coincide línea a línea', () => {
  assert.ok(existe('docs/arte/auditoria.md'), 'falta docs/arte/auditoria.md');
  assert.equal(
    leer('docs/arte/auditoria.md').trimEnd(),
    auditoriaMarkdown(PIEZAS).trimEnd(),
    'docs/arte/auditoria.md está desfasada: ejecuta npm run arte:auditoria',
  );
  const propias = deTipo('propio');
  assert.equal(propias.length, 23, 'el manifiesto declara 23 piezas propias');
  for (const p of propias) {
    assert.ok(p.problema && p.prioridad, `${p.id}: el manifiesto declara problema y prioridad`);
  }
});

test('el proceso de rediseño está documentado con los tres tamaños y la publicación', () => {
  assert.ok(existe('docs/arte/README.md'), 'falta docs/arte/README.md');
  const proceso = leer('docs/arte/README.md');
  for (const pieza of ['40', '100', '300', 'npm run check', 'npm test', 'Pages', 'boceto', 'aprobado']) {
    assert.ok(proceso.includes(pieza), `el proceso no menciona «${pieza}»`);
  }
});

test('todo SVG propio es de 120×120 y no lleva texto, scripts ni recursos', () => {
  for (const p of deTipo('propio')) {
    const svg = leer(p.fuente);
    assert.ok(svg.trimStart().startsWith('<svg'), `${p.id}: ${p.fuente} no empieza por <svg`);
    assert.match(svg, /viewBox="0 0 120 120"/, `${p.id}: ${p.fuente} no tiene lienzo 120×120`);
    for (const prohibido of [/<text/i, /<script/i, /<image/i, /href=/i, /url\(/i]) {
      assert.doesNotMatch(svg, prohibido, `${p.id}: ${p.fuente} contiene ${prohibido}`);
    }
  }
});

test('cada pieza ARASAAC tiene su PNG de 500×500 y los ids no se repiten', () => {
  const ids = Object.values(PICTOGRAMAS_ARASAAC);
  assert.equal(new Set(ids).size, ids.length, 'js/arasaac.js repite un id de pictograma');
  for (const p of deTipo('arasaac')) {
    assert.ok(existe(p.fuente), `${p.id}: falta ${p.fuente}`);
    const cabecera = readFileSync(ruta(p.fuente)).subarray(0, 24);
    assert.equal(cabecera.subarray(1, 4).toString('ascii'), 'PNG', `${p.id}: ${p.fuente} no es PNG`);
    assert.equal(cabecera.readUInt32BE(16), 500, `${p.id}: ${p.fuente} no mide 500 px de ancho`);
    assert.equal(cabecera.readUInt32BE(20), 500, `${p.id}: ${p.fuente} no mide 500 px de alto`);
  }
  const usados = new Set(deTipo('arasaac').map((p) => p.fuente.split('/').pop()));
  for (const fichero of readdirSync(ruta('assets/arasaac'))) {
    if (fichero.endsWith('.png')) {
      assert.ok(usados.has(fichero), `assets/arasaac/${fichero} no lo usa ninguna pieza`);
    }
  }
});

test('cada fondo tiene generador y es el fondoArte de un mundo', () => {
  const fondos = deTipo('fondo');
  assert.equal(fondos.length, 4, 'el catálogo declara los cuatro fondos');
  const deMundos = MUNDOS.map((m) => m.fondoArte).sort();
  assert.deepEqual(fondos.map((p) => p.id).sort(), deMundos, 'los fondos y los mundo.fondoArte no coinciden');
  for (const m of MUNDOS) {
    const p = pieza(m.fondoArte);
    assert.ok(p, `${m.id}: su fondoArte «${m.fondoArte}» no está en el catálogo`);
    assert.equal(p.tipo, 'fondo', `${m.id}: «${m.fondoArte}» no es una pieza de tipo fondo`);
    assert.equal(typeof p.generar, 'function', `${m.id}: «${m.fondoArte}» no tiene generador`);
    assert.match(p.generar(m), /<svg[\s>]/i, `${m.id}: el generador no devuelve un SVG`);
  }
});

test('toda variante apunta a una pieza existente, sin ciclos y con fichero propio', () => {
  for (const p of piezas()) {
    const vistos = new Set([p.id]);
    let actual = p;
    while (actual.varianteDe !== undefined) {
      assert.ok(typeof actual.varianteDe === 'string', `${actual.id}: varianteDe no es un id`);
      assert.ok(!vistos.has(actual.varianteDe), `${p.id}: varianteDe crea un ciclo con «${actual.varianteDe}»`);
      const base = pieza(actual.varianteDe);
      assert.ok(base, `${actual.id}: varianteDe apunta a «${actual.varianteDe}», que no existe`);
      assert.notEqual(base.fuente, actual.fuente, `${actual.id}: comparte fichero con su variante base`);
      vistos.add(actual.varianteDe);
      actual = base;
    }
  }
});

test('dos piezas nunca comparten fuente (los fondos son el mismo generador aparte)', () => {
  const porFuente = new Map();
  for (const p of piezas()) {
    if (p.tipo === 'fondo') continue; // los cuatro fondos comparten js/fondos.js a propósito
    const previa = porFuente.get(p.fuente);
    assert.equal(previa, undefined, `${p.id} y ${previa?.id} apuntan a la misma fuente: ${p.fuente}`);
    porFuente.set(p.fuente, p);
  }
});

test('ninguna pieza propia de contenido queda sin uso real', () => {
  const usados = new Set();
  for (const m of MUNDOS) {
    for (const id of [m.fondoArte, m.objetivo, m.refuerzo, ...m.sprites, ...m.parejas]) usados.add(id);
  }
  for (const [id, m] of Object.entries(MECANICAS)) {
    if (!m.implementada) continue;
    if (m.icono) usados.add(m.icono);
    // El icono de parejas se construye como `${icono}${tablero}` (main.js).
    if (id === 'parejas') for (const n of m.tableros) usados.add(`${m.icono}${n}`);
  }
  for (const p of PEGATINAS) usados.add(p.pictograma);

  // Además de los catálogos, vale una referencia literal desde cualquier
  // fuente de `js/` (el id entrecomillado), sin contar comentarios.
  const sinComentarios = (texto) =>
    texto.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  const fuentes = readdirSync(ruta('js'))
    .filter((f) => f.endsWith('.js') && f !== 'arte.js')
    .map((f) => sinComentarios(leer(`js/${f}`)))
    .join('\n');
  for (const p of deTipo('propio')) {
    if (new RegExp(`['"\`]${p.id}['"\`]`).test(fuentes)) usados.add(p.id);
  }

  for (const p of deTipo('propio')) {
    // Única excepción: la reserva, que sustituye a la pieza que falte.
    if (p.id === RESERVA) continue;
    assert.ok(usados.has(p.id), `${p.id}: la ficha no la usa ni un mundo, ni una mecánica, ni una pegatina, ni js/`);
  }
});

test('toda mecánica implementada tiene un icono de menú que es una pieza, no la reserva', () => {
  for (const [id, m] of Object.entries(MECANICAS)) {
    if (!m.implementada) continue;
    assert.ok(m.icono, `${id}: la mecánica implementada no declara icono de menú`);
    // El menú de parejas pinta `${icono}${tablero}` (js/main.js); hay que
    // validar los tres tableros, no solo el icono base.
    const iconos = id === 'parejas' ? m.tableros.map((n) => `${m.icono}${n}`) : [m.icono];
    for (const icono of iconos) {
      const p = pieza(icono);
      assert.ok(p, `${id}: el icono de menú «${icono}» no está en el catálogo`);
      assert.notEqual(p.id, RESERVA, `${id}: el icono de menú «${icono}» cae en la reserva sin dibujo`);
      assert.ok(
        ['propio', 'arasaac'].includes(p.tipo),
        `${id}: el icono de menú «${icono}» no se puede pintar (tipo ${p.tipo})`,
      );
    }
  }
  assert.deepEqual(MECANICAS.parejas.tableros, [4, 6, 8], 'parejas declara sus tres tableros');
  for (const n of MECANICAS.parejas.tableros) {
    assert.ok(pieza(`parejas${n}`), `parejas${n}: el tablero de ${n} no tiene icono de menú`);
  }
});

test('no hay SVG inline en js/ fuera de arte.js y fondos.js', () => {
  const permitidos = new Set(['arte.js', 'fondos.js']);
  for (const fichero of readdirSync(ruta('js')).filter((f) => f.endsWith('.js'))) {
    if (permitidos.has(fichero)) continue;
    assert.doesNotMatch(leer(`js/${fichero}`), /<svg[\s>]/i, `js/${fichero}: SVG inline fuera del catálogo`);
  }
});

test('el índice de assets/propios coincide con el directorio y con las fichas propias', () => {
  assert.ok(existe('assets/propios/indice.json'), 'falta assets/propios/indice.json: ejecuta npm run arte:indice');
  const indice = JSON.parse(leer('assets/propios/indice.json'));
  const ficheros = readdirSync(ruta('assets/propios'))
    .filter((f) => f.endsWith('.svg'))
    .sort((a, b) => a.localeCompare(b, 'en'));
  assert.equal(indice.directorio, 'assets/propios');
  assert.deepEqual(indice.ficheros, ficheros, 'el índice no coincide con los SVG del directorio');
  assert.deepEqual(
    indice.ficheros.map((f) => f.replace(/\.svg$/, '')).sort(),
    deTipo('propio').map((p) => p.id).sort(),
    'el índice y las piezas propias del manifiesto no coinciden',
  );
});

test('los iconos propios de dos tonos conservan contorno y relleno', () => {
  for (const id of ['otro-juego', 'lugar']) {
    const svg = leer(`assets/propios/${id}.svg`);
    const fijos = new Set(
      [...svg.matchAll(/(?:fill|stroke)="#([0-9a-f]{6})"/gi)].map((m) => m[1].toLowerCase()),
    );
    assert.ok(fijos.size >= 2, `${id}: necesita al menos dos tonos fijos, no una silueta plana`);
    assert.match(svg, /stroke-width="\d/, `${id}: el contorno necesita grosor para leerse a 40 px`);
  }
  assert.match(leer('assets/propios/lugar.svg'), /currentColor/, 'lugar usa el color del mundo como acento');
});

test('los scripts de licencia, índice y auditoría están declarados', () => {
  const scripts = JSON.parse(leer('package.json')).scripts;
  assert.equal(scripts['arasaac:licencia'], 'node scripts/arasaac-licencia.mjs --scrape');
  assert.equal(scripts['arte:indice'], 'node scripts/arte-indice.mjs');
  assert.equal(scripts['arte:auditoria'], 'node scripts/arte-auditoria.mjs');
});

test('ATTRIBUTION.md incluye el sol 7252 que sustituye a la chispa en cartas', () => {
  assert.match(leer('ATTRIBUTION.md'), /\| sol \| 7252 \|/);
  assert.match(pieza('sol').nota, /7252/);
});

test('los cuatro refuerzos resuelven a una pieza del catálogo y no a la reserva', () => {
  for (const m of MUNDOS) {
    const p = pieza(m.refuerzo);
    assert.ok(p, `${m.id}: el refuerzo «${m.refuerzo}» no está en el catálogo`);
    assert.notEqual(p.id, RESERVA, `${m.id}: el refuerzo es la reserva, no una pieza de contenido`);
    assert.ok(['arasaac', 'propio'].includes(p.tipo), `${m.id}: el refuerzo «${p.id}» no se puede pintar`);
  }
  const amarillo = MUNDOS.find((m) => m.id === 'amarillo');
  assert.equal(amarillo.refuerzo, 'chispa', 'el refuerzo del monstruo amarillo es la chispa');
  assert.equal(pieza('chispa')?.tipo, 'propio', 'la chispa es un gesto propio, no ARASAAC');
});
