import { api, limpiarSesion } from './http';
import type { LogAcceso } from '../types';

export interface Usuario { email: string; rol: 'admin' | 'cliente'; }
// el CAPTCHA va como captchaToken (Google reCAPTCHA) o como captchaId + captchaTexto (imagen de texto)
export interface DatosCaptcha { captchaToken?: string; captchaId?: string; captchaTexto?: string; }
export interface Credenciales extends DatosCaptcha { email: string; password: string; }

export const usuarioGuardado = (): Usuario | null => {
  try { return JSON.parse(localStorage.getItem('usuario') ?? 'null'); } catch { return null; }
};

export const pedirCaptcha = () => api<{ id: string; svg: string }>('/auth/captcha');
export const registrar = (c: Credenciales) => api<{ mensaje: string; nivel: string }>('/auth/registro', { cuerpo: c });
export const olvide = (d: { email: string } & DatosCaptcha) => api<{ mensaje: string }>('/auth/olvide', { cuerpo: d });
export const restablecer = (d: { token: string; password: string }) => api<{ mensaje: string }>('/auth/restablecer', { cuerpo: d });
export const verLogs = () => api<LogAcceso[]>('/auth/logs');

export async function ingresar(c: Credenciales) {
  const r = await api<{ token: string; usuario: Usuario }>('/auth/login', { cuerpo: c });
  localStorage.setItem('token', r.token);
  localStorage.setItem('usuario', JSON.stringify(r.usuario));
  return r;
}

export async function salir() {
  try { await api('/auth/logout', { cuerpo: {} }); } catch { /* si el token ya venció, igual cerramos */ } finally { limpiarSesion(); }
}
