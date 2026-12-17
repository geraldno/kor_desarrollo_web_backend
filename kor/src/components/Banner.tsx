import { useEffect, useState } from 'react';
import type { Coleccion } from '../types';
import { urlFoto } from '../config';

const CADA_MS = 4000;

/** Carrusel de portada: cambia solo cada 4 s (al elegir un punto, la cuenta de 4 s vuelve a empezar). */
export default function Banner({ colecciones, fijo = false, portada = false }: { colecciones: Coleccion[]; fijo?: boolean; portada?: boolean }) {
  const items = colecciones.filter((c) => c.activo && c.banner);
  const [i, setI] = useState(0);
  const n = items.length;
  const actual = n ? i % n : 0;

  useEffect(() => {
    if (n < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), CADA_MS);
    return () => clearInterval(t);
  }, [n, actual]);

  if (n === 0) return null;
  const puntos = (
    <div className="puntos">
      {items.map((c, k) => (
        <button key={c.id} className={k === actual ? 'on' : ''} onClick={() => setI(k)} aria-label={`Ver ${c.nombre}`} />
      ))}
    </div>
  );
  const banner = (
    <div className={`banner${fijo ? ' fijo' : ''}${portada ? ' portada' : ''}`}>
      {items.map((c, k) => (
        <a key={c.id} className={`slide${k === actual ? ' on' : ''}`} href={`#/coleccion/${c.id}`} tabIndex={k === actual ? 0 : -1} aria-hidden={k !== actual}>
          <img src={urlFoto(c.banner as string)} alt={c.nombre} />
        </a>
      ))}
      {n > 1 && !portada && puntos}
    </div>
  );
  // en la portada los puntos van debajo de la imagen, en su propia franja
  if (!portada) return banner;
  return <>{banner}{n > 1 && <div className="franja-puntos">{puntos}</div>}</>;
}
