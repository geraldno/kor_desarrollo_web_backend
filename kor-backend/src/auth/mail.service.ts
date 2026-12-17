import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly log = new Logger(MailService.name);

  constructor(private readonly config: ConfigService) {}

 
  async enviarRecuperacion(para: string, enlace: string): Promise<void> {
    const asunto = 'Recupera tu contraseña';
    const texto = `Usa este enlace para elegir una contraseña nueva (vale 15 minutos):\n${enlace}\n\nSi no lo pediste, ignora este mensaje.`;

    const brevoKey = this.config.get<string>('BREVO_API_KEY');
    if (brevoKey) return this.enviarPorBrevo(brevoKey, para, asunto, texto);

    const host = this.config.get<string>('SMTP_HOST');
    if (!host) {
      this.log.warn(`Correo no configurado. Enlace de recuperación para ${para}: ${enlace}`);
      return;
    }
    try {
      const puerto = Number(this.config.get<string>('SMTP_PORT', '587'));
      const transporte = nodemailer.createTransport({
        host,
        port: puerto,
        secure: puerto === 465,
        connectionTimeout: 8000, // si el puerto está bloqueado, falla rápido en vez de colgar la petición
        greetingTimeout: 8000,
        socketTimeout: 10000,
        auth: { user: this.config.get<string>('SMTP_USER'), pass: this.config.get<string>('SMTP_PASS') },
      });
      await transporte.sendMail({
        from: this.config.get<string>('SMTP_FROM') ?? this.config.get<string>('SMTP_USER'),
        to: para,
        subject: asunto,
        text: texto,
      });
    } catch (error) {
      this.log.error(`No se pudo enviar el correo a ${para}: ${(error as Error).message}`);
    }
  }

  private async enviarPorBrevo(apiKey: string, para: string, asunto: string, texto: string): Promise<void> {
    const remitente = this.config.get<string>('MAIL_FROM') ?? this.config.get<string>('SMTP_FROM') ?? this.config.get<string>('SMTP_USER');
    if (!remitente) {
      this.log.error('Falta MAIL_FROM: el correo (verificado en Brevo) desde el que se envía.');
      return;
    }
    try {
      const respuesta = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ sender: { name: 'Kor', email: remitente }, to: [{ email: para }], subject: asunto, textContent: texto }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!respuesta.ok) {
        this.log.error(`Brevo rechazó el envío a ${para}: ${respuesta.status} ${(await respuesta.text()).slice(0, 200)}`);
      }
    } catch (error) {
      this.log.error(`No se pudo enviar el correo a ${para}: ${(error as Error).message}`);
    }
  }
}
