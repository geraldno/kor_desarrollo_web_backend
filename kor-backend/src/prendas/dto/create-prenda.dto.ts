import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsInt, IsNumber, IsOptional, IsPositive, IsString, IsUrl, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';
import { CATEGORIAS } from '../categorias.js';
import { FOTO_VALIDA } from '../uploads.js';

export class CreatePrendaDto {
  @ApiProperty({ example: 'Chaqueta de mezclilla 90s' })
  @IsString()
  @MinLength(3)
  @MaxLength(120)
  nombre!: string;

  @ApiProperty({ enum: CATEGORIAS })
  @IsIn([...CATEGORIAS])
  categoria!: string;

  @ApiPropertyOptional({ example: 'M', description: 'Opcional: ya no se pide al publicar' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  talla?: string;

  @ApiProperty({ enum: ['Nuevo', 'Usado'] })
  @IsIn(['Nuevo', 'Usado'])
  estado!: string;

  @ApiProperty({ example: 45 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  precio!: number;

  @ApiProperty({ example: 'Denim grueso, desgaste natural en los codos.' })
  @IsString()
  @MinLength(10)
  descripcion!: string;

  @ApiPropertyOptional({ example: 'https://ejemplo.com/foto.jpg' })
  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  foto?: string;

  @ApiPropertyOptional({ type: [String], example: ['/uploads/3f2a-ejemplo.jpg'], description: 'Fotos de la prenda, la primera es la portada' })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @MaxLength(500, { each: true })
  @Matches(FOTO_VALIDA, { each: true, message: 'Cada foto debe ser una imagen subida (/uploads/...) o un enlace http(s).' })
  fotos?: string[];

  @ApiPropertyOptional({ example: 10, description: 'Unidades disponibles (0 = sold out)' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100000)
  stock?: number;

  @ApiPropertyOptional({ example: 1, nullable: true, description: 'Colección a la que pertenece (null = ninguna)' })
  @IsOptional()
  @IsInt()
  coleccionId?: number | null;
}

export class UpdatePrendaDto extends PartialType(CreatePrendaDto) {}

export class UpdateEstadoDto {
  @ApiProperty({ description: 'false = eliminación lógica' })
  @IsBoolean()
  activo!: boolean;
}
