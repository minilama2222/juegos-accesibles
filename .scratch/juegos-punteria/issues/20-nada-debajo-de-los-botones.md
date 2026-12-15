# 20: Nada que clicar debajo de los botones

**What to build:** Los mandos de la partida —sonido, música y pantalla completa arriba a la
izquierda, salir abajo a la derecha— se comen los clics que caen encima. Un objetivo, una carta,
un hueco de la portería o la zona del arrastre que aparecía debajo de un botón activaba el botón
en vez de acertar: el niño cambiaba el sonido o salía sin querer.

**Blocked by:** 19 — El mundo ocupa la pantalla nueva (la recolocación al cambiar de tamaño
también tiene que respetar las franjas)

**Status:** hecho

**Hecho:** `js/mandos.js` mide las franjas de los mandos **del DOM**, no copiando tamaños del CSS:
si cambia un botón, la franja cambia sola. `posicionesCandidatas` y `elegirPosicionLejos`
(click estático y aparición), `crearTrayectoria` (movimiento lento), `elegirReparto` (arrastre) y
`limitarAlBorde` (recolocación al cambiar de pantalla) aceptan `superior`/`inferior` y las escenas
se las pasan en cada colocación. Parejas cambia sus márgenes porcentuales por los medidos, que en
ventanas pequeñas eran más pequeños que los botones. Portería ya dejaba la franja libre con su
margen superior del 16 %.

Al reservar las franjas hay menos sitio: el hover mide ahora la separación entre objetivos con el
radio **mayor** de los dos, así el objetivo nuevo sigue alejándose de verdad aunque el anterior
fuera más grande (antes podía quedarse a menos de lo que pide el test).

- [x] Medir las franjas de los mandos desde el DOM (`medirBandas`), con el aire de 8 px incluido.
- [x] Que la rejilla de posiciones, la trayectoria, el reparto del arrastre y el recorte al borde
  respeten esas franjas; valores por defecto a 0 para no cambiar nada donde no se pasan.
- [x] Pasar las franjas en hover, click estático, aparición, movimiento lento, arrastre y parejas.
- [x] En hover, medir la separación entre objetivos con el radio mayor: con menos sitio, el nuevo
  tiene que seguir alejándose del anterior.
- [x] Tests unitarios: ninguna posición candidata, punto del recorrido, dibujo/zona del arrastre ni
  recorte al borde pisa las franjas.
- [x] Test de navegador en 480×360 (el caso peor, con los botones ocupando mucha pantalla): en las
  siete mecánicas, nada clicable cae debajo de un botón.
- [x] Test de navegador: cinco objetivos seguidos de click estático se clican y aciertan.
- [x] `npm run check` y `npm test` en verde (213 unitarios + 59 de navegador).
- [x] Publicar y comprobar que Pages sirve el cambio.

**Criterio de aceptación:** en cualquier tamaño de pantalla, todo lo que hay que clicar está fuera
de la zona de los botones; ningún clic del juego activa sonido, música, pantalla completa ni salir.
