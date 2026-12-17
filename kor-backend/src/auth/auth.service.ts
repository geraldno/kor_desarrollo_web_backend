import { BadRequestException, ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { createHash, randomBytes } from 'node:crypto';
import { compare, hash } from 'bcryptjs';
import { User } from '../users/user.entity.js';
import { AccessLog } from './access-log.entity.js';
import { CaptchaService } from './captcha.service.js';
import { MailService } from './mail.service.js';
import { RecaptchaService } from './recaptcha.service.js';
import { CredencialesDto, OlvideDto, RestablecerDto } from './auth.dto.js';

export type Nivel = 'Débil' | 'Intermedia' | 'Fuerte';

export const nivelDe = (p: string): Nivel => {
  const puntos = [p.length >= 8, /[a-z]/.test(p) && /[A-Z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length;
  return puntos <= 1 ? 'Débil' : puntos <= 3 ? 'Intermedia' : 'Fuerte';
};

export interface Cliente { ip: string; browser: string }

const MAX_INTENTOS = 3;

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(AccessLog) private readonly logs: Repository<AccessLog>,
    private readonly jwt: JwtService,
    private readonly captcha: CaptchaService,
    private readonly recaptcha: RecaptchaService,
    private readonly config: ConfigService,
    private readonly mail: MailService,
  ) {}

  private registrar(usuario: string, evento: string, c: Cliente) {
    return this.logs.save(this.logs.create({ usuario, evento, ip: c.ip, browser: c.browser.slice(0, 255) }));
  }

  /** reCAPTCHA de Google si hay RECAPTCHA_SECRET; si no, el CAPTCHA de imagen de texto. */
  private async verificarCaptcha(dto: { captchaId?: string; captchaTexto?: string; captchaToken?: string }, ip?: string) {
    if (this.recaptcha.activo) {
      if (!(await this.recaptcha.validar(dto.captchaToken, ip))) {
        throw new BadRequestException('No se pudo verificar que eres una persona. Marca "No soy un robot" otra vez.');
      }
    } else if (!this.captcha.validar(dto.captchaId ?? '', dto.captchaTexto ?? '')) {
      throw new BadRequestException('CAPTCHA incorrecto o vencido. Escribe el código de la nueva imagen.');
    }
  }

  async registro(dto: CredencialesDto) {
    await this.verificarCaptcha(dto);
    const email = dto.email.toLowerCase();
    const nivel = nivelDe(dto.password);
    if (nivel === 'Débil') throw new BadRequestException('Contraseña débil: usa mayúsculas, números o símbolos.');
    if (await this.users.findOneBy({ email })) throw new ConflictException('Ese correo ya está registrado.');
    const admin = this.config.get<string>('ADMIN_EMAIL', '').toLowerCase();
    const rol = email === admin ? 'admin' : 'cliente';
    await this.users.save(this.users.create({ email, rol, passwordHash: await hash(dto.password, 10) }));
    return { mensaje: 'Cuenta creada. Ya puedes ingresar.', nivel };
  }

  async login(dto: CredencialesDto, c: Cliente) {
    await this.verificarCaptcha(dto, c.ip);
    const email = dto.email.toLowerCase();
    const user = await this.users.findOneBy({ email });

    if (user?.bloqueadoHasta && user.bloqueadoHasta > new Date()) {
      const min = Math.ceil((user.bloqueadoHasta.getTime() - Date.now()) / 60_000);
      throw new ForbiddenException(`Cuenta bloqueada por demasiados intentos. Vuelve a intentar en ${min} min.`);
    }

    const valido = user && user.activo ? await compare(dto.password, user.passwordHash) : false;
    if (!user || !valido) {
      await this.registrar(email, 'fallido', c);
      if (user) {
        user.intentosFallidos += 1;
        if (user.intentosFallidos >= MAX_INTENTOS) {
          const minutos = Number(this.config.get<string>('LOCK_MINUTES', '5'));
          user.bloqueadoHasta = new Date(Date.now() + minutos * 60_000);
          user.intentosFallidos = 0;
          await this.users.save(user);
          throw new ForbiddenException(`Superaste ${MAX_INTENTOS} intentos. Cuenta bloqueada ${minutos} min.`);
        }
        await this.users.save(user);
      }
      throw new UnauthorizedException('Correo o contraseña incorrectos.');
    }

    user.intentosFallidos = 0;
    user.bloqueadoHasta = null;
    await this.users.save(user);
    await this.registrar(email, 'ingreso', c);
    const token = await this.jwt.signAsync({ sub: user.id, email, rol: user.rol });
    return { token, usuario: { email, rol: user.rol } };
  }

  /** Paso 1 de la recuperación: genera un token de un solo uso (se guarda solo su hash) y lo envía por correo. */
  async olvide(dto: OlvideDto) {
    await this.verificarCaptcha(dto);
    const user = await this.users.findOneBy({ email: dto.email.toLowerCase() });
    if (user?.activo) {
      const token = randomBytes(32).toString('hex');
      user.resetTokenHash = createHash('sha256').update(token).digest('hex');
      user.resetVence = new Date(Date.now() + 15 * 60_000);
      await this.users.save(user);
      const base = this.config.get<string>('FRONTEND_URL', 'http://localhost:5173').split(',')[0];
      await this.mail.enviarRecuperacion(user.email, `${base}/?token=${token}`);
    }
    // misma respuesta exista o no el correo, para no revelar qué cuentas existen
    return { mensaje: 'Si el correo está registrado, te enviamos un enlace para elegir una contraseña nueva (vale 15 minutos).' };
  }

  /** Paso 2: valida el token, aplica la regla de fortaleza y guarda el nuevo hash. */
  async restablecer(dto: RestablecerDto, c: Cliente) {
    if (nivelDe(dto.password) === 'Débil') throw new BadRequestException('Contraseña débil: usa mayúsculas, números o símbolos.');
    const tokenHash = createHash('sha256').update(dto.token).digest('hex');
    const user = await this.users.findOneBy({ resetTokenHash: tokenHash });
    if (!user || !user.resetVence || user.resetVence < new Date()) {
      throw new BadRequestException('El enlace no es válido o ya venció. Pide uno nuevo.');
    }
    user.passwordHash = await hash(dto.password, 10);
    user.resetTokenHash = null;
    user.resetVence = null;
    user.intentosFallidos = 0;
    user.bloqueadoHasta = null;
    await this.users.save(user);
    await this.registrar(user.email, 'clave_restablecida', c);
    return { mensaje: 'Contraseña actualizada. Ya puedes ingresar.' };
  }

  async logout(email: string, c: Cliente) {
    await this.registrar(email, 'salida', c);
    return { ok: true };
  }

  verLogs() {
    return this.logs.find({ order: { id: 'DESC' }, take: 200 });
  }
}
