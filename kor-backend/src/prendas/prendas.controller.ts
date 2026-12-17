import { BadRequestException, Controller, Get, Post, Patch, Body, Param, ParseIntPipe, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';
import multer from 'multer';
import { PrendasService } from './prendas.service.js';
import { CreatePrendaDto, UpdateEstadoDto, UpdatePrendaDto } from './dto/create-prenda.dto.js';
import { AuthGuard, Roles } from '../auth/auth.guards.js';
import { UPLOADS_DIR, UPLOADS_PREFIX } from './uploads.js';

const EXTENSIONES_FOTO = ['.jpg', '.jpeg', '.png', '.webp', '.avif'];

@ApiTags('prendas')
@Controller('prendas')
export class PrendasController {
  constructor(private readonly prendasService: PrendasService) {}

  @Get()
  @ApiOperation({ summary: 'Catálogo público (solo prendas activas)' })
  findAll() {
    return this.prendasService.findAll();
  }

  @Get('todas')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Todas las prendas, incluidas las eliminadas (admin)' })
  findTodas() {
    return this.prendasService.findTodas();
  }

  @Post('fotos')
  @ApiBearerAuth()
    @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { fotos: { type: 'array', items: { type: 'string', format: 'binary' } } },
    },
  })
  @UseGuards(AuthGuard)
  @Roles('admin')
  @UseInterceptors(
    FilesInterceptor('fotos', 10, {
      storage: multer.diskStorage({
        destination: UPLOADS_DIR, // multer crea la carpeta si no existe
        filename: (_req, file, cb) => cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`),
      }),
      limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB por foto
      fileFilter: (_req, file, cb) => {
        const valida = EXTENSIONES_FOTO.includes(extname(file.originalname).toLowerCase()) && file.mimetype.startsWith('image/');
        cb(valida ? null : new BadRequestException('Solo se permiten fotos JPG, PNG, WebP o AVIF.'), valida);
      },
    }),
  )
  @ApiOperation({ summary: 'Subir fotos de prendas, hasta 10 (admin). Devuelve las rutas /uploads/...' })
  subirFotos(@UploadedFiles() archivos: Array<Express.Multer.File> | undefined): string[] {
    if (!archivos?.length) throw new BadRequestException('Elige al menos una foto.');
    return archivos.map((a) => `${UPLOADS_PREFIX}${a.filename}`);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Publicar una prenda (admin)' })
  create(@Body() dto: CreatePrendaDto) {
    return this.prendasService.create(dto);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Editar una prenda (admin)' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePrendaDto) {
    return this.prendasService.update(id, dto);
  }

  @Patch(':id/estado')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminación lógica / restauración (admin)' })
  cambiarEstado(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEstadoDto) {
    return this.prendasService.cambiarEstado(id, dto.activo);
  }
}
