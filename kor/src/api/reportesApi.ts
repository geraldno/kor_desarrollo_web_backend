import { API } from '../config';
import { api, getToken } from './http';
import type { Estadisticas } from '../types';

export const estadisticas = () => api<Estadisticas>('/reportes/estadisticas');

export async function descargarPdf() {
  const res = await fetch(`${API}/reportes/pdf`, { headers: { Authorization: `Bearer ${getToken()}` } });
  if (!res.ok) throw new Error('No se pudo generar el PDF.');
  const url = URL.createObjectURL(await res.blob());
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = 'reporte-archivo.pdf';
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  URL.revokeObjectURL(url);
}
