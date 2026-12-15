// El lienzo del juego ocupa la pantalla y sigue su tamaño: sin `width`/`height`
// fijos, Kaplay mide el canvas y lo redimensiona al cambiar la ventana o al
// entrar y salir de pantalla completa. Cada escena expone `redimensionar()`
// para recolocar lo que depende del tamaño (lo llama main.js).
export function crearJuego(kaplay) {
  return kaplay({
    canvas: document.getElementById('lienzo'),
    global: false,
    // Canvas transparente: el color y el arte del mundo viven detrás (CSS/SVG).
    // Sin esto Kaplay pinta su tablero de transparencia por defecto.
    background: [0, 0, 0, 0],
    touchToMouse: false,
  });
}
