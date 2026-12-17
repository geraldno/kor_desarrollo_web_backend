import { useEffect, useState } from 'react';
import type { Prenda } from '../types';
import { fotosDe } from '../types';
import { urlFoto } from '../config';

interface Props {
  abierto: boolean;
  cerrar: () => void;
  prendas: Prenda[];
  carrito: number[];       // ids; un id repetido = varias unidades
  mas: (id: number) => void;
  menos: (id: number) => void;
  borrar: (id: number) => void;
  verificar: () => void;
}

/** Pestaña del carrito que baja desde arriba: prendas a la izquierda; total, nota y verificar a la derecha. */
export default function PanelCarrito({ abierto, cerrar, prendas, carrito, mas, menos, borrar, verificar }: Props) {
  const [notaAbierta, setNotaAbierta] = useState(false);
  const [nota, setNota] = useState('');

  useEffect(() => {
    if (!abierto) return;
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') cerrar(); };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }, [abierto, cerrar]);

  if (!abierto) return null;

  // una fila por prenda, con las unidades elegidas (nunca más que el stock)
  const items = prendas
    .filter((p) => p.activo && (p.stock ?? 0) > 0 && carrito.includes(p.id))
    .map((p) => ({ p, cant: Math.min(carrito.filter((c) => c === p.id).length, p.stock ?? 0) }));
  const total = items.reduce((suma, { p, cant }) => suma + p.precio * cant, 0);

  return (
    <>
      <div className="velo" onClick={cerrar} />
      <aside className="panel-carrito" role="dialog" aria-modal="true" aria-label="Carrito">
        <div className="pc-cabecera">
          <h2>CARRITO</h2>
          <button className="pc-cerrar" onClick={cerrar} aria-label="Cerrar carrito">✕</button>
        </div>
        <div className="pc-cuerpo">
          <div className="pc-lista">
            {items.length === 0 && <p className="muted pc-vacio">Tu carrito está vacío.</p>}
            {items.map(({ p, cant }) => {
              const foto = fotosDe(p)[0];
              return (
                <div className="pc-fila" key={p.id}>
                  <div className="pc-foto">{foto && <img src={urlFoto(foto)} alt="" />}</div>
                  <span className="pc-nombre">{p.nombre}</span>
                  <span className="pc-precio">Bs {p.precio * cant}</span>
                  <div className="pc-cant">
                    <button onClick={() => menos(p.id)} aria-label={`Quitar una unidad de ${p.nombre}`}>−</button>
                    <span className="pc-num" aria-live="polite">{cant}</span>
                    <button onClick={() => mas(p.id)} disabled={cant >= (p.stock ?? 0)} aria-label={`Agregar una unidad de ${p.nombre}`}>+</button>
                    <button className="pc-borrar" onClick={() => borrar(p.id)} aria-label={`Borrar ${p.nombre} del pedido`}>🗑</button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="pc-resumen">
            <div className="pc-total"><span>Total:</span><strong>Bs {total}</strong></div>
            <button className="pc-nota" aria-expanded={notaAbierta} onClick={() => setNotaAbierta(!notaAbierta)}>
              <span>AÑADIR NOTA DEL PEDIDO</span><span aria-hidden="true">{notaAbierta ? '▴' : '▾'}</span>
            </button>
            {notaAbierta && (
              <textarea rows={3} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Escribe instrucciones especiales para tu pedido" aria-label="Nota del pedido" />
            )}
            {/* lleva a la página de pago (#/pago) */}
            <button className="pc-verificar" disabled={items.length === 0} onClick={verificar}>VERIFICAR</button>
            <div className="pc-pagos" aria-label="Métodos de pago">
              <span className="pago yape">Yape</span>
              <span className="pago paypal"><i>Pay</i>Pal</span>
              <span className="pago visa">VISA</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
