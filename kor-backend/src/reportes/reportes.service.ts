import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import PDFDocument from 'pdfkit';
import { Prenda } from '../prendas/entities/prenda.entity.js';
import { CATEGORIAS } from '../prendas/categorias.js';
import { Pedido } from '../pedidos/pedido.entity.js';

@Injectable()
export class ReportesService {
  constructor(
    @InjectRepository(Prenda) private readonly prendas: Repository<Prenda>,
    @InjectRepository(Pedido) private readonly pedidos: Repository<Pedido>,
  ) {}

  async estadisticas() {
    const activas = await this.prendas.find({ where: { activo: true } });
    const pedidos = await this.pedidos.find({ relations: { items: true }, order: { id: 'DESC' } });
    const items = pedidos.flatMap((p) => p.items);
    const disponibles = activas.filter((p) => !p.vendida);

    const porCategoria = CATEGORIAS.map((categoria) => {
      const vendidos = items.filter((i) => i.categoria === categoria);
      return {
        categoria,
        disponibles: disponibles.filter((p) => p.categoria === categoria).length,
        vendidas: vendidos.length,
        ingresos: vendidos.reduce((suma, i) => suma + i.precio, 0),
      };
    });

    return {
      resumen: {
        disponibles: disponibles.length,
        valorInventario: disponibles.reduce((suma, p) => suma + p.precio, 0),
        pedidos: pedidos.length,
        prendasVendidas: items.length,
        ingresos: pedidos.reduce((suma, p) => suma + p.total, 0),
      },
      porCategoria,
    };
  }

  async generarPdf(): Promise<Buffer> {
    const { resumen, porCategoria } = await this.estadisticas();
    const recientes = await this.pedidos.find({ order: { id: 'DESC' }, take: 15 });

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const trozos: Buffer[] = [];
    doc.on('data', (t: Buffer) => trozos.push(t));
    const listo = new Promise<Buffer>((resolve) => doc.on('end', () => resolve(Buffer.concat(trozos))));

    const dinero = (n: number) => `Bs ${n.toFixed(2)}`;
    const fila = (a: string, ...resto: (string | number)[]) => a.padEnd(14) + resto.map((v) => String(v).padStart(12)).join('');

    doc.font('Courier-Bold').fontSize(18).text('ARCHIVO PERSONAL - REPORTE');
    doc.font('Courier').fontSize(9).text(`Generado el ${new Date().toLocaleString('es')}`).moveDown();

    doc.font('Courier-Bold').fontSize(12).text('Resumen').font('Courier').fontSize(10);
    doc.text(`Prendas disponibles ......... ${resumen.disponibles}`);
    doc.text(`Valor del inventario ........ ${dinero(resumen.valorInventario)}`);
    doc.text(`Pedidos realizados .......... ${resumen.pedidos}`);
    doc.text(`Prendas vendidas ............ ${resumen.prendasVendidas}`);
    doc.text(`Ingresos totales ............ ${dinero(resumen.ingresos)}`).moveDown();

    doc.font('Courier-Bold').fontSize(12).text('Por categoria').font('Courier').fontSize(10);
    doc.text(fila('Categoria', 'Disponibles', 'Vendidas', 'Ingresos'));
    doc.text('-'.repeat(50));
    for (const c of porCategoria) doc.text(fila(c.categoria, c.disponibles, c.vendidas, dinero(c.ingresos)));
    doc.moveDown();

    doc.font('Courier-Bold').fontSize(12).text('Ultimos pedidos').font('Courier').fontSize(9);
    if (recientes.length === 0) doc.text('Todavia no hay pedidos.');
    for (const p of recientes) {
      doc.text(`#${String(p.id).padStart(4, '0')}  ${p.fecha.toLocaleDateString('es')}  ${p.usuario}  ${dinero(p.total)}`);
    }

    doc.end();
    return listo;
  }
}
