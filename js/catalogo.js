// Galería de desarrollo del catálogo de arte
// (docs/adr/0004-catalogo-de-piezas.md, ticket 15).
//
// Lee `PIEZAS` del manifiesto: no hay una segunda lista de piezas ni de
// metadatos. Pinta cada pieza a los tamaños del juego y sobre el fondo claro,
// el oscuro y los cuatro fondos de mundo, para poder revisar el arte desde
// GitHub Pages sin abrir ficheros locales.
//
// La página es solo para el adulto: no se enlaza desde el menú del niño y lleva
// `noindex`. Los filtros viajan en la query string (`?tipo=propio&estado=boceto`)
// para poder compartir una vista concreta.
import { PIEZAS, cargarArte, imagen, dataUri } from './arte.js';
import { MUNDOS } from './contenido.js';
import { fondoCss } from './fondos.js';

const TIPOS = [
  ['propio', 'Propias'],
  ['arasaac', 'ARASAAC'],
  ['fondo', 'Fondos'],
];
const ESTADOS = [
  ['boceto', 'Boceto'],
  ['aprobado', 'Aprobado'],
];
const TAMANOS = [40, 100, 300];

const galeria = document.querySelector('#galeria');
const resumen = document.querySelector('#resumen');
const filtrosNav = document.querySelector('#filtros');

const FONDOS_MUESTRA = [
  { nombre: 'Claro', color: '#f3efe6', clase: 'claro' },
  { nombre: 'Oscuro', color: '#0d1117', clase: 'oscuro' },
  ...MUNDOS.map((mundo) => ({
    nombre: mundo.nombre,
    css: fondoCss(mundo),
    clase: 'mundo',
  })),
];

const fallos = new Map();
let listaFallos = null;
let sondasPendientes = 0;
let avisoIndice = null;

// --- utilidades de DOM -----------------------------------------------------

function el(etiqueta, props = {}, ...hijos) {
  const nodo = document.createElement(etiqueta);
  for (const [clave, valor] of Object.entries(props)) {
    if (valor === null || valor === undefined) continue;
    if (clave === 'clase') nodo.className = valor;
    else if (clave === 'texto') nodo.textContent = String(valor);
    else if (clave === 'estilo') Object.assign(nodo.style, valor);
    else nodo.setAttribute(clave, valor);
  }
  for (const hijo of hijos.flat(Infinity)) {
    if (hijo === null || hijo === undefined) continue;
    nodo.append(hijo instanceof Node ? hijo : document.createTextNode(String(hijo)));
  }
  return nodo;
}

// --- filtros ---------------------------------------------------------------

function leerFiltros() {
  const params = new URLSearchParams(location.search);
  const tipo = params.get('tipo');
  const estado = params.get('estado');
  return {
    tipo: TIPOS.some(([id]) => id === tipo) ? tipo : null,
    estado: ESTADOS.some(([id]) => id === estado) ? estado : null,
  };
}

function urlCon({ tipo, estado }) {
  const params = new URLSearchParams();
  if (tipo) params.set('tipo', tipo);
  if (estado) params.set('estado', estado);
  const query = params.toString();
  return query ? `${location.pathname}?${query}` : location.pathname;
}

function enlaceFiltro(texto, destino, activo, titulo) {
  const enlace = el('a', { href: urlCon(destino), texto, title: titulo });
  if (activo) enlace.setAttribute('aria-current', 'page');
  return enlace;
}

