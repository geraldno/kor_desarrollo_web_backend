import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PedidosService } from './pedidos.service.js';
import { CrearPedidoDto } from './pedidos.dto.js';
import { AuthGuard, Roles } from '../auth/auth.guards.js';
import type { PeticionAuth } from '../auth/auth.guards.js';

@ApiTags('pedidos')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('pedidos')
export class PedidosController {
  constructor(private readonly pedidos: PedidosService) {}

  @Post()
  @ApiOperation({ summary: 'Comprar prendas (usuario con sesión)' })
  crear(@Body() dto: CrearPedidoDto, @Req() req: PeticionAuth) {
    return this.pedidos.crear(req.user.email, dto.prendaIds);
  }

  @Get('mios')
  @ApiOperation({ summary: 'Mis compras' })
  mios(@Req() req: PeticionAuth) {
    return this.pedidos.mios(req.user.email);
  }

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'Todas las ventas (admin)' })
  todos() {
    return this.pedidos.todos();
  }
}
