import type { Prenda, Coleccion, Categoria } from '../types';
import Banner from '../components/Banner';
import Rejilla from '../components/Rejilla';

interface Props { prendas: Prenda[]; colecciones: Coleccion[]; categoria: Categoria | null; }

export default function Archivo({ prendas, colecciones, categoria }: Props) {
  const visibles = prendas.filter((p) => p.activo && (!categoria || p.categoria === categoria));
  // "Archive" (las prendas sin colección, o la colección de ese nombre) va primero; las demás siguen en su orden. Las colecciones vacías no se muestran.
  const esArchive = (nombre: string) => /^archiv[eo]$/i.test(nombre.trim());
  const activas = colecciones.filter((c) => c.activo);
  const ordenadas = [...activas.filter((c) => esArchive(c.nombre)), ...activas.filter((c) => !esArchive(c.nombre))];
  const grupos = ordenadas.map((c) => ({ id: c.id, nombre: c.nombre, lista: visibles.filter((p) => p.coleccionId === c.id) }));
  const sueltas = visibles.filter((p) => !activas.some((c) => c.id === p.coleccionId));
  // las prendas sin colección forman "Archive"; si ya existe una colección con ese nombre, se suman a ella
  const propia = grupos.find((g) => esArchive(g.nombre));
  if (propia) propia.lista = [...sueltas, ...propia.lista];
  else if (sueltas.length > 0) grupos.unshift({ id: -1, nombre: 'Archive', lista: sueltas });
  const conPrendas = grupos.filter((g) => g.lista.length > 0);
  return (
    <section className="archivo">
      {!categoria && <Banner colecciones={colecciones} portada />}
      <div className="cuerpo-archivo">
        {categoria && <h2 className="tit-col">{categoria}</h2>}
        {categoria ? (
          <Rejilla prendas={visibles} clave={`archivo-${categoria}`} />
        ) : (
          // portada: una sección por colección (Archive primero), con sus prendas debajo
          conPrendas.map((g, k) => (
            <div className="seccion-cat" key={g.id}>
              <h2 className="tit-cat">{g.nombre}</h2>
              <Rejilla prendas={g.lista} clave="archivo-todo" restaurar={k === 0} />
            </div>
          ))
        )}
        {visibles.length === 0 && <p className="muted">{categoria ? `Todavía no hay prendas en ${categoria}.` : 'Todavía no hay prendas publicadas.'}</p>}
      </div>
    </section>
  );
}
