import { Controller, Get, StreamableFile, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ReportesService } from './reportes.service.js';
import { AuthGuard, Roles } from '../auth/auth.guards.js';

@ApiTags('reportes')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Roles('admin')
@Controller('reportes')
export class ReportesController {
  constructor(private readonly reportes: ReportesService) {}

  @Get('estadisticas')
  @ApiOperation({ summary: 'Datos para los gráficos estadísticos (admin)' })
  estadisticas() {
    return this.reportes.estadisticas();
  }

  @Get('pdf')
  @ApiOperation({ summary: 'Reporte en PDF de inventario y ventas (admin)' })
  async pdf() {
    const buffer = await this.reportes.generarPdf();
    return new StreamableFile(buffer, { type: 'application/pdf', disposition: 'attachment; filename="reporte-archivo.pdf"' });
  }
}
