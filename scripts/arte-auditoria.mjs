#!/usr/bin/env node
// Regenera la tabla de auditoría desde el manifiesto de arte.
//
//   node scripts/arte-auditoria.mjs
//
// `js/arte.js` es la fuente de verdad de estado, problema, prioridad y nota de
// las piezas propias. Este script solo vuelca esos datos a
// `docs/arte/auditoria.md`; `npm run arte:auditoria` lo ejecuta y el test
// comprueba que el documento sigue coincidiendo con el manifiesto.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PIEZAS } from '../js/arte.js';

export function auditoriaMarkdown(piezas) {
  const celda = (texto) => String(texto ?? '').replace(/\|/g, '\\|').trim();
  const filas = Object.values(piezas)
    .filter((p) => p.tipo === 'propio')
    .map(
      (p) =>
        `| \`${p.id}\` | ${celda(p.estado)} | ${celda(p.problema)} | ${celda(p.prioridad)} | ${celda(p.nota)} |`,
    );
  return [
    '| id | estado | problema observado | prioridad | nota |',
    '|---|---|---|---|---|',
    ...filas,
    '',
  ].join('\n');
}

const raiz = new URL('..', import.meta.url);
const ruta = (p) => fileURLToPath(new URL(p, raiz));

if (process.argv[1] && fileURLToPath(import.meta.url) === ruta(process.argv[1])) {
  const markdown = auditoriaMarkdown(PIEZAS);
  writeFileSync(ruta('docs/arte/auditoria.md'), markdown);
  const cuantas = Object.values(PIEZAS).filter((p) => p.tipo === 'propio').length;
  console.log(`docs/arte/auditoria.md: ${cuantas} piezas propias`);
}
