import { alumno } from '../compartido/tienda';
import { Cliente, Producto, Pedido, formatearSegundos, usdASoles } from './dominio';

const cliente = new Cliente(alumno.nombre, alumno.correo, alumno.matricula);
const teclado = new Producto('Teclado mecánico', 65, 8);
const mouse = new Producto('Mouse inalámbrico', 25, 10);
const monitor = new Producto('Monitor IPS de 24 pulgadas', 180, 4);
const audifonos = new Producto('Audífonos Bluetooth', 49.90, 6);

const pedidos = [
  new Pedido(1, [teclado, mouse], cliente, 4530),
  new Pedido(2, [monitor], cliente, 8235),
  new Pedido(3, [audifonos, mouse], cliente, 3642),
  new Pedido(4, [teclado, monitor], cliente, 10800),
];

if (pedidos.length !== alumno.pedidos) throw new Error('Revisa la cantidad asignada de pedidos');
for (const pedido of pedidos) {
  pedido.confirmar();
  if (pedido.id !== 4) pedido.entregar();
}

const totales = pedidos.map(pedido => pedido.calcularTotal());
const entregados = pedidos.filter(pedido => pedido.estado === 'entregado');
// Se consideran ventas tanto los pedidos confirmados como los entregados.
const ventas = pedidos.reduce((suma, pedido) =>
  pedido.estado === 'pendiente' ? suma : suma + pedido.calcularTotal(), 0);

function monedas(usd: number): string {
  return `USD ${usd.toFixed(2)} | S/ ${usdASoles(usd).toFixed(2)}`;
}

console.log(`VOLTIO | ${alumno.rubro} | ${pedidos.length} pedidos`);
console.log(`Cliente: ${cliente.matricula} - ${cliente.nombre} (${cliente.correo})`);
pedidos.forEach((pedido, i) => {
  console.log(`\nPedido #${pedido.id} | ${pedido.estado}`);
  console.log(pedido.productos.map(p => p.nombre).join(', '));
  console.log(`Total: ${monedas(totales[i])}`);
  const estimado = pedido.estado === 'entregado' ? '' : ' estimado';
  console.log(`Tiempo de entrega${estimado}: ${formatearSegundos(pedido.segundosEntrega)}`);
});
console.log('\nEntregados:', entregados.map(p => '#' + p.id).join(', '));
console.log('Ventas totales:', monedas(ventas));
