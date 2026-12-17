import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { Prenda } from '../prendas/entities/prenda.entity.js';
import { Pedido, PedidoItem } from './pedido.entity.js';

@Injectable()
export class PedidosService {
  constructor(
    @InjectRepository(Pedido) private readonly pedidos: Repository<Pedido>,
    private readonly ds: DataSource,
  ) {}

  /** Compra: descuenta el stock y crea el pedido, todo en una transacción. Un id repetido = varias unidades. */
  async crear(email: string, ids: number[]) {
    const unicos = [...new Set(ids)];
    const cantidad = (id: number) => ids.filter((x) => x === id).length;
    const id = await this.ds.transaction(async (m) => {
      const prendas = await m.find(Prenda, { where: { id: In(unicos) }, lock: { mode: 'pessimistic_write' } });
      if (prendas.length !== unicos.length || prendas.some((p) => !p.activo)) {
        throw new BadRequestException('Alguna prenda ya no está disponible.');
      }
      const sinStock = prendas.find((p) => p.stock < cantidad(p.id));
      if (sinStock) {
        throw new ConflictException(`No hay stock suficiente de "${sinStock.nombre}". Actualiza tu carrito.`);
      }
      for (const p of prendas) {
        p.stock -= cantidad(p.id);
        p.vendida = p.stock <= 0;
      }
      await m.save(prendas);
      const unidades = prendas.flatMap((p) => Array.from({ length: cantidad(p.id) }, () => p));
      const pedido = m.create(Pedido, {
        usuario: email,
        total: unidades.reduce((suma, p) => suma + p.precio, 0),
        items: unidades.map((p) => m.create(PedidoItem, { prendaId: p.id, nombre: p.nombre, categoria: p.categoria, precio: p.precio })),
      });
      return (await m.save(pedido)).id;
    });
    return this.pedidos.findOne({ where: { id }, relations: { items: true } });
  }

  mios(email: string) {
    return this.pedidos.find({ where: { usuario: email }, relations: { items: true }, order: { id: 'DESC' } });
  }

  todos() {
    return this.pedidos.find({ relations: { items: true }, order: { id: 'DESC' } });
  }
}