function pintarFiltros(filtros) {
  const grupos = [];

  const deTipo = [el('span', { clase: 'filtros__titulo', texto: 'Tipo' })];
  deTipo.push(enlaceFiltro('Todos', { ...filtros, tipo: null }, !filtros.tipo, 'Todas las piezas'));
  for (const [tipo, nombre] of TIPOS) {
    deTipo.push(
      enlaceFiltro(
        nombre,
        { ...filtros, tipo: filtros.tipo === tipo ? null : tipo },
        filtros.tipo === tipo,
        `Filtrar por tipo ${nombre}`,
      ),
    );
  }
  grupos.push(el('span', { clase: 'filtros__grupo' }, deTipo));

  const deEstado = [el('span', { clase: 'filtros__titulo', texto: 'Estado' })];
  deEstado.push(enlaceFiltro('Todos', { ...filtros, estado: null }, !filtros.estado, 'Todos los estados'));
  for (const [estado, nombre] of ESTADOS) {
    deEstado.push(
      enlaceFiltro(
        nombre,
        { ...filtros, estado: filtros.estado === estado ? null : estado },
        filtros.estado === estado,
        `Filtrar por estado ${nombre}`,
      ),
    );
  }
  grupos.push(el('span', { clase: 'filtros__grupo' }, deEstado));

  if (filtros.tipo || filtros.estado) {
    grupos.push(
      el(
        'span',
        { clase: 'filtros__grupo' },
        el('a', {
          clase: 'filtros__quitar',
          href: urlCon({}),
          texto: 'Quitar filtros',
        }),
      ),
    );
  }

  filtrosNav.replaceChildren(...grupos);
}

// --- avisos ----------------------------------------------------------------

function anotarFallo(pieza) {
  if (!fallos.has(pieza.fuente)) fallos.set(pieza.fuente, new Set());
  fallos.get(pieza.fuente).add(pieza.id);
  pintarFallos();
}

function pintarFallos() {
  if (!listaFallos) return;
  listaFallos.replaceChildren();
  for (const [fuente, ids] of fallos) {
    listaFallos.append(
      el(
        'li',
        { clase: 'aviso--error' },
        'No carga ',
        el('code', { texto: fuente }),
        ` (piezas: ${[...ids].sort().join(', ')}).`,
      ),
    );
  }
  if (fallos.size === 0) {
    const texto = sondasPendientes > 0 ? 'Comprobando imágenes…' : 'Todas las fuentes de imagen cargan.';
    listaFallos.append(el('li', { texto }));
  }
}

// El navegador no puede listar una carpeta: `scripts/arte-indice.mjs` escribe
// `assets/propios/indice.json` y aquí se compara con las fichas propias. Un SVG
// huérfano o una ficha sin fichero se ven en la galería antes de publicar.
async function comprobarIndice() {
  const items = el('ul');
  try {
    const respuesta = await fetch('assets/propios/indice.json', { cache: 'no-store' });
    if (!respuesta.ok) throw new Error(`responde ${respuesta.status}`);
    const indice = await respuesta.json();
    if (!Array.isArray(indice.ficheros)) throw new Error('no tiene una lista «ficheros»');
    const ficheros = indice.ficheros.filter((f) => typeof f === 'string' && f.endsWith('.svg'));
    const idsIndice = ficheros.map((f) => f.slice(0, -4));
    const idsManifiesto = Object.values(PIEZAS)
      .filter((p) => p.tipo === 'propio')
      .map((p) => p.id);
    const huerfanos = idsIndice.filter((id) => !idsManifiesto.includes(id)).sort();
    const sinFichero = idsManifiesto.filter((id) => !idsIndice.includes(id)).sort();
    const repetidos = idsIndice.filter((id, i) => idsIndice.indexOf(id) !== i);
    if (repetidos.length > 0) {
      items.append(
        el('li', { clase: 'aviso--error', texto: `El índice repite: ${[...new Set(repetidos)].sort().join(', ')}.` }),
      );
    }
    if (huerfanos.length === 0 && sinFichero.length === 0 && repetidos.length === 0) {
      items.append(
        el('li', {
          texto: `El índice coincide con las ${idsManifiesto.length} piezas propias: ningún SVG huérfano ni ficha sin fichero.`,
        }),
      );
    } else {
      if (huerfanos.length > 0) {
        items.append(
          el(
            'li',
            { clase: 'aviso--error' },
            'SVG sin ficha: ',
            el('code', { texto: huerfanos.join(', ') }),
            '. Añade su pieza a ',
            el('code', { texto: 'js/arte.js' }),
            '.',
          ),
        );
      }
      if (sinFichero.length > 0) {
        items.append(
          el(
            'li',
            { clase: 'aviso--error' },
            'Ficha sin SVG: ',
            el('code', { texto: sinFichero.join(', ') }),
            '. Añade ',
            el('code', { texto: 'assets/propios/<id>.svg' }),
            ' o retira la ficha.',
          ),
        );
      }
    }
  } catch (error) {
    items.append(
      el(
        'li',
        { clase: 'aviso--error' },
        'No se pudo leer ',
        el('code', { texto: 'assets/propios/indice.json' }),
        `: ${error.message}. La galería no puede avisar de huérfanos ni de fichas sin fichero; regenera el índice con `,
        el('code', { texto: 'npm run arte:indice' }),
        '.',
      ),
    );
  }
  avisoIndice = el(
    'li',
    {},
    'Índice de ',
    el('code', { texto: 'assets/propios/' }),
    ':',
    items,
  );
}

