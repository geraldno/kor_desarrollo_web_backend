import { useCallback, useEffect, useRef, useState } from 'react';
import type { Prenda, Coleccion as ColeccionT, Categoria } from './types';
import { CATEGORIAS } from './types';
import { obtenerPrendas } from './api/prendasApi';
import { obtenerColecciones } from './api/coleccionesApi';
import { usuarioGuardado, salir } from './api/authApi';
import type { Usuario } from './api/authApi';
import Archivo from './pages/Archivo';
import Coleccion from './pages/Coleccion';
import GestionColecciones from './pages/GestionColecciones';
import Encabezado from './components/Encabezado';
import Buscador from './components/Buscador';
import PanelCarrito from './components/PanelCarrito';
import DetallePrenda from './pages/DetallePrenda';
import Vender from './pages/Vender';
import Carrito from './pages/Carrito';
import Pago from './pages/Pago';
import Ingresar from './pages/Ingresar';
import Recuperar from './pages/Recuperar';
import Panel from './pages/Panel';

export type Vista = 'archivo' | 'prenda' | 'coleccion' | 'gestionar' | 'vender' | 'carrito' | 'pago' | 'ingresar' | 'recuperar' | 'panel';

// el enlace del correo de recuperación llega como /?token=...
const tokenInicial = new URLSearchParams(window.location.search).get('token');

