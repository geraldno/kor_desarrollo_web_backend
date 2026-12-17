import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Prenda } from '../prendas/entities/prenda.entity.js';
import { Pedido } from '../pedidos/pedido.entity.js';
import { ReportesController } from './reportes.controller.js';
import { ReportesService } from './reportes.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Prenda, Pedido])],
  controllers: [ReportesController],
  providers: [ReportesService],
})
export class ReportesModule {}
