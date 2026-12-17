import { useEffect, useState } from 'react';
import type { Prenda, Pedido } from '../types';
import type { Usuario } from '../api/authApi';
import { crearPedido, misPedidos } from '../api/pedidosApi';

interface Props {
  prendas: Prenda[];
  carrito: number[];
  usuario: Usuario | null;
  quitar: (id: number) => void;
  vaciar: () => void;
  recargar: () => void;
  irIngresar: () => void;
}

export default function Carrito({ prendas, carrito, usuario, quitar, vaciar, recargar, irIngresar }: Props) {
  const [compras, setCompras] = useState<Pedido[]>([]);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  // una fila por prenda, con las unidades elegidas (nunca más que el stock)
  const items = prendas
    .filter((p) => p.activo && (p.stock ?? 0) > 0 && carrito.includes(p.id))
    .map((p) => ({ p, cant: Math.min(carrito.filter((c) => c === p.id).length, p.stock ?? 0) }));
  const total = items.reduce((suma, { p, cant }) => suma + p.precio * cant, 0);

  useEffect(() => {
    if (usuario) misPedidos().then(setCompras).catch(() => setCompras([]));
  }, [usuario]);

  const comprar = async () => {
    setError('');
    setMsg('');
    setEnviando(true);
    try {
      const pedido = await crearPedido(items.flatMap(({ p, cant }) => Array<number>(cant).fill(p.id)));
      vaciar();
      setCompras([pedido, ...compras]);
      setMsg(`Compra registrada: pedido ${String(pedido.id).padStart(4, '0')} por Bs ${pedido.total}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo completar la compra.');
    } finally {
      setEnviando(false);
      recargar();
    }
  };

  return (
    <section>
      <h2>Carrito</h2>
      {msg && <p className="aviso">{msg}</p>}
      {error && <p className="error">{error}</p>}
      {items.length === 0 ? (
        <p className="muted">Tu carrito está vacío. Agrega prendas desde el Archivo.</p>
      ) : (
        <>
          <div className="scroll">
            <table>
              <tbody>
                {items.map(({ p, cant }) => (
                  <tr key={p.id}>
                    <td>{p.nombre}{cant > 1 ? ` × ${cant}` : ''}</td>
                    <td>Bs {p.precio * cant}</td>
                    <td><button onClick={() => quitar(p.id)}>Quitar</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p><strong>Total: Bs {total}</strong></p>
          {usuario
            ? <button disabled={enviando} onClick={comprar}>{enviando ? 'Procesando...' : 'Finalizar compra'}</button>
            : <p>Para comprar necesitas una cuenta. <button onClick={irIngresar}>Ingresar o crear cuenta</button></p>}
        </>
      )}

      {usuario && (
        <>
          <h2 style={{ marginTop: '2.5rem' }}>Mis compras</h2>
          {compras.length === 0 ? (
            <p className="muted">Todavía no has comprado nada.</p>
          ) : (
            <div className="scroll">
              <table>
                <thead><tr><th>Pedido</th><th>Fecha</th><th>Prendas</th><th>Total</th></tr></thead>
                <tbody>
                  {compras.map((c) => (
                    <tr key={c.id}>
                      <td>{String(c.id).padStart(4, '0')}</td>
                      <td>{new Date(c.fecha).toLocaleDateString('es')}</td>
                      <td>{c.items.map((i) => i.nombre).join(', ')}</td>
                      <td>Bs {c.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
