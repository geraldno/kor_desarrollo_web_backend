import { useLayoutEffect } from 'react';
import type { Prenda } from '../types';
import { fotosDe } from '../types';
import { urlFoto } from '../config';

// posición del scroll al abrir una prenda, para volver al mismo punto (una por lista)
const guardado: Record<string, number> = {};

/** `restaurar=false` en las rejillas que comparten clave con otra de la misma página (solo una restaura el scroll). */
export default function Rejilla({ prendas, clave, restaurar = true }: { prendas: Prenda[]; clave: string; restaurar?: boolean }) {
  useLayoutEffect(() => {
    if (!restaurar) return;
    window.scrollTo(0, guardado[clave] ?? 0);
    delete guardado[clave];
  }, [clave, restaurar]);

  return (
    <div className="grid">
      {prendas.map((p) => {
        const fotos = fotosDe(p);
        const portada = fotos[0];
        const segunda = fotos[1]; // al pasar el mouse se muestra la segunda foto
        return (
          <a className="card tile" key={p.id} href={`#/prenda/${p.id}`} onClick={() => { guardado[clave] = window.scrollY; }}>
            <div className="foto">
              {portada ? <img className="f1" src={urlFoto(portada)} alt="" loading="lazy" /> : 'foto pendiente'}
              {portada && segunda && <img className="f2" src={urlFoto(segunda)} alt="" loading="lazy" />}
            </div>
            <h3>{p.nombre}</h3>
          </a>
        );
      })}
    </div>
  );
}
