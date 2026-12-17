import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import type { Coleccion } from '../types';
import { crearColeccion, editarColeccion } from '../api/coleccionesApi';
import { subirFotos } from '../api/prendasApi';
import { reducirFoto } from '../fotos';
import { urlFoto } from '../config';

interface Props { colecciones: Coleccion[]; recargar: () => void; }

export default function GestionColecciones({ colecciones, recargar }: Props) {
  const [nombre, setNombre] = useState('');
  const [banner, setBanner] = useState<string | null>(null);
  const [editando, setEditando] = useState<number | null>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const limpiar = () => { setNombre(''); setBanner(null); setEditando(null); setErr(''); };

  const elegir = async (ev: ChangeEvent<HTMLInputElement>) => {
    const archivo = ev.target.files?.[0];
    ev.target.value = '';
    if (!archivo) return;
    setSubiendo(true); setErr('');
    try {
      const [ruta] = await subirFotos([await reducirFoto(archivo, 2000)]);
      setBanner(ruta);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'No se pudo subir la imagen.');
    } finally { setSubiendo(false); }
  };

  const guardar = async (ev: FormEvent) => {
    ev.preventDefault();
    setErr(''); setMsg('');
    const n = nombre.trim();
    if (n.length < 2) { setErr('El nombre debe tener al menos 2 letras.'); return; }
    try {
      if (editando !== null) await editarColeccion(editando, { nombre: n, banner });
      else await crearColeccion({ nombre: n, banner });
      setMsg(editando !== null ? 'Colección actualizada.' : 'Colección creada.');
      limpiar();
      recargar();
    } catch (e) { setErr(e instanceof Error ? e.message : 'No se pudo guardar.'); }
  };

  const alternar = async (c: Coleccion) => {
    try { await editarColeccion(c.id, { activo: !c.activo }); recargar(); }
    catch (e) { setErr(e instanceof Error ? e.message : 'No se pudo cambiar el estado.'); }
  };

  return (
    <section>
      <h2>Colecciones</h2>
      <p className="muted">Cada colección con banner aparece en el carrusel de la portada. Imagen horizontal recomendada: unos 1600×500 px.</p>

      <form className="form" onSubmit={guardar}>
        <label>
          Nombre de la colección
          <input value={nombre} maxLength={80} onChange={(e) => setNombre(e.target.value)} />
        </label>
        <label>
          Banner
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,.avif" onChange={elegir} disabled={subiendo} />
        </label>
        {subiendo && <p className="muted">Subiendo imagen...</p>}
        {banner && (
          <div className="banner fijo vista-previa">
            <div className="slide on"><img src={urlFoto(banner)} alt="Banner" /></div>
            <button type="button" className="quitar-banner" onClick={() => setBanner(null)}>Quitar</button>
          </div>
        )}
        {err && <span className="error">{err}</span>}
        {msg && <p className="aviso">{msg}</p>}
        <div>
          <button type="submit" disabled={subiendo}>{editando !== null ? 'Guardar cambios' : 'Crear colección'}</button>{' '}
          {editando !== null && <button type="button" onClick={limpiar}>Cancelar</button>}
        </div>
      </form>

      <div className="scroll">
        <table>
          <thead><tr><th>Banner</th><th>Nombre</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            {colecciones.map((c) => (
              <tr key={c.id}>
                <td>{c.banner ? <img className="mini-banner" src={urlFoto(c.banner)} alt="" /> : <span className="muted">sin banner</span>}</td>
                <td>{c.nombre}</td>
                <td>{c.activo ? 'Visible' : 'Oculta'}</td>
                <td>
                  <button onClick={() => { setEditando(c.id); setNombre(c.nombre); setBanner(c.banner ?? null); setMsg(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Editar</button>{' '}
                  <button onClick={() => alternar(c)}>{c.activo ? 'Ocultar' : 'Mostrar'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {colecciones.length === 0 && <p className="muted">Todavía no hay colecciones.</p>}
      </div>
    </section>
  );
}
