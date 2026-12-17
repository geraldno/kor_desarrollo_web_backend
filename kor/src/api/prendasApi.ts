import { api } from './http';
import type { Prenda } from '../types';

export type DatosPrenda = Pick<Prenda, 'nombre' | 'categoria' | 'estado' | 'precio' | 'descripcion'> & { stock?: number; fotos?: string[]; coleccionId?: number | null };

export const obtenerPrendas = (todas = false) => api<Prenda[]>(todas ? '/prendas/todas' : '/prendas');
export const crearPrenda = (d: DatosPrenda) => api<Prenda>('/prendas', { cuerpo: d });
export const editarPrenda = (id: number, d: DatosPrenda) => api<Prenda>(`/prendas/${id}`, { metodo: 'PATCH', cuerpo: d });
export const actualizarEstadoPrenda = (id: number, activo: boolean) =>
  api<Prenda>(`/prendas/${id}/estado`, { metodo: 'PATCH', cuerpo: { activo } });

/** Sube las fotos al servidor y devuelve sus rutas (/uploads/...), en el mismo orden. */
export const subirFotos = (archivos: File[]) => {
  const datos = new FormData();
  archivos.forEach((a) => datos.append('fotos', a));
  return api<string[]>('/prendas/fotos', { cuerpo: datos });
};
