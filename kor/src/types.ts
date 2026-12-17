export type Categoria =  'SweatPants' | 'Jort' | 'Thermal' | 'Bottoms'| 'Jacket';

export const CATEGORIAS: Categoria[] = ['SweatPants', 'Jort', 'Thermal', 'Bottoms','Jacket'];

export interface Prenda {
  id: number;
  nombre: string;
  categoria: Categoria;
  talla?: string | null; // ya no se pide al vender; solo se muestra en prendas antiguas que la tengan
  estado: 'Nuevo' | 'Usado';
  precio: number;
  descripcion: string;
  foto?: string | null;    // foto de portada (se mantiene por compatibilidad)
  fotos?: string[] | null; // todas las fotos, para el carrusel de la prenda
  coleccionId?: number | null; // colección a la que pertenece (null = ninguna)
  activo: boolean; // false = eliminada (eliminación lógica)
  stock?: number; // unidades disponibles (0 = sold out)
  vendida?: boolean;
}

export interface Coleccion {
  id: number;
  nombre: string;
  banner?: string | null; // imagen ancha del carrusel de la portada
  activo: boolean;        // false = oculta
}

/** Lista de fotos de una prenda: usa `fotos` si existe y, si no, la `foto` única de siempre. */
export const fotosDe = (p: Prenda): string[] =>
  p.fotos && p.fotos.length > 0 ? p.fotos : p.foto ? [p.foto] : [];

export interface ItemPedido { id: number; prendaId: number; nombre: string; categoria: string; precio: number; }
export interface Pedido { id: number; usuario: string; total: number; fecha: string; items: ItemPedido[]; }
export interface LogAcceso { id: number; usuario: string; ip: string; evento: string; browser: string; fecha: string; }

export interface Estadisticas {
  resumen: { disponibles: number; valorInventario: number; pedidos: number; prendasVendidas: number; ingresos: number };
  porCategoria: { categoria: string; disponibles: number; vendidas: number; ingresos: number }[];
}
