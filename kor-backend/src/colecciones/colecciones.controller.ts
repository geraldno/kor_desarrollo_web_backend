import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ColeccionesService } from './colecciones.service.js';
import { CreateColeccionDto, UpdateColeccionDto } from './dto/coleccion.dto.js';
import { AuthGuard, Roles } from '../auth/auth.guards.js';

@ApiTags('colecciones')
@Controller('colecciones')
export class ColeccionesController {
  constructor(private readonly colecciones: ColeccionesService) {}

  @Get()
  @ApiOperation({ summary: 'Colecciones visibles (para el banner y el menú)' })
  findActivas() {
    return this.colecciones.findActivas();
  }

  @Get('todas')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Todas las colecciones, incluidas las ocultas (admin)' })
  findTodas() {
    return this.colecciones.findTodas();
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Crear una colección (admin)' })
  create(@Body() dto: CreateColeccionDto) {
    return this.colecciones.create(dto);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Editar, ocultar o mostrar una colección (admin)' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateColeccionDto) {
    return this.colecciones.update(id, dto);
  }
}
