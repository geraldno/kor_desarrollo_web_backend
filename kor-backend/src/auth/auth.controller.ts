import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthService } from './auth.service.js';
import { CaptchaService } from './captcha.service.js';
import { CredencialesDto, OlvideDto, RestablecerDto } from './auth.dto.js';
import { AuthGuard, Roles } from './auth.guards.js';
import type { PeticionAuth } from './auth.guards.js';

const cliente = (req: Request) => ({
  ip: req.ip ?? 'desconocida',
  browser: req.headers['user-agent'] ?? 'desconocido',
});

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService, private readonly captcha: CaptchaService) {}

  @Get('captcha')
  @ApiOperation({ summary: 'Genera un CAPTCHA (imagen SVG de un solo uso)' })
  nuevoCaptcha() {
    return this.captcha.generar();
  }

  @Post('registro')
  @ApiOperation({ summary: 'Crea una cuenta (contraseña débil rechazada, se guarda con bcrypt)' })
  registro(@Body() dto: CredencialesDto) {
    return this.auth.registro(dto);
  }

  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Inicia sesión (CAPTCHA + bloqueo tras 3 intentos fallidos)' })
  login(@Body() dto: CredencialesDto, @Req() req: Request) {
    return this.auth.login(dto, cliente(req));
  }

  @Post('olvide')
  @HttpCode(200)
  @ApiOperation({ summary: 'Pide el enlace para recuperar la contraseña' })
  olvide(@Body() dto: OlvideDto) {
    return this.auth.olvide(dto);
  }

  @Post('restablecer')
  @HttpCode(200)
  @ApiOperation({ summary: 'Define una contraseña nueva con el token recibido' })
  restablecer(@Body() dto: RestablecerDto, @Req() req: Request) {
    return this.auth.restablecer(dto, cliente(req));
  }

  @Post('logout')
  @HttpCode(200)
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Cierra sesión y registra la salida' })
  logout(@Req() req: PeticionAuth) {
    return this.auth.logout(req.user.email, cliente(req));
  }

  @Get('logs')
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Log de accesos: usuario, IP, evento, navegador, fecha (admin)' })
  logs() {
    return this.auth.verLogs();
  }
}
