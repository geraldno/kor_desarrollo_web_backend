import { useEffect } from 'react';
import type { Prenda } from '../types';
import { fotosDe } from '../types';
import Carrusel from '../components/Carrusel';

interface Props {
  prenda: Prenda | undefined;
  cargando: boolean;
  enCarrito: number; // unidades de esta prenda que ya están en el carrito
  agregar: (id: number) => void;
  /** migas intermedias entre "Home" y el nombre de la prenda (colección o categoría) */
  migas: { texto: string; href: string }[];
  irHome: () => void;
  /** el número de ficha solo se muestra en las prendas de Archive */
  mostrarFicha: boolean;
}

export default function DetallePrenda({ prenda, cargando, enCarrito, agregar, migas, irHome, mostrarFicha }: Props) {
  useEffect(() => { window.scrollTo(0, 0); }, [prenda?.id]);

  const stock = prenda?.stock ?? 0;
  const agotada = stock <= 0;
  const tope = enCarrito >= stock;

  return (
    <section className="pagina-prenda">
      <div className="migas" role="navigation" aria-label="Ruta de navegación">
        <a href="#/" onClick={(e) => { e.preventDefault(); irHome(); }}>Home</a>
        {migas.map((m) => (
          <span key={m.href} className="miga"><i aria-hidden="true">›</i><a href={m.href}>{m.texto}</a></span>
        ))}
        <span className="miga" aria-current="page"><i aria-hidden="true">›</i>{prenda ? prenda.nombre : 'Prenda'}</span>
      </div>

      {!prenda ? (
        <p className="muted">{cargando ? 'Cargando...' : 'No encontramos esta prenda. Puede que ya no esté publicada.'}</p>
      ) : (
        <article className="detalle">
          <Carrusel key={prenda.id} fotos={fotosDe(prenda)} alt={prenda.nombre} />
          <div className="info">
            {mostrarFicha && <p className="ref">Ficha {String(prenda.id).padStart(3, '0')}</p>}
            <h2>{prenda.nombre}</h2>
            <p className="descripcion">{prenda.descripcion}</p>
            <strong className="precio">Bs {prenda.precio}</strong>
            <button className="agregar" disabled={agotada || tope} onClick={() => agregar(prenda.id)}>
              {agotada ? 'Sold out' : tope ? 'Máximo en el carrito' : 'Agregar al carrito'}
            </button>
          </div>
        </article>
      )}
    </section>
  );
}
