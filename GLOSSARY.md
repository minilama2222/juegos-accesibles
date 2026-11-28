# Glosario del arte

Vocabulario para hablar del arte del juego sin ambigüedad. Describe **qué es cada cosa**, no
cómo se implementa; las decisiones técnicas viven en los ADR.

- **pieza**: imagen con identidad propia que se pinta en pantalla y se puede nombrar.
- **catálogo**: manifiesto único que declara cada pieza, su fuente, su licencia y sus usos.
- **fuente**: de dónde sale la pieza (SVG propio, PNG de ARASAAC o generador de fondo).
- **variante**: pieza que comparte significado y forma base con otra, pero tiene su propio id y su
  propio fichero.
- **reserva**: pieza que solo se pinta cuando falta la pieza real. No es arte de contenido.
- **fondo**: pieza paisajística, generada a partir de la paleta del mundo.
- **efecto procedural**: animación dibujada en canvas (confeti, estela, chispas del estallido). No
  es una pieza del catálogo.

Una **pieza** se distingue de una **variante** en que la variante tiene su propio id y su propio
fichero aunque comparta significado con otra. Una **reserva** no aporta contenido: cubre un hueco.
Un **efecto procedural** no tiene identidad de imagen ni se nombra: se dibuja, no se cataloga.
