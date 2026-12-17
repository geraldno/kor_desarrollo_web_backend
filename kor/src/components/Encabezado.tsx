import { useEffect, useRef, useState } from 'react';
import type { Coleccion, Categoria } from '../types';
import { CATEGORIAS } from '../types';
import type { Vista } from '../App';
import { IconoCarrito, IconoLupa, IconoUsuario } from './Iconos';

interface Props {
  vista: Vista; categoria: Categoria | null; esAdmin: boolean; logueado: boolean; cantCarrito: number; colecciones: Coleccion[];
  menu: boolean; setMenu: (v: boolean) => void; ir: (v: Vista) => void;
  salir: () => void; alternarBusqueda: () => void; abrirCarrito: () => void;
}

/** Botón con lista desplegable; se cierra al hacer clic fuera, con Esc o al elegir. */
function Desplegable({ titulo, activo, children }: { titulo: string; activo: boolean; children: (cerrar: () => void) => React.ReactNode }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => { if (!caja.current?.contains(e.target as Node)) setAbierto(false); };
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') setAbierto(false); };
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', tecla);
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', tecla); };
  }, [abierto]);
  return (
    <div className="desplegable" ref={caja}>
      <button className={activo ? 'on' : ''} aria-expanded={abierto} aria-haspopup="true" onClick={() => setAbierto(!abierto)}>{titulo} ▾</button>
      {abierto && <div className="menu-col">{children(() => setAbierto(false))}</div>}
    </div>
  );
}

export default function Encabezado({ vista, categoria, esAdmin, logueado, cantCarrito, colecciones, menu, setMenu, ir, salir, alternarBusqueda, abrirCarrito }: Props) {
  const activas = colecciones.filter((c) => c.activo);
  const en = (v: Vista) => (vista === v ? 'on' : '');

  return (
    <header className="top">
      <h1 className="marca" onClick={() => ir('archivo')}>{/* <img src="/logo.png" alt="" /> */}<span>kor</span></h1>
      <div className="iconos">
        {!logueado && (
          <button className={`icono ${en('ingresar')}`} onClick={() => ir('ingresar')} aria-label="Ingresar"><IconoUsuario /></button>
        )}
        <button className="icono" data-lupa onClick={alternarBusqueda} aria-label="Buscar"><IconoLupa /></button>
        <button className="icono" onClick={abrirCarrito} aria-label={`Carrito (${cantCarrito})`}>
          <IconoCarrito />{cantCarrito > 0 && <span className="cuenta">{cantCarrito}</span>}
        </button>
      </div>
      <button className="burger" onClick={() => setMenu(!menu)} aria-label="Abrir menú">{menu ? 'Cerrar' : 'Menú'}</button>
      <nav className={menu ? 'open' : ''}>
        <Desplegable titulo="Archive" activo={vista === 'archivo' && categoria !== null}>
          {(cerrar) => (
            <>
              <button className={vista === 'archivo' && !categoria ? 'sel' : ''} onClick={() => { cerrar(); ir('archivo'); }}>Todo Archive</button>
              {CATEGORIAS.map((c) => (
                <a key={c} className={categoria === c ? 'sel' : ''} href={`#/categoria/${encodeURIComponent(c)}`} onClick={() => { cerrar(); setMenu(false); }}>{c}</a>
              ))}
            </>
          )}
        </Desplegable>
        <Desplegable titulo="Colecciones" activo={vista === 'coleccion'}>
          {(cerrar) => (
            <>
              {activas.length === 0 && <p className="muted vacio">Aún no hay colecciones</p>}
              {activas.map((c) => (
                <a key={c.id} href={`#/coleccion/${c.id}`} onClick={() => { cerrar(); setMenu(false); }}>{c.nombre}</a>
              ))}
              {esAdmin && <button className="admin-col" onClick={() => { cerrar(); ir('gestionar'); }}>Administrar colecciones</button>}
            </>
          )}
        </Desplegable>
        {esAdmin && <button className={en('vender')} onClick={() => ir('vender')}>Vender</button>}
        {esAdmin && <button className={en('panel')} onClick={() => ir('panel')}>Panel</button>}
        {logueado && <button onClick={salir}>Salir</button>}
      </nav>
    </header>
  );
}
