import { api } from './http';
import type { Coleccion } from '../types';

export interface DatosColeccion { nombre: string; banner?: string | null; activo?: boolean; }

/** Colecciones activas (públicas) o todas (admin). */
export const obtenerColecciones = (todas = false) =>
  api<Coleccion[]>(todas ? '/colecciones/todas' : '/colecciones');
export const crearColeccion = (d: DatosColeccion) => api<Coleccion>('/colecciones', { cuerpo: d });
export const editarColeccion = (id: number, d: Partial<DatosColeccion>) =>
  api<Coleccion>(`/colecciones/${id}`, { metodo: 'PATCH', cuerpo: d });
