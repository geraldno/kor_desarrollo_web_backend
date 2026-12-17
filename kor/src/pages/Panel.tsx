import { useEffect, useState } from 'react';
import Barras from '../components/Barras';
import { estadisticas, descargarPdf } from '../api/reportesApi';
import { todosPedidos } from '../api/pedidosApi';
import { verLogs } from '../api/authApi';
import type { Estadisticas, Pedido, LogAcceso } from '../types';

type Pestana = 'estadisticas' | 'ventas' | 'accesos';
const PESTANAS: [Pestana, string][] = [['estadisticas', 'Estadísticas'], ['ventas', 'Ventas'], ['accesos', 'Accesos']];
const fechaHora = (iso: string) => new Date(iso).toLocaleString('es');

export default function Panel() {
  const [tab, setTab] = useState<Pestana>('estadisticas');
  const [stats, setStats] = useState<Estadisticas | null>(null);
  const [ventas, setVentas] = useState<Pedido[]>([]);
  const [logs, setLogs] = useState<LogAcceso[]>([]);
  const [error, setError] = useState('');

  const fallo = (e: unknown) => setError(e instanceof Error ? e.message : 'No se pudieron cargar los datos.');

  useEffect(() => {
    setError('');
    if (tab === 'estadisticas') estadisticas().then(setStats).catch(fallo);
    if (tab === 'ventas') todosPedidos().then(setVentas).catch(fallo);
    if (tab === 'accesos') verLogs().then(setLogs).catch(fallo);
  }, [tab]);

  return (
    <section>
      <h2>Panel de administración</h2>
      <div className="tabs">
        {PESTANAS.map(([id, texto]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{texto}</button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}

      {tab === 'estadisticas' && stats && (
        <>
          <div className="resumen">
            <div><strong>{stats.resumen.disponibles}</strong>prendas disponibles</div>
            <div><strong>Bs {stats.resumen.valorInventario}</strong>valor del inventario</div>
            <div><strong>{stats.resumen.prendasVendidas}</strong>prendas vendidas</div>
            <div><strong>Bs {stats.resumen.ingresos}</strong>ingresos totales</div>
          </div>
          <div className="graficos">
            <Barras titulo="Prendas disponibles por categoría" datos={stats.porCategoria.map((c) => ({ etiqueta: c.categoria, valor: c.disponibles }))} />
            <Barras titulo="Ingresos por categoría" prefijo="Bs " datos={stats.porCategoria.map((c) => ({ etiqueta: c.categoria, valor: c.ingresos }))} />
          </div>
          <button onClick={() => descargarPdf().catch(fallo)}>Descargar reporte en PDF</button>
        </>
      )}

      {tab === 'ventas' && (
        <div className="scroll">
          <table>
            <thead><tr><th>Pedido</th><th>Fecha</th><th>Cliente</th><th>Prendas</th><th>Total</th></tr></thead>
            <tbody>
              {ventas.map((v) => (
                <tr key={v.id}>
                  <td>{String(v.id).padStart(4, '0')}</td>
                  <td>{fechaHora(v.fecha)}</td>
                  <td>{v.usuario}</td>
                  <td>{v.items.map((i) => i.nombre).join(', ')}</td>
                  <td>Bs {v.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {ventas.length === 0 && <p className="muted">Todavía no hay ventas.</p>}
        </div>
      )}

      {tab === 'accesos' && (
        <div className="scroll">
          <table>
            <thead><tr><th>Fecha</th><th>Usuario</th><th>Evento</th><th>IP</th><th>Navegador</th></tr></thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td>{fechaHora(l.fecha)}</td>
                  <td>{l.usuario}</td>
                  <td>{l.evento}</td>
                  <td>{l.ip}</td>
                  <td>{l.browser.slice(0, 60)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
