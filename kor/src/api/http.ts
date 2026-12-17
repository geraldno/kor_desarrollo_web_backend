import { API } from '../config';

export const getToken = () => localStorage.getItem('token');

export const limpiarSesion = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
};

interface Opciones { metodo?: string; cuerpo?: unknown; }

/** Llama al backend con el token (si hay) y convierte los errores en mensajes legibles. */
export async function api<T>(ruta: string, { metodo, cuerpo }: Opciones = {}): Promise<T> {
  const token = getToken();
  const esForm = cuerpo instanceof FormData; // archivos: el navegador pone el Content-Type con su separador
  const res = await fetch(`${API}${ruta}`, {
    method: metodo ?? (cuerpo === undefined ? 'GET' : 'POST'),
    headers: { ...(esForm ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: cuerpo === undefined ? undefined : esForm ? cuerpo : JSON.stringify(cuerpo),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token && !ruta.startsWith('/auth/login')) {
      limpiarSesion();
      window.dispatchEvent(new Event('sesion-vencida'));
    }
    throw new Error(Array.isArray(data.message) ? data.message[0] : data.message ?? 'Error del servidor.');
  }
  return data as T;
}