function avisosGlobales() {
  const lista = el('ul');

  // Misma fuente en varias fichas: se muestra siempre. Los cuatro fondos
  // comparten generador a propósito, así que se marcan como esperado.
  const porFuente = new Map();
  for (const pieza of Object.values(PIEZAS)) {
    if (!porFuente.has(pieza.fuente)) porFuente.set(pieza.fuente, []);
    porFuente.get(pieza.fuente).push(pieza);
  }
  const fuentesCompartidas = [...porFuente.entries()].filter(([, piezas]) => piezas.length > 1);
  if (fuentesCompartidas.length > 0) {
    lista.append(el('li', { texto: 'Fichas que comparten fuente:' }));
    for (const [fuente, piezas] of fuentesCompartidas) {
      const ids = piezas
        .map((p) => p.id)
        .sort()
        .join(', ');
      const soloFondos = piezas.every((p) => p.tipo === 'fondo');
      lista.append(
        el(
          'li',
          {},
          el('code', { texto: fuente }),
          ` → ${ids}.` +
            (soloFondos ? ' Es el generador paramétrico de los fondos: compartirlo es lo esperado.' : ''),
        ),
      );
    }
  } else {
    lista.append(el('li', { texto: 'Ninguna fuente está repetida entre fichas.' }));
  }

  // El índice se genera con `npm run arte:indice`; aquí solo se compara.
  lista.append(avisoIndice ?? el('li', { texto: 'Comprobando el índice de assets/propios…' }));

  const listaFallosImagenes = el('ul');
  listaFallos = listaFallosImagenes;
  const seccionImagenes = el('div', {}, el('h3', { texto: 'Imágenes' }), listaFallosImagenes);

  return el(
    'section',
    { clase: 'avisos', 'aria-labelledby': 'titulo-avisos' },
    el('h2', { id: 'titulo-avisos', texto: 'Avisos' }),
    lista,
    seccionImagenes,
  );
}

// Comprueba de una vez todas las fuentes de imagen, aunque estén fuera de la
// ventana: así un 404 aparece en los avisos sin tener que recorrer la página.
function comprobarImagenes() {
  const vistas = new Set();
  for (const pieza of Object.values(PIEZAS)) {
    if (pieza.tipo === 'fondo' || vistas.has(pieza.fuente)) continue;
    vistas.add(pieza.fuente);
    sondasPendientes += 1;
    const sonda = new Image();
    const terminar = () => {
      sondasPendientes -= 1;
      if (sondasPendientes === 0) pintarFallos();
    };
    sonda.addEventListener('load', terminar, { once: true });
    sonda.addEventListener(
      'error',
      () => {
        for (const afectada of Object.values(PIEZAS)) {
          if (afectada.tipo !== 'fondo' && afectada.fuente === pieza.fuente) anotarFallo(afectada);
        }
        terminar();
      },
      { once: true },
    );
    sonda.src = pieza.fuente;
  }
}

