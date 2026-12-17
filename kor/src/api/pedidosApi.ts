import { api } from './http';
import type { Pedido } from '../types';

export const crearPedido = (prendaIds: number[]) => api<Pedido>('/pedidos', { cuerpo: { prendaIds } });
export const misPedidos = () => api<Pedido[]>('/pedidos/mios');
export const todosPedidos = () => api<Pedido[]>('/pedidos');
