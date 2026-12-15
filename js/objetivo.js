export const MINIMO_PX = 44;

export function calcularRadio({ vmin, minimo, maximo, minimoPx = MINIMO_PX, azar = Math.random }) {
  const base = vmin * (minimo + (maximo - minimo) * azar());
  return Math.max(minimoPx / 2, base);
}

// Deja un punto dentro de la pantalla con un margen mínimo. Se usa al colocar
// un objetivo y también al cambiar el tamaño de la pantalla, cuando el sitio
// donde estaba puede haberse quedado fuera.
export function limitarAlBorde(x, y, radio, ancho, alto) {
  return {
    x: Math.min(ancho - radio - 8, Math.max(radio + 8, x)),
    y: Math.min(alto - radio - 8, Math.max(radio + 8, y)),
  };
}
