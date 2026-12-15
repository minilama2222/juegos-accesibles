import test from 'node:test';
import assert from 'node:assert/strict';
import { calcularRadio, limitarAlBorde } from '../js/objetivo.js';

test('el radio varía entre el mínimo y el máximo pedidos', () => {
  const chico = calcularRadio({ vmin: 9, minimo: 12, maximo: 22, azar: () => 0 });
  const grande = calcularRadio({ vmin: 9, minimo: 12, maximo: 22, azar: () => 1 });
  assert.equal(chico, 108);
  assert.equal(grande, 198);
});

test('con azar intermedio cae en el punto medio del rango', () => {
  const medio = calcularRadio({ vmin: 9, minimo: 12, maximo: 22, azar: () => 0.5 });
  assert.equal(medio, 153);
});

test('nunca baja del mínimo de 44 px de diámetro', () => {
  const radio = calcularRadio({ vmin: 2, minimo: 5, maximo: 8, azar: () => 0 });
  assert.equal(radio, 22);
});

test('dos tiradas seguidas dan tamaños distintos', () => {
  const a = calcularRadio({ vmin: 9, minimo: 12, maximo: 22, azar: () => 0.1 });
  const b = calcularRadio({ vmin: 9, minimo: 12, maximo: 22, azar: () => 0.9 });
  assert.notEqual(a, b);
});

test('limitarAlBorde deja el objetivo entero dentro de la pantalla', () => {
  // Al encoger la ventana, un objetivo que estaba lejos se mete dentro.
  assert.deepEqual(limitarAlBorde(900, 600, 80, 700, 500), { x: 612, y: 412 });
  assert.deepEqual(limitarAlBorde(-40, -30, 80, 700, 500), { x: 88, y: 88 });
});

test('limitarAlBorde no mueve un objetivo que ya cabe', () => {
  assert.deepEqual(limitarAlBorde(350, 250, 80, 700, 500), { x: 350, y: 250 });
});

test('limitarAlBorde respeta las franjas de los mandos', () => {
  // Arriba 80 px de mandos y abajo 90 px de salir: el objetivo se mete entre
  // las dos franjas aunque viniera de fuera.
  const bandas = { superior: 80, inferior: 90 };
  assert.deepEqual(limitarAlBorde(350, 20, 50, 900, 600, bandas), { x: 350, y: 138 });
  assert.deepEqual(limitarAlBorde(350, 590, 50, 900, 600, bandas), { x: 350, y: 452 });
  assert.deepEqual(limitarAlBorde(350, 300, 50, 900, 600, bandas), { x: 350, y: 300 });
});
