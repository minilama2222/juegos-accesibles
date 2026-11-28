#!/usr/bin/env node
// Escribe el índice de los SVG propios para que la galería pueda compararlo con
// el manifiesto sin listar una carpeta desde el navegador.
//
//   node scripts/arte-indice.mjs
//
// Se ejecuta con `npm run arte:indice`. El resultado es determinista (ordenado
// por nombre) para que un test pueda comprobar que el índice y el directorio
// cuentan lo mismo.
import { readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = new URL('..', import.meta.url);
const ruta = (p) => fileURLToPath(new URL(p, raiz));

const ficheros = readdirSync(ruta('assets/propios'))
  .filter((f) => f.endsWith('.svg'))
  .sort((a, b) => a.localeCompare(b, 'en'));

const indice = {
  directorio: 'assets/propios',
  ficheros,
};

writeFileSync(ruta('assets/propios/indice.json'), `${JSON.stringify(indice, null, 2)}\n`);
console.log(`assets/propios/indice.json: ${ficheros.length} SVG`);
