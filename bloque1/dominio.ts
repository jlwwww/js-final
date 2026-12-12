export class Cliente {
  constructor(public nombre: string, public correo: string, public matricula: string) {}
}

export class Producto {
  constructor(public nombre: string, public precio: number, public stock: number) {
    if (!Number.isFinite(precio) || precio < 0 || !Number.isInteger(stock) || stock < 0) {
      throw new Error('Precio o stock inválido');
    }
  }
}

type Estado = 'pendiente' | 'confirmado' | 'entregado';

export class Pedido {
  private situacion: Estado = 'pendiente';
  readonly productos: readonly Producto[];

  constructor(
    public readonly id: number,
    productos: Producto[],
    public readonly cliente: Cliente,
    public readonly segundosEntrega: number,
  ) {
    this.productos = [...productos];
  }

  get estado(): Estado {
    return this.situacion;
  }

  calcularTotal(): number {
    const centavos = this.productos.reduce((suma, p) => suma + Math.round(p.precio * 100), 0);
    return centavos / 100;
  }

  validarStock(): boolean {
    // Si un producto se repite, se necesita una unidad por aparición.
    const cantidades = new Map<Producto, number>();
    for (const producto of this.productos) {
      const cantidad = (cantidades.get(producto) ?? 0) + 1;
      if (cantidad > producto.stock) return false;
      cantidades.set(producto, cantidad);
    }
    return this.productos.length > 0;
  }

  confirmar(): void {
    if (this.estado !== 'pendiente') throw new Error('Pedido ya procesado');
    if (!this.validarStock()) throw new Error('Pedido vacío o stock insuficiente');
    for (const producto of this.productos) producto.stock--;
    this.situacion = 'confirmado';
  }

  entregar(): void {
    if (this.estado !== 'confirmado') throw new Error('Primero confirma el pedido');
    this.situacion = 'entregado';
  }
}

export function formatearSegundos(segundos: number): string {
  if (!Number.isInteger(segundos) || segundos < 0) throw new Error('Tiempo inválido');
  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  return `${h}h ${m}m ${segundos % 60}s`;
}

export function usdASoles(usd: number): number {
  return Math.round(Math.round(usd * 100) * 3.5) / 100;
}