// --- fichas y muestras -----------------------------------------------------

function ficha(pieza) {
  const datos = el('dl', { clase: 'ficha__datos' });
  const campo = (nombre, valor) => {
    datos.append(el('dt', { texto: nombre }), el('dd', {}, valor));
  };

  campo('id', el('code', { texto: pieza.id }));
  campo('nombre', pieza.nombre);
  campo('tipo', pieza.tipo);
  campo(
    'fuente',
    el('a', { href: pieza.fuente, target: '_blank', rel: 'noopener' }, el('code', { texto: pieza.fuente })),
  );
  campo('licencia', pieza.licencia);
  campo('usos', pieza.usos.length > 0 ? pieza.usos.join('; ') : '—');
  campo('tamaños', pieza.tamanos.map((t) => `${t} px`).join(' · '));
  campo('estado', pieza.estado);
  campo('nota', pieza.nota ?? '—');
  if (pieza.varianteDe) {
    campo(
      'variante de',
      el('a', { href: `#pieza-${pieza.varianteDe}` }, el('code', { texto: pieza.varianteDe })),
    );
  }

  return el(
    'header',
    { clase: 'ficha' },
    el('h3', { clase: 'ficha__titulo' }, el('code', { clase: 'ficha__id', texto: pieza.id }), pieza.nombre),
    datos,
  );
}

function muestra(pieza, lado, fondo, src) {
  const caja = el('div', { clase: `muestra muestra--${fondo.clase}` });
  caja.style.width = `${lado + 14}px`;
  caja.title = `${fondo.nombre} · ${lado} px`;
  if (fondo.color) caja.style.backgroundColor = fondo.color;
  else caja.style.backgroundImage = fondo.css;

  const img = el('img', {
    src,
    alt: `${pieza.nombre} a ${lado} px sobre ${fondo.nombre}`,
    width: lado,
    height: lado,
    loading: 'lazy',
    decoding: 'async',
  });
  img.style.width = `${lado}px`;
  img.style.height = `${lado}px`;
  img.addEventListener('error', () => {
    caja.classList.add('muestra--falla');
    anotarFallo(pieza);
  });

  caja.append(img, el('span', { clase: 'muestra__pie', texto: fondo.nombre }));
  return caja;
}

function fila(titulo, tiles) {
  return el(
    'div',
    { clase: 'fila' },
    el('p', { clase: 'fila__titulo', texto: titulo }),
    el('div', { clase: 'fila__tiles' }, tiles),
  );
}

function panorama(pieza, src) {
  const img = el('img', {
    src,
    alt: `${pieza.nombre} a 1600 por 900, escalado al ancho disponible`,
    width: 1600,
    height: 900,
    decoding: 'async',
  });
  img.addEventListener('error', () => anotarFallo(pieza));
  return el(
    'figure',
    { clase: 'panorama' },
    el('div', { clase: 'panorama__lienzo' }, img),
    el('figcaption', { texto: '1600×900, escalado al ancho disponible.' }),
  );
}

function muestrasDeFondo(pieza) {
  const mundo = MUNDOS.find((m) => m.fondoArte === pieza.id) ?? MUNDOS[0];
  let uri;
  try {
    uri = dataUri(pieza.generar(mundo));
  } catch (error) {
    return el('p', {
      clase: 'aviso--error',
      texto: `No se pudo generar el fondo con "${pieza.fuente}": ${error.message}`,
    });
  }
  return [
    fila(
      'Miniatura 300 px sobre cada fondo',
      FONDOS_MUESTRA.map((fondo) => muestra(pieza, 300, fondo, uri)),
    ),
    panorama(pieza, uri),
  ];
}

