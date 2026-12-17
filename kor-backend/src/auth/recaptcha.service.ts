import { Injectable, Logger } from '@nestjs/common';
import type { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const URL_VERIFICACION = 'https://www.google.com/recaptcha/api/siteverify';

interface RespuestaGoogle { success?: boolean; 'error-codes'?: string[] }

/** Verifica con Google el token que el navegador obtiene al marcar "No soy un robot". */
@Injectable()
export class RecaptchaService implements OnModuleInit {
  private readonly logger = new Logger(RecaptchaService.name);

  constructor(private readonly config: ConfigService) {}

  /** Si no hay RECAPTCHA_SECRET en el .env, se sigue usando el CAPTCHA de imagen de texto. */
  get activo(): boolean {
    return !!this.config.get<string>('RECAPTCHA_SECRET');
  }

  onModuleInit() {
    this.logger.log(this.activo ? 'reCAPTCHA de Google activado.' : 'RECAPTCHA_SECRET no está definido: se usa el CAPTCHA de imagen de texto.');
  }

  async validar(token: string | undefined, ip?: string): Promise<boolean> {
    const secret = this.config.get<string>('RECAPTCHA_SECRET');
    if (!secret || !token) return false;
    try {
      const cuerpo = new URLSearchParams({ secret, response: token });
      if (ip) cuerpo.set('remoteip', ip);
      const res = await fetch(URL_VERIFICACION, { method: 'POST', body: cuerpo, signal: AbortSignal.timeout(5000) });
      const datos = (await res.json()) as RespuestaGoogle;
      if (!datos.success) this.logger.warn(`Google rechazó el token: ${(datos['error-codes'] ?? []).join(', ') || 'sin detalle'}`);
      return datos.success === true;
    } catch (error) {
      // sin conexión con Google no se deja pasar a nadie
      this.logger.error(`No se pudo consultar a Google: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
  }
}
