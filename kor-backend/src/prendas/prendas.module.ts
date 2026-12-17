import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Prenda } from './entities/prenda.entity.js';
import { PrendasService } from './prendas.service.js';
import { PrendasController } from './prendas.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Prenda])],
  controllers: [PrendasController],
  providers: [PrendasService],
})
export class PrendasModule {}