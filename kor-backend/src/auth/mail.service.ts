import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly log = new Logger(MailService.name);

  constructor(private readonly config: ConfigService) {}

  /** Envía el enlace por SMTP; sin SMTP configurado lo muestra en la consola (modo desarrollo). */
  async enviarRecuperacion(para: string, enlace: string): Promise<void> {
    const host = this.config.get<string>('SMTP_HOST');
    if (!host) {
      this.log.warn(`SMTP no configurado. Enlace de recuperación para ${para}: ${enlace}`);
      return;
    }
    try {
      const puerto = Number(this.config.get<string>('SMTP_PORT', '587'));
      const transporte = nodemailer.createTransport({
        host,
        port: puerto,
        secure: puerto === 465,
        auth: { user: this.config.get<string>('SMTP_USER'), pass: this.config.get<string>('SMTP_PASS') },
      });
      await transporte.sendMail({
        from: this.config.get<string>('SMTP_FROM') ?? this.config.get<string>('SMTP_USER'),
        to: para,
        subject: 'Recupera tu contraseña',
        text: `Usa este enlace para elegir una contraseña nueva (vale 15 minutos):\n${enlace}\n\nSi no lo pediste, ignora este mensaje.`,
      });
    } catch (error) {
      this.log.error(`No se pudo enviar el correo a ${para}: ${(error as Error).message}`);
    }
  }
}
