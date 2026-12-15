# 18: Puntero y estela al entrar y salir de pantalla completa

**What to build:** Que el puntero (la cara del jugador) y su estela sigan exactamente al ratón
cuando cambia el tamaño de la pantalla: al entrar y salir de pantalla completa y al cambiar el
tamaño de la ventana. Antes, la estela se quedaba dibujada con el tamaño anterior y se estiraba,
así que el rastro luminoso aparecía lejos de la mano.

**Blocked by:** — (es una corrección; no cambia reglas ni arte)

**Status:** hecho

**Hecho:** `seguirPuntero` ajusta el lienzo de la estela al viewport en cada fotograma (como ya
hacía el lienzo de los estallidos), así que al cambiar de tamaño el trazo no se estira. El
puntero se centra con `translate(-50%, -50%)` en vez de un margen en `vmin`: el centro cae en el
ratón también cuando manda el tamaño mínimo de 46 px, que era el caso de las ventanas pequeñas.
Test de navegador nuevo: `el puntero y su estela siguen al ratón al cambiar de tamaño la ventana`.

**Fuera de alcance (siguiente ticket):** el lienzo del juego (Kaplay) se crea con el tamaño del
viewport del momento y no se redimensiona. Al entrar en pantalla completa a mitad de partida el
mundo sigue ocupando la esquina superior izquierda y los objetivos nuevos se colocan dentro del
tamaño viejo. Arreglarlo pide recolocar cada mecánica, no solo el puntero. → Ticket 19.

- [x] Que el lienzo de la estela siga el tamaño del viewport (y el `devicePixelRatio`) en cada
  fotograma, no solo al empezar la partida.
- [x] Centrar el puntero por su propio tamaño (`translate(-50%, -50%)`) y quitar el margen en
  `vmin`, que descuadraba el centro cuando la ventana era pequeña.
- [x] Test de navegador: a 900×600, 1440×900 y 700×500 el centro del puntero cae en el ratón
  (±1 px), el lienzo de la estela mide lo que la pantalla y hay estela pintada bajo la mano.
- [x] `npm run check` y `npm test` en verde.
- [x] Publicar y comprobar que Pages sirve el cambio.

**Criterio de aceptación:** con el juego abierto, entrar y salir de pantalla completa (o cambiar
el tamaño de la ventana) deja el puntero y su estela pegados al ratón, sin estirarse ni
descolocarse.
