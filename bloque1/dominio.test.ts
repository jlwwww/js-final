import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { Cliente, Pedido, Producto, formatearSegundos, usdASoles } from './dominio';
import { alumno } from '../compartido/tienda';

const cliente = new Cliente(alumno.nombre, alumno.correo, alumno.matricula);

test('Un pedido sin stock no modifica el inventario', () => {
  const cable = new Producto('Cable USB', 10, 1);
  const pedido = new Pedido(1, [cable, cable], cliente, 60);
  assert.equal(pedido.validarStock(), false);
  assert.throws(() => pedido.confirmar(), /stock insuficiente/);
  assert.equal(pedido.estado, 'pendiente');
  assert.equal(cable.stock, 1);
  assert.equal(new Pedido(2, [], cliente, 0).validarStock(), false);
});

test('La confirmación descuenta cada unidad una sola vez y permite entregar', () => {
  const mouse = new Producto('Mouse', 20.10, 3);
  const pedido = new Pedido(2, [mouse, mouse], cliente, 60);
  assert.equal(pedido.calcularTotal(), 40.20);
  assert.throws(() => pedido.entregar());
  pedido.confirmar();
  assert.throws(() => pedido.confirmar());
  assert.equal(mouse.stock, 1);
  pedido.entregar();
  assert.equal(pedido.estado, 'entregado');
});

test('Conversión a soles y tiempo de entrega', () => {
  assert.equal(usdASoles(74.9), 262.15);
  assert.equal(formatearSegundos(0), '0h 0m 0s');
  assert.equal(formatearSegundos(90061), '25h 1m 1s');
});
