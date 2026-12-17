import { Injectable } from '@nestjs/common';
import { randomBytes, randomInt } from 'node:crypto';

@Injectable()
export class CaptchaService {
  private readonly pendientes = new Map<string, { texto: string; vence: number }>();

  generar() {
    const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const texto = Array.from({ length: 5 }, () => letras[randomInt(letras.length)]).join('');
    const id = randomBytes(8).toString('hex');
    this.limpiar();
    this.pendientes.set(id, { texto, vence: Date.now() + 2 * 60_000 });

    const caracteres = texto
      .split('')
      .map((c, i) => `<text x="${14 + i * 28}" y="${34 + randomInt(-4, 5)}" font-size="28" font-family="Courier New,monospace" transform="rotate(${randomInt(-18, 19)} ${20 + i * 28} 28)">${c}</text>`)
      .join('');
    const ruido = Array.from({ length: 4 }, () =>
      `<line x1="${randomInt(0, 160)}" y1="${randomInt(0, 50)}" x2="${randomInt(0, 160)}" y2="${randomInt(0, 50)}" stroke="#000"/>`,
    ).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="50" viewBox="0 0 160 50"><rect width="160" height="50" fill="#fff"/>${caracteres}${ruido}</svg>`;
    return { id, svg };
  }

  validar(id: string, texto: string): boolean {
    const c = this.pendientes.get(id);
    this.pendientes.delete(id); // de un solo uso
    return !!c && c.vence > Date.now() && c.texto === texto.trim().toUpperCase();
  }

  private limpiar() {
    const ahora = Date.now();
    for (const [k, v] of this.pendientes) if (v.vence < ahora) this.pendientes.delete(k);
  }
}
