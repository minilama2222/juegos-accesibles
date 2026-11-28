# 0004 · Catálogo de piezas

- Estado: aceptado
- Fecha: 2026-11-28
- Complementa: [`0003-arte-arasaac-primero.md`](0003-arte-arasaac-primero.md).

## Contexto

El [ADR 0003](0003-arte-arasaac-primero.md) decidió **qué arte se usa**: ARASAAC para lo que se
nombra y dibujo propio para lo que no es un objeto. No decidió **dónde vive cada pieza ni cómo se
identifica**. Sin esa segunda decisión, el mismo dibujo acaba con dos nombres, una pieza se pinta
desde dos sitios y nadie sabe qué fichero es la verdad.

El vocabulario está en [`GLOSSARY.md`](../../GLOSSARY.md).

## Decisión

1. **Una pieza, un id y un significado.** Dos ids para el mismo dibujo son un error.
2. **Las piezas propias pasan a un SVG por fichero** en `assets/propios/<id>.svg`.
3. **ARASAAC sigue siendo arte externo**: se puede reseleccionar, nunca redibujar ni modificar.
4. **Los cuatro fondos siguen siendo generadores paramétricos**, pero se declaran en el mismo
   catálogo.
5. **Los efectos procedurales quedan fuera.** No son piezas: no se catalogan.
6. **El manifiesto es la única fuente de verdad**; la galería y los tests leen de él.
7. **La galería es de desarrollo** y no está enlazada desde el menú del niño.

## Relación con el ADR 0003

Este ADR **complementa** al 0003 y **no lo sustituye**. El reparto es:

| ADR | Decide |
|---|---|
| 0003 | **Qué arte se usa**: ARASAAC manda en lo que se nombra; el dibujo propio, en lo demás. |
| 0004 | **Dónde vive y cómo se identifica**: un id por pieza, un fichero por pieza y un manifiesto que lo declara todo. |

Si una pieza cambia de fuente, se discute en el 0003; si cambia de id, de fichero o de uso, se
discute aquí.

## Consecuencias

- Un fichero propio sin entrada en el catálogo (o al revés) es un error detectable, no una
  convención oral.
- Renombrar una pieza obliga a tocar el manifiesto y sus usos, nunca a duplicar el dibujo.
- La galería puede existir para revisar el arte sin convertirse en una pantalla del juego.
- Los efectos procedurales siguen viviendo en su canvas; el catálogo no los absorbe.
