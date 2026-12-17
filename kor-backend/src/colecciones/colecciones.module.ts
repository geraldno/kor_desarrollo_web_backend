import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Coleccion } from './entities/coleccion.entity.js';
import { ColeccionesService } from './colecciones.service.js';
import { ColeccionesController } from './colecciones.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Coleccion])],
  controllers: [ColeccionesController],
  providers: [ColeccionesService],
})
export class ColeccionesModule {}
