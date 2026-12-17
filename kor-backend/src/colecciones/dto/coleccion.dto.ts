import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { FOTO_VALIDA } from '../../prendas/uploads.js';

export class CreateColeccionDto {
  @ApiProperty({ example: 'Fall / Winter 2026' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  nombre!: string;

  @ApiPropertyOptional({ example: '/uploads/3f2a-banner.jpg', description: 'Imagen ancha del banner (subida con POST /prendas/fotos)' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Matches(FOTO_VALIDA, { message: 'El banner debe ser una imagen subida (/uploads/...) o un enlace http(s).' })
  banner?: string;
}

export class UpdateColeccionDto extends PartialType(CreateColeccionDto) {
  @ApiPropertyOptional({ description: 'false = ocultar la colección' })
  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
