import { useRef, useState } from 'react';
import type { KeyboardEvent, TouchEvent } from 'react';
import { urlFoto } from '../config';

interface Props { fotos: string[]; alt: string; }

/** Carrusel de fotos: flechas, teclado (← →) y deslizar con el dedo. Da la vuelta al llegar al final. */
export default function Carrusel({ fotos, alt }: Props) {
  const [actual, setActual] = useState(0);
  const inicioX = useRef<number | null>(null);
  const total = fotos.length;

  const mover = (paso: number) => setActual((a) => (a + paso + total) % total);

  if (total === 0) {
    return <div className="carrusel"><div className="vacia">foto pendiente</div></div>;
  }

  const alTeclear = (e: KeyboardEvent) => {
    if (total < 2) return;
    if (e.key === 'ArrowLeft') mover(-1);
    if (e.key === 'ArrowRight') mover(1);
  };
  const alTocar = (e: TouchEvent) => { inicioX.current = e.touches[0].clientX; };
  const alSoltar = (e: TouchEvent) => {
    if (inicioX.current === null || total < 2) return;
    const dx = e.changedTouches[0].clientX - inicioX.current;
    inicioX.current = null;
    if (Math.abs(dx) > 40) mover(dx < 0 ? 1 : -1);
  };

  return (
    <div className="carrusel" role="region" aria-roledescription="carrusel" aria-label={`Fotos de ${alt}`}
      onKeyDown={alTeclear} onTouchStart={alTocar} onTouchEnd={alSoltar}>
      <div className="pista" style={{ transform: `translateX(-${actual * 100}%)` }}>
        {fotos.map((src, n) => (
          <div className="diapo" key={`${n}-${src}`} aria-hidden={n !== actual}>
            <img src={urlFoto(src)} alt={`${alt}, foto ${n + 1} de ${total}`} draggable={false} />
          </div>
        ))}
      </div>
      {total > 1 && (
        <>
          <button className="flecha izq" onClick={() => mover(-1)} aria-label="Foto anterior">←</button>
          <button className="flecha der" onClick={() => mover(1)} aria-label="Foto siguiente">→</button>
          <p className="contador" aria-live="polite">{actual + 1} / {total}</p>
        </>
      )}
    </div>
  );
}
