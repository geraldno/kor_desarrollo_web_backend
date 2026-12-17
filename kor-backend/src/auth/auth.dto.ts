import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CredencialesDto {
  @ApiProperty({ example: 'ana@correo.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'Clave#2026' })
  @IsString()
  @MinLength(8)
  @MaxLength(64)
  password!: string;

  @ApiPropertyOptional({ description: 'id devuelto por GET /auth/captcha (solo sin reCAPTCHA de Google)' })
  @IsOptional()
  @IsString()
  captchaId?: string;

  @ApiPropertyOptional({ description: 'los 5 caracteres de la imagen (solo sin reCAPTCHA de Google)' })
  @IsOptional()
  @IsString()
  captchaTexto?: string;

  @ApiPropertyOptional({ description: 'token que entrega el reCAPTCHA de Google en el navegador' })
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  captchaToken?: string;
}

export class OlvideDto {
  @ApiProperty({ example: 'ana@correo.com' })
  @IsEmail()
  email!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  captchaId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  captchaTexto?: string;

  @ApiPropertyOptional({ description: 'token que entrega el reCAPTCHA de Google en el navegador' })
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  captchaToken?: string;
}

export class RestablecerDto {
  @ApiProperty({ description: 'token recibido en el enlace del correo' })
  @IsString()
  token!: string;

  @ApiProperty({ example: 'NuevaClave#2026' })
  @IsString()
  @MinLength(8)
  @MaxLength(64)
  password!: string;
}
