import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { CATEGORIAS } from '../types';
import { fotosDe } from '../types';
import type { Prenda, Categoria, Coleccion } from '../types';
import { crearPrenda, editarPrenda, actualizarEstadoPrenda, subirFotos } from '../api/prendasApi';
import type { DatosPrenda } from '../api/prendasApi';
import { reducirFoto } from '../fotos';
import { urlFoto } from '../config';

const MAX_FOTOS = 10;

interface Props { prendas: Prenda[]; setPrendas: (p: Prenda[]) => void; colecciones: Coleccion[]; }

const vacio = {
  nombre: '', categoria: CATEGORIAS[0] as Categoria,
  estado: 'Usado' as Prenda['estado'], precio: '', stock: '', descripcion: '',
};

export default function Vender({ prendas, setPrendas, colecciones }: Props) {
  const [f, setF] = useState(vacio);
  const [fotos, setFotos] = useState<string[]>([]); // rutas de las fotos; la primera es la portada
  const [coleccionId, setColeccionId] = useState(''); // '' = sin colección
  const [subiendo, setSubiendo] = useState(false);
  const [editando, setEditando] = useState<number | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');

  const campo = (k: keyof typeof vacio, titulo: string, tipo = 'text') => (
    <label>
      {titulo}
      <input type={tipo} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
      {err[k] && <span className="error">{err[k]}</span>}
    </label>
  );

  const empezarEdicion = (p: Prenda) => {
    setEditando(p.id);
    setF({ nombre: p.nombre, categoria: p.categoria, estado: p.estado, precio: String(p.precio), stock: String(p.stock ?? 0), descripcion: p.descripcion });
    setFotos(fotosDe(p));
    setColeccionId(p.coleccionId ? String(p.coleccionId) : '');
    setErr({});
    setMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelar = () => { setEditando(null); setF(vacio); setFotos([]); setColeccionId(''); setErr({}); };

  const elegirFotos = async (ev: ChangeEvent<HTMLInputElement>) => {
    const elegidas = Array.from(ev.target.files ?? []).slice(0, MAX_FOTOS - fotos.length);
    ev.target.value = ''; // permite volver a elegir el mismo archivo
    if (!elegidas.length) return;
    setSubiendo(true);
    setErr((x) => ({ ...x, fotos: '' }));
    try {
      const rutas = await subirFotos(await Promise.all(elegidas.map((x) => reducirFoto(x))));
      setFotos((actuales) => [...actuales, ...rutas]);
    } catch (error) {
      setErr((x) => ({ ...x, fotos: error instanceof Error ? error.message : 'No se pudieron subir las fotos.' }));
    } finally {
      setSubiendo(false);
    }
  };
  const quitarFoto = (i: number) => setFotos(fotos.filter((_, n) => n !== i));
  const moverFoto = (i: number, paso: number) => {
    const j = i + paso;
    if (j < 0 || j >= fotos.length) return;
    const copia = [...fotos];
    [copia[i], copia[j]] = [copia[j], copia[i]];
    setFotos(copia);
  };

  const guardar = async (ev: FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (f.nombre.trim().length < 3) e.nombre = 'Escribe al menos 3 caracteres.';
    if (!/^\d+(\.\d{1,2})?$/.test(f.precio) || Number(f.precio) <= 0) e.precio = 'El precio debe ser mayor a 0, con hasta 2 decimales.';
    if (!/^\d+$/.test(f.stock) || Number(f.stock) > 100000) e.stock = 'Escribe el stock: un número entero de 0 o más.';
    if (f.descripcion.trim().length < 10) e.descripcion = 'Describe la prenda en al menos 10 caracteres.';
    if (subiendo) e.fotos = 'Espera a que terminen de subirse las fotos.';
    setErr(e);
    setMsg('');
    if (Object.keys(e).length) return;

    const datos: DatosPrenda = {
      nombre: f.nombre.trim(), categoria: f.categoria, estado: f.estado,
      precio: Number(f.precio), stock: Number(f.stock), descripcion: f.descripcion.trim(),
      fotos, // la primera es la portada
      coleccionId: coleccionId === '' ? null : Number(coleccionId),
    };
    try {
      if (editando === null) {
        const creada = await crearPrenda(datos);
        setPrendas([creada, ...prendas]);
        setMsg('Prenda publicada.');
      } else {
        const actualizada = await editarPrenda(editando, datos);
        setPrendas(prendas.map((p) => (p.id === editando ? actualizada : p)));
        setMsg('Cambios guardados.');
      }
      setF(vacio);
      setFotos([]);
      setColeccionId('');
      setEditando(null);
    } catch (error) {
      setErr({ general: error instanceof Error ? error.message : 'Error al guardar en el servidor.' });
    }
  };

  const cambiarEstado = async (id: number, activo: boolean) => {
    try {
      const actualizada = await actualizarEstadoPrenda(id, activo);
      setPrendas(prendas.map((p) => (p.id === id ? actualizada : p)));
    } catch (error) {
      setErr({ general: error instanceof Error ? error.message : 'No se pudo actualizar el estado.' });
    }
  };

  return (
    <section>
      <h2>{editando === null ? 'Vender una prenda' : `Editar la ficha ${String(editando).padStart(3, '0')}`}</h2>
      <form onSubmit={guardar} noValidate>
        {campo('nombre', 'Nombre')}
        <label>
          Categoría
          <select value={f.categoria} onChange={(e) => setF({ ...f, categoria: e.target.value as Categoria })}>
            {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>
          Estado
          <select value={f.estado} onChange={(e) => setF({ ...f, estado: e.target.value as Prenda['estado'] })}>
            <option>Usado</option>
            <option>Nuevo</option>
          </select>
        </label>
        {campo('precio', 'Precio', 'number')}
        {campo('stock', 'Stock (unidades disponibles)', 'number')}
        <label>
          Colección
          <select value={coleccionId} onChange={(e) => setColeccionId(e.target.value)}>
            <option value="">Archive</option>
            {colecciones.map((c) => <option key={c.id} value={c.id}>{c.nombre}{c.activo ? '' : ' (oculta)'}</option>)}
          </select>
        </label>
        <div className="fotos-campo">
          
          {fotos.length > 0 && (
            <ul className="miniaturas">
              {fotos.map((src, i) => (
                <li key={src}>
                  <img src={urlFoto(src)} alt={`Foto ${i + 1}`} />
                  {i === 0 && <span className="portada">Portada</span>}
                  <div className="acciones">
                    <button type="button" onClick={() => moverFoto(i, -1)} disabled={i === 0} aria-label={`Mover la foto ${i + 1} a la izquierda`}>←</button>
                    <button type="button" onClick={() => moverFoto(i, 1)} disabled={i === fotos.length - 1} aria-label={`Mover la foto ${i + 1} a la derecha`}>→</button>
                    <button type="button" onClick={() => quitarFoto(i)} aria-label={`Quitar la foto ${i + 1}`}>×</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <label className="subir">
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,.avif" multiple disabled={subiendo || fotos.length >= MAX_FOTOS} onChange={elegirFotos} />
            <span>{subiendo ? 'Subiendo...' : fotos.length >= MAX_FOTOS ? 'Máximo de fotos alcanzado' : fotos.length ? 'Agregar más fotos' : 'Elegir fotos'}</span>
          </label>
          {err.fotos && <span className="error">{err.fotos}</span>}
        </div>
        <label>
          Descripción
          <textarea rows={3} value={f.descripcion} onChange={(e) => setF({ ...f, descripcion: e.target.value })} />
          {err.descripcion && <span className="error">{err.descripcion}</span>}
        </label>
        {err.general && <p className="error">{err.general}</p>}
        <button type="submit" disabled={subiendo}>{editando === null ? 'Publicar prenda' : 'Guardar cambios'}</button>
        {editando !== null && <button type="button" onClick={cancelar}>Cancelar edición</button>}
        {msg && <p>{msg}</p>}
      </form>

      <h2 style={{ marginTop: '2.5rem' }}>Mis publicaciones</h2>
      <div className="scroll">
        <table>
          <thead><tr><th>Ficha</th><th>Nombre</th><th>Estado</th><th>Stock</th><th></th></tr></thead>
          <tbody>
            {prendas.map((p) => (
              <tr key={p.id}>
                <td>{String(p.id).padStart(3, '0')}</td>
                <td>{p.nombre}</td>
                <td>{(p.stock ?? 0) <= 0 ? 'Sold out' : p.activo ? 'Publicada' : 'Eliminada'}</td>
                <td>{p.stock ?? 0}</td>
                <td>
                  <button onClick={() => empezarEdicion(p)}>Editar</button>{' '}
                  <button onClick={() => cambiarEstado(p.id, !p.activo)}>{p.activo ? 'Eliminar' : 'Restaurar'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
