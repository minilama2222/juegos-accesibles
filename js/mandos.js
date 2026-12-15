// Los mandos de la partida (sonido, música y pantalla completa arriba a la
// izquierda; salir abajo a la derecha) se comen los clics que caen encima. Las
// escenas reservan esas dos franjas para que un objetivo no quede debajo de un
// botón: el niño tiene que acertar, no cambiar el sonido.
//
// Se miden del DOM y no de números copiados del CSS: si cambia el tamaño de un
// botón, la franja cambia sola. Se miden cada vez que hace falta porque al
// cambiar la pantalla (vmin) también cambian los botones.
export function medirBandas(doc = globalThis.document, alto = globalThis.innerHeight || 0) {
  const aire = 8;
  const mandos = doc?.querySelector?.('.herramientas--juego');
  const salir = doc?.querySelector?.('#otro-juego');
  const abajoDeMandos = mandos?.getBoundingClientRect?.().bottom ?? 0;
  const arribaDeSalir = salir?.getBoundingClientRect?.().top ?? alto;
  return {
    superior: Math.round(Math.max(0, abajoDeMandos) + aire),
    inferior: Math.round(Math.max(0, alto - arribaDeSalir) + aire),
  };
}