function muestrasDePieza(pieza) {
  const src = imagen(pieza.id);
  if (!src) {
    return el('p', {
      clase: 'aviso--error',
      texto: `No hay imagen disponible para ${pieza.id} (${pieza.fuente}).`,
    });
  }
  return TAMANOS.map((lado) =>
    fila(
      `${lado} px sobre cada fondo`,
      FONDOS_MUESTRA.map((fondo) => muestra(pieza, lado, fondo, src)),
    ),
  );
}

function articulo(pieza) {
  const muestras = pieza.tipo === 'fondo' ? muestrasDeFondo(pieza) : muestrasDePieza(pieza);
  return el(
    'article',
    { id: `pieza-${pieza.id}`, clase: 'pieza' },
    ficha(pieza),
    el('div', { clase: 'muestras' }, muestras),
  );
}

// --- página ----------------------------------------------------------------

function pintar() {
  const filtros = leerFiltros();
  pintarFiltros(filtros);

  const todas = Object.values(PIEZAS);
  const visibles = todas.filter(
    (pieza) =>
      (!filtros.tipo || pieza.tipo === filtros.tipo) && (!filtros.estado || pieza.estado === filtros.estado),
  );
  const cuenta = { propio: 0, arasaac: 0, fondo: 0 };
  for (const pieza of visibles) cuenta[pieza.tipo] += 1;
  const pendientes = todas.filter((pieza) => pieza.estado === 'boceto').length;
  const avisoPendientes =
    pendientes === 0 ? 'No quedan piezas en boceto.' : `Quedan ${pendientes} piezas en boceto.`;
  resumen.textContent =
    `Mostrando ${visibles.length} de ${todas.length} piezas ` +
    `(${cuenta.propio} propias, ${cuenta.arasaac} ARASAAC y ${cuenta.fondo} fondos). ` +
    avisoPendientes;

  const avisos = avisosGlobales();
  pintarFallos();

  const contenido = [avisos];
  for (const [tipo, nombre] of TIPOS) {
    const delTipo = visibles
      .filter((pieza) => pieza.tipo === tipo)
      .sort((a, b) => a.id.localeCompare(b.id, 'es'));
    if (delTipo.length === 0) continue;
    contenido.push(
      el(
        'section',
        { id: `grupo-${tipo}`, clase: 'grupo', 'aria-labelledby': `titulo-grupo-${tipo}` },
        el(
          'header',
          { clase: 'grupo__cabecera' },
          el('h2', { id: `titulo-grupo-${tipo}`, texto: nombre }),
          el('span', {
            clase: 'grupo__cuenta',
            texto: `${delTipo.length} piezas`,
          }),
        ),
        delTipo.map(articulo),
      ),
    );
  }

  if (visibles.length === 0) {
    contenido.push(
      el(
        'p',
        { clase: 'vacio' },
        'Ninguna pieza cumple el filtro. ',
        el('a', { href: urlCon({}), texto: 'Quitar filtros' }),
        '.',
      ),
    );
  }

  galeria.replaceChildren(...contenido);
  comprobarImagenes();
}

function mostrarError(titulo, error) {
  const detalle = error instanceof Error ? error.message : String(error);
  galeria.replaceChildren(
    el(
      'div',
      { clase: 'error', role: 'alert' },
      el('h2', { texto: titulo }),
      el('p', { texto: detalle }),
      el('p', {
        clase: 'error__pista',
        texto:
          'La galería se detiene para no enseñar el catálogo a medias. Revisa la consola y los ficheros de assets/propios/.',
      }),
    ),
  );
  resumen.textContent = 'No se pudo cargar el catálogo.';
  filtrosNav.hidden = true;
  console.error(titulo, error);
}

async function iniciar() {
  try {
    await cargarArte();
    await comprobarIndice();
  } catch (error) {
    mostrarError('No se pudo cargar el arte del catálogo', error);
    return;
  }
  try {
    pintar();
  } catch (error) {
    mostrarError('No se pudo pintar la galería', error);
  }
}

iniciar();
