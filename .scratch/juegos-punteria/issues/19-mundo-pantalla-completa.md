# 19: El mundo ocupa la pantalla nueva

**What to build:** Al entrar o salir de pantalla completa (o al cambiar el tamaño de la ventana)
el lienzo del juego y todo lo que vive en él —objetivos, portería, tablero de parejas, dibujo y
zona del arrastre— pasan al tamaño nuevo. Antes el lienzo se creaba con el tamaño del momento y
se quedaba en la esquina superior izquierda: en pantalla completa el mundo ocupaba un trozo y los
objetivos nuevos seguían colocándose dentro del tamaño viejo.

**Blocked by:** 18 — Puntero y estela al entrar y salir de pantalla completa

**Status:** hecho

**Hecho:** `js/escena-canvas.js` crea el juego sin `width`/`height` fijos, así que Kaplay mide el
canvas y lo redimensiona solo. Cada escena expone `redimensionar()` y `main.js` la llama 120 ms
después del último cambio de tamaño, para que Kaplay ya haya medido el lienzo nuevo. El tamaño
base de los objetivos se vuelve a sortear con el vmin nuevo **solo** al cambiar de pantalla (no
en cada fotograma, que los haría temblar). `limitarAlBorde` se muda de `escena.js` a
`js/objetivo.js` para compartirlo. Qué hace cada mecánica al cambiar de tamaño:

- hover, click estático y aparición: el objetivo se mete dentro si se ha quedado fuera y toma el
  tamaño del vmin nuevo; la ventana de aparición y el progreso no se tocan.
- movimiento lento: recalcula la trayectoria y la bola sigue en el mismo ángulo, sin saltos.
- tiro a portería: destruye y vuelve a montar portería, huecos y balón con la geometría nueva.
- parejas: recalcula el tablero y vuelve a dibujar las cartas con su estado (encontradas, boca
  abajo), sin tocar la partida.
- arrastre: reparte de nuevo dibujo y zona; si había un arrastre en curso, lo cancela en silencio.
- causa-efecto: no guarda nada que dependa del tamaño; el lienzo ya crece solo.

- [x] Un único sitio que crea el juego (`crearJuego`) sin tamaño fijo, en vez de repetir las
  opciones de Kaplay en las siete escenas.
- [x] `redimensionar()` en las escenas que colocan cosas, y la llamada con retardo desde
  `main.js` (solo con una partida abierta).
- [x] Test de navegador: el lienzo cubre la ventana al crecer; al encoger, el objetivo queda
  entero dentro y se puede clicar.
- [x] Test de navegador: las cartas de parejas caben tras crecer y tras encoger, y girar sigue
  funcionando.
- [x] Test de navegador: la portería se monta dentro de la pantalla nueva y un hueco sigue
  marcando gol.
- [x] Test de navegador: el dibujo y la zona del arrastre caben tras encoger y el arrastre acierta.
- [x] Test unitario de `limitarAlBorde` (mete dentro lo que se sale y no mueve lo que ya cabe).
- [x] `npm run check` y `npm test` en verde (208 unitarios + 57 de navegador).
- [x] Publicar y comprobar que Pages sirve el cambio.

**Criterio de aceptación:** con una partida abierta, entrar y salir de pantalla completa (o
cambiar el tamaño de la ventana) deja el mundo ocupando toda la pantalla, con los objetivos, las
cartas y la portería dentro y clicables, y el marcador donde estaba.
