import type { Prenda, Coleccion as Col } from '../types';
import Banner from '../components/Banner';
import Rejilla from '../components/Rejilla';

interface Props { coleccion: Col | undefined; prendas: Prenda[]; cargando: boolean; }

export default function Coleccion({ coleccion, prendas, cargando }: Props) {
  if (!coleccion) return <section className="archivo"><div className="cuerpo-archivo"><p className="muted">{cargando ? 'Cargando...' : 'No encontramos esa colección.'}</p></div></section>;
  const lista = prendas.filter((p) => p.activo && p.coleccionId === coleccion.id);
  return (
    <section className="archivo">
      <Banner colecciones={[coleccion]} portada />
      <div className="cuerpo-archivo">
        <h2 className="tit-col">{coleccion.nombre}</h2>
        <Rejilla prendas={lista} clave={`col${coleccion.id}`} />
        {lista.length === 0 && <p className="muted">Esta colección todavía no tiene prendas.</p>}
      </div>
    </section>
  );
}
