import { useEffect, useMemo, useRef, useState } from 'react';
import type { Prenda, Coleccion } from '../types';
import { fotosDe } from '../types';
import { urlFoto } from '../config';
import { normalizar } from '../busqueda';

interface Props { prendas: Prenda[]; colecciones: Coleccion[]; cerrar: () => void; }

export default function Buscador({ prendas, colecciones, cerrar }: Props) {
  const [q, setQ] = useState('');
  const caja = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLInputElement>(null);

  useEffect(() => { campo.current?.focus(); }, []);
  useEffect(() => {
    const fuera = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (caja.current?.contains(t) || t.closest('[data-lupa]')) return;
      cerrar();
    };
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') cerrar(); };
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', tecla);
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', tecla); };
  }, [cerrar]);

  const t = normalizar(q);
  const { ps, cs } = useMemo(() => ({
    ps: t ? prendas.filter((p) => p.activo && normalizar(p.nombre).includes(t)).slice(0, 8) : [],
    cs: t ? colecciones.filter((c) => c.activo && normalizar(c.nombre).includes(t)).slice(0, 5) : [],
  }), [t, prendas, colecciones]);

  const ir = (hash: string) => { window.location.hash = hash; cerrar(); };
  const primero = ps[0] ? `#/prenda/${ps[0].id}` : cs[0] ? `#/coleccion/${cs[0].id}` : null;

  return (
    <div className="buscador" ref={caja} role="search">
      <input ref={campo} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar prendas o colecciones"
        aria-label="Buscar" onKeyDown={(e) => { if (e.key === 'Enter' && primero) ir(primero); }} />
      {t && (
        <div className="resultados">
          {cs.length > 0 && <p className="grupo">Colecciones</p>}
          {cs.map((c) => (
            <a key={`c${c.id}`} href={`#/coleccion/${c.id}`} onClick={cerrar} className="res">
              {c.banner ? <img src={urlFoto(c.banner)} alt="" /> : <span className="mini" />}
              <span>{c.nombre}</span>
            </a>
          ))}
          {ps.length > 0 && <p className="grupo">Prendas</p>}
          {ps.map((p) => {
            const f = fotosDe(p)[0];
            return (
              <a key={`p${p.id}`} href={`#/prenda/${p.id}`} onClick={cerrar} className="res">
                {f ? <img src={urlFoto(f)} alt="" /> : <span className="mini" />}
                <span>{p.nombre}</span>
                <span className="precio">Bs {p.precio}</span>
              </a>
            );
          })}
          {ps.length === 0 && cs.length === 0 && <p className="muted vacio">Sin resultados</p>}
        </div>
      )}
    </div>
  );
}