// cada prenda vive en #/prenda/<id> y cada colección en #/coleccion/<id> (funciona sin configurar el servidor)
type HashLeido = { tipo: 'pago' } | { tipo: 'prenda' | 'coleccion'; id: number } | { tipo: 'categoria'; cat: Categoria };
const leerHash = (): HashLeido | null => {
  const h = window.location.hash;
  if (h === '#/pago') return { tipo: 'pago' };
  const m = h.match(/^#\/(prenda|coleccion)\/(\d+)$/);
  if (m) return { tipo: m[1] as 'prenda' | 'coleccion', id: Number(m[2]) };
  const c = h.match(/^#\/categoria\/([^/]+)$/);
  const cat = c ? CATEGORIAS.find((x) => x === decodeURIComponent(c[1])) : undefined;
  return cat ? { tipo: 'categoria', cat } : null;
};
const hashInicial = leerHash();

export default function App() {
  const [vista, setVista] = useState<Vista>(tokenInicial ? 'recuperar' : hashInicial ? (hashInicial.tipo === 'categoria' ? 'archivo' : hashInicial.tipo) : 'archivo');
  const [prendaId, setPrendaId] = useState<number | null>(hashInicial?.tipo === 'prenda' ? hashInicial.id : null);
  const [coleccionId, setColeccionId] = useState<number | null>(hashInicial?.tipo === 'coleccion' ? hashInicial.id : null);
  const [colecciones, setColecciones] = useState<ColeccionT[]>([]);
  const [coleccionesCargadas, setColeccionesCargadas] = useState(false);
  const [categoria, setCategoria] = useState<Categoria | null>(hashInicial?.tipo === 'categoria' ? hashInicial.cat : null);
  const [origen, setOrigen] = useState<string | null>(null); // lista (#/coleccion/.. o #/categoria/..) desde la que se abrió la prenda
  const [buscando, setBuscando] = useState(false);
  const vistaRef = useRef<Vista>(vista);
  const previaRef = useRef<Vista>('archivo'); // vista en la que estaba antes de abrir el pago
  const navegoRef = useRef(false);            // true si se llegó al pago desde la tienda (hay a dónde volver)
  const coleccionRef = useRef<number | null>(coleccionId);
  vistaRef.current = vista;
  coleccionRef.current = coleccionId;
  const categoriaRef = useRef<Categoria | null>(categoria);
  categoriaRef.current = categoria;
  const [cargado, setCargado] = useState(false);
  const [tokenReset, setTokenReset] = useState<string | null>(tokenInicial);
  const [prendas, setPrendas] = useState<Prenda[]>([]);
  const [carrito, setCarrito] = useState<number[]>([]);
  const [menu, setMenu] = useState(false);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [aviso, setAviso] = useState('');
  const [usuario, setUsuario] = useState<Usuario | null>(usuarioGuardado());
  const esAdmin = usuario?.rol === 'admin';

  const cargar = useCallback(() => {
    obtenerPrendas(esAdmin)
      .then(setPrendas)
      .catch((err) => console.error('Error conectando con el backend:', err))
      .finally(() => setCargado(true));
  }, [esAdmin]);

  useEffect(() => { cargar(); }, [cargar]);

  const cargarColecciones = useCallback(() => {
    obtenerColecciones(esAdmin)
      .then(setColecciones)
      .catch(() => setColecciones([])) // sin colecciones (o backend antiguo): la tienda sigue funcionando
      .finally(() => setColeccionesCargadas(true));
  }, [esAdmin]);

  useEffect(() => { cargarColecciones(); }, [cargarColecciones]);

  // abrir una prenda o colección (clic o enlace directo) y los botones atrás/adelante del navegador
  useEffect(() => {
    const alCambiarHash = () => {
      const h = leerHash();
      const veniaDelPago = vistaRef.current === 'pago';
      setMenu(false); setBuscando(false); setCarritoAbierto(veniaDelPago && h?.tipo !== 'pago'); // al volver del pago se reabre el carrito
      if (h?.tipo === 'pago') {
        setVista('pago');
      } else if (h?.tipo === 'prenda') {
        const desde = vistaRef.current;
        setOrigen((previo) => desde === 'coleccion' ? `#/coleccion/${coleccionRef.current}`
          : desde === 'archivo' && categoriaRef.current ? `#/categoria/${encodeURIComponent(categoriaRef.current)}`
          : desde === 'prenda' ? previo : null);
        setPrendaId(h.id); setVista('prenda');
      } else if (h?.tipo === 'coleccion') {
        setOrigen(null); setColeccionId(h.id); setVista('coleccion');
      } else if (h?.tipo === 'categoria') {
        setOrigen(null); setCategoria(h.cat); setVista('archivo');
      } else { setCategoria(null); setVista((v) => (v === 'pago' ? previaRef.current : v === 'prenda' || v === 'coleccion' ? 'archivo' : v)); }
    };
    window.addEventListener('hashchange', alCambiarHash);
    return () => window.removeEventListener('hashchange', alCambiarHash);
  }, []);

  useEffect(() => {
    const vencida = () => { setUsuario(null); setAviso('Tu sesión venció. Vuelve a ingresar.'); setVista('ingresar'); };
    window.addEventListener('sesion-vencida', vencida);
    return () => window.removeEventListener('sesion-vencida', vencida);
  }, []);

  // título de la pestaña: "Kor" en general y "Kor <prenda>" / "Kor <colección>" al abrirlas
  const prendaAbierta = prendas.find((p) => p.id === prendaId && p.activo);
  const coleccionAbierta = colecciones.find((c) => c.id === coleccionId && (c.activo || esAdmin));
  const tituloPestana = vista === 'prenda' && prendaAbierta ? `Kor ${prendaAbierta.nombre}`
    : vista === 'coleccion' && coleccionAbierta ? `Kor ${coleccionAbierta.nombre}` : vista === 'pago' ? 'Kor Pago' : 'Kor';
  useEffect(() => { document.title = tituloPestana; }, [tituloPestana]);

  const ir = (v: Vista) => {
    // al salir de la página de una prenda o colección se limpia el #/... de la URL
    if (window.location.hash) window.history.pushState(null, '', window.location.pathname + window.location.search);
    setVista(v); setCategoria(null); setMenu(false); setBuscando(false); setCarritoAbierto(false); setAviso('');
  };
  // al agregar se abre la pestaña del carrito; +, − y borrar la editan sin salir de la página
  const agregar = (id: number) => { setCarrito([...carrito, id]); setCarritoAbierto(true); setBuscando(false); };
  const verificar = () => {
    previaRef.current = vista === 'pago' ? 'archivo' : vista;
    navegoRef.current = true;
    setCarritoAbierto(false);
    window.location.hash = '#/pago';
  };
  const volverDelPago = () => {
    if (navegoRef.current) window.history.back();
    else ir('archivo');
  };
  const sumar = (id: number) => setCarrito([...carrito, id]);
  const restar = (id: number) => { const i = carrito.lastIndexOf(id); if (i >= 0) setCarrito(carrito.filter((_, n) => n !== i)); };
  const borrarDelCarrito = (id: number) => setCarrito(carrito.filter((c) => c !== id));
  const cerrarSesion = async () => { await salir(); setUsuario(null); ir('archivo'); };
  const terminarRecuperacion = () => {
    window.history.replaceState(null, '', window.location.pathname);
    setTokenReset(null);
    ir('ingresar');
  };

  // la ficha numerada es solo de Archive: prendas sin colección o de la colección llamada Archive/Archivo
  const colDePrenda = colecciones.find((c) => c.id === prendaAbierta?.coleccionId);
  const mostrarFicha = !!prendaAbierta && (!colDePrenda || /^archiv[eo]$/i.test(colDePrenda.nombre.trim()));
  // migas de la prenda: la colección o categoría desde la que se abrió (o, por defecto, su categoría)
  const migasPrenda = (() => {
    if (origen?.startsWith('#/coleccion/')) {
      const col = colecciones.find((c) => `#/coleccion/${c.id}` === origen);
      if (col) return [{ texto: col.nombre, href: origen }];
    }
    const cat = origen?.startsWith('#/categoria/') ? decodeURIComponent(origen.slice('#/categoria/'.length)) : prendaAbierta?.categoria;
    return cat ? [{ texto: cat, href: `#/categoria/${encodeURIComponent(cat)}` }] : [];
  })();

  if (vista === 'pago') {
    return (
      <Pago prendas={prendas} carrito={carrito} usuario={usuario} volver={volverDelPago} irHome={() => ir('archivo')}
        irIngresar={() => ir('ingresar')} vaciar={() => setCarrito([])} recargar={cargar} />
    );
  }

  return (
    <>
      <div className="cabecera">
        <Encabezado vista={vista} categoria={categoria} esAdmin={esAdmin} logueado={!!usuario} cantCarrito={carrito.length} colecciones={colecciones}
          menu={menu} setMenu={setMenu} ir={ir} salir={cerrarSesion} alternarBusqueda={() => { setCarritoAbierto(false); setBuscando((b) => !b); }}
          abrirCarrito={() => { setBuscando(false); setCarritoAbierto((a) => !a); }} />
        {buscando && <Buscador prendas={prendas} colecciones={colecciones} cerrar={() => setBuscando(false)} />}
      </div>
      <PanelCarrito abierto={carritoAbierto} cerrar={() => setCarritoAbierto(false)} prendas={prendas} carrito={carrito}
        mas={sumar} menos={restar} borrar={borrarDelCarrito} verificar={verificar} />
      <main>
        {aviso && <p className="aviso">{aviso}</p>}
        {vista === 'archivo' && <Archivo prendas={prendas} colecciones={colecciones} categoria={categoria} />}
        {vista === 'coleccion' && <Coleccion coleccion={coleccionAbierta} prendas={prendas} cargando={!coleccionesCargadas} />}
        {vista === 'prenda' && (
          <DetallePrenda prenda={prendaAbierta} cargando={!cargado}
            enCarrito={carrito.filter((c) => c === prendaId).length} agregar={agregar}
            migas={migasPrenda} irHome={() => ir('archivo')}
            mostrarFicha={mostrarFicha} />
        )}
        {vista === 'vender' && esAdmin && <Vender prendas={prendas} setPrendas={setPrendas} colecciones={colecciones} />}
        {vista === 'gestionar' && esAdmin && <GestionColecciones colecciones={colecciones} recargar={cargarColecciones} />}
        {vista === 'panel' && esAdmin && <Panel />}
        {vista === 'carrito' && (
          <Carrito prendas={prendas} carrito={carrito} usuario={usuario}
            quitar={(id) => setCarrito(carrito.filter((c) => c !== id))} vaciar={() => setCarrito([])}
            recargar={cargar} irIngresar={() => ir('ingresar')} />
        )}
        {vista === 'ingresar' && <Ingresar alIngresar={(u) => { setUsuario(u); ir('archivo'); }} alRecuperar={() => ir('recuperar')} />}
        {vista === 'recuperar' && <Recuperar token={tokenReset} alTerminar={terminarRecuperacion} />}
      </main>
      <footer>Archivo personal de ropa</footer>
    </>
  );
}
