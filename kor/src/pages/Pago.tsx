import { useEffect, useState } from 'react';
import type { Prenda } from '../types';
import { fotosDe } from '../types';
import type { Usuario } from '../api/authApi';
import { crearPedido } from '../api/pedidosApi';
import { urlFoto } from '../config';
import { IconoBolsa } from '../components/Iconos';

interface Props {
  prendas: Prenda[];
  carrito: number[];
  usuario: Usuario | null;
  volver: () => void;      // regresa a la página anterior (donde estaba el carrito)
  irHome: () => void;
  irIngresar: () => void;
  vaciar: () => void;
  recargar: () => void;
}

const DEPARTAMENTOS = ['La Paz', 'Santa Cruz', 'Cochabamba', 'Oruro', 'Potosí', 'Chuquisaca', 'Tarija', 'Beni', 'Pando'];
const PAISES = ['Bolivia', 'Argentina', 'Chile', 'Perú', 'Brasil', 'Paraguay', 'Uruguay', 'Estados Unidos', 'España', 'Otro'];

type Metodo = 'tarjeta' | 'apple' | 'paypal' | 'alipay' | 'cripto' | 'wechat';

/** Campo con etiqueta flotante: la etiqueta se achica hacia arriba cuando hay texto. */
function Campo({ id, etiqueta, valor, cambiar, tipo = 'text', error, icono }: {
  id: string; etiqueta: string; valor: string; cambiar: (v: string) => void; tipo?: string; error?: string; icono?: string;
}) {
  return (
    <div className="pg-campo">
      <div className={`pg-caja${error ? ' con-error' : ''}`}>
        <input id={id} type={tipo} value={valor} placeholder=" " onChange={(e) => cambiar(e.target.value)} aria-invalid={!!error} />
        <label htmlFor={id}>{etiqueta}</label>
        {icono && <span className="pg-icono" aria-hidden="true">{icono}</span>}
      </div>
      {error && <span className="pg-error">{error}</span>}
    </div>
  );
}

function Selector({ id, etiqueta, valor, cambiar, opciones, vacio }: {
  id: string; etiqueta: string; valor: string; cambiar: (v: string) => void; opciones: string[]; vacio?: string;
}) {
  return (
    <div className="pg-campo">
      <div className="pg-caja pg-select">
        <select id={id} value={valor} onChange={(e) => cambiar(e.target.value)} className={valor === '' ? 'vacio' : ''}>
          {vacio !== undefined && <option value="">{vacio}</option>}
          {opciones.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <label htmlFor={id}>{etiqueta}</label>
      </div>
    </div>
  );
}

export default function Pago({ prendas, carrito, usuario, volver, irHome, irIngresar, vaciar, recargar }: Props) {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const [f, setF] = useState({
    correo: usuario?.email ?? '', novedades: true, pais: 'Bolivia', nombre: '', apellido: '', direccion: '', depto: '',
    ciudad: '', departamento: '', postal: '', telefono: '', sms: false,
  });
  const [metodo, setMetodo] = useState<Metodo>('tarjeta');
  const [tarjeta, setTarjeta] = useState({ numero: '', vence: '', codigo: '', titular: '', igual: true });
  const [codigo, setCodigo] = useState('');
  const [errCodigo, setErrCodigo] = useState('');
  const [err, setErr] = useState<Record<string, string>>({});
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [pedido, setPedido] = useState<{ id: number; total: number } | null>(null);

  const poner = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  // una fila por prenda, con las unidades elegidas (nunca más que el stock)
  const items = prendas
    .filter((p) => p.activo && (p.stock ?? 0) > 0 && carrito.includes(p.id))
    .map((p) => ({ p, cant: Math.min(carrito.filter((c) => c === p.id).length, p.stock ?? 0) }));
  const unidades = items.reduce((s, { cant }) => s + cant, 0);
  const subtotal = items.reduce((s, { p, cant }) => s + p.precio * cant, 0);
  const direccionLista = f.direccion.trim() !== '' && f.ciudad.trim() !== '';

  const pagar = async (simulada = false) => {
    const e: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(f.correo.trim())) e.correo = 'Ingresa un correo válido';
    if (!f.nombre.trim()) e.nombre = 'Ingresa tu nombre';
    if (!f.apellido.trim()) e.apellido = 'Ingresa tu apellido';
    if (!f.direccion.trim()) e.direccion = 'Ingresa tu dirección';
    if (!f.ciudad.trim()) e.ciudad = 'Ingresa tu ciudad';
    if (!f.departamento) e.departamento = 'Selecciona un departamento';
    if (!f.telefono.trim()) e.telefono = 'Ingresa un teléfono de contacto';
    // "Pagar ahorita": compra simulada, no exige llenar los datos del formulario
    if (simulada) for (const k of Object.keys(e)) delete e[k];
    setErr(e);
    setAviso('');
    if (Object.keys(e).length) { document.querySelector('.con-error, .pg-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    if (!usuario) { setAviso('Para completar tu pedido necesitas iniciar sesión.'); return; }
    setEnviando(true);
    try {
      // el cobro todavía es simulado: solo se registra el pedido (los datos de la tarjeta no se envían a ningún lado)
      const p = await crearPedido(items.flatMap(({ p, cant }) => Array<number>(cant).fill(p.id)));
      vaciar();
      setPedido({ id: p.id, total: p.total });
      window.scrollTo(0, 0);
    } catch (x) {
      setAviso(x instanceof Error ? x.message : 'No se pudo completar el pedido.');
    } finally {
      setEnviando(false);
      recargar();
    }
  };

  const metodos: { id: Metodo; nombre: string; marca: React.ReactNode }[] = [
    { id: 'apple', nombre: 'Apple Pay', marca: <span className="pg-marca apple"> Pay</span> },
    { id: 'paypal', nombre: 'PayPal', marca: <span className="pg-marca paypal"><i>Pay</i>Pal</span> },
    { id: 'alipay', nombre: 'Alipay', marca: <span className="pg-marca alipay">Alipay</span> },
    { id: 'cripto', nombre: 'Cripto: USDC', marca: <span className="pg-marca usdc">$</span> },
    { id: 'wechat', nombre: 'WeChat Pay', marca: <span className="pg-marca wechat">●</span> },
  ];

  return (
    <div className="checkout">
      <header className="pg-cabecera">
        <div className="pg-col izq">
          <div className="pg-in"><h1 className="marca" onClick={irHome} role="link" tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter') irHome(); }}>{/* <img src="/logo.png" alt="" /> */}<span>kor</span></h1></div>
        </div>
        <div className="pg-col der">
          <div className="pg-in pg-bolsa">
            <button className="pg-volver" onClick={volver} aria-label="Volver a la página anterior" title="Volver"><IconoBolsa /></button>
          </div>
        </div>
      </header>

      <div className="pg-cuerpo">
        <div className="pg-col izq">
          <div className="pg-in">
            {pedido ? (
              <div className="pg-listo">
                <h2>¡Gracias por tu compra!</h2>
                <p>Tu pedido <strong>{String(pedido.id).padStart(4, '0')}</strong> por <strong>Bs {pedido.total}</strong> quedó registrado.</p>
                <p className="pg-suave">Nos pondremos en contacto contigo para coordinar la entrega.</p>
                <button className="pg-pagar" onClick={irHome}>Seguir comprando</button>
              </div>
            ) : items.length === 0 ? (
              <div className="pg-listo">
                <h2>Tu carrito está vacío</h2>
                <p className="pg-suave">Agrega prendas desde el archivo para continuar.</p>
                <button className="pg-pagar" onClick={irHome}>Ir a la tienda</button>
              </div>
            ) : (
              <form noValidate onSubmit={(ev) => { ev.preventDefault(); pagar(); }}>
                <h2 className="pg-titulo">Contacto</h2>
                {!usuario && <button type="button" className="pg-enlace pg-ingresar" onClick={irIngresar}>Ingresar</button>}
                <Campo id="correo" etiqueta="Correo electrónico" tipo="email" valor={f.correo} cambiar={poner('correo')} error={err.correo} icono="?" />
                <label className="pg-check"><input type="checkbox" checked={f.novedades} onChange={(e) => setF({ ...f, novedades: e.target.checked })} />Enviarme novedades y ofertas por correo</label>

                <h2 className="pg-titulo">Entrega</h2>
                <Selector id="pais" etiqueta="País/Región" valor={f.pais} cambiar={poner('pais')} opciones={PAISES} />
                <div className="pg-fila">
                  <Campo id="nombre" etiqueta="Nombre" valor={f.nombre} cambiar={poner('nombre')} error={err.nombre} />
                  <Campo id="apellido" etiqueta="Apellido" valor={f.apellido} cambiar={poner('apellido')} error={err.apellido} />
                </div>
                <Campo id="direccion" etiqueta="Dirección" valor={f.direccion} cambiar={poner('direccion')} error={err.direccion} />
                <Campo id="depto" etiqueta="Apartamento, local, etc. (opcional)" valor={f.depto} cambiar={poner('depto')} />
                <div className="pg-fila tres">
                  <Campo id="ciudad" etiqueta="Ciudad" valor={f.ciudad} cambiar={poner('ciudad')} error={err.ciudad} />
                  <div className="pg-campo">
                    <div className={`pg-caja pg-select${err.departamento ? ' con-error' : ''}`}>
                      <select id="departamento" value={f.departamento} onChange={(e) => poner('departamento')(e.target.value)} className={f.departamento === '' ? 'vacio' : ''}>
                        <option value="">Departamento</option>
                        {DEPARTAMENTOS.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                      <label htmlFor="departamento">Departamento</label>
                    </div>
                    {err.departamento && <span className="pg-error">{err.departamento}</span>}
                  </div>
                  <Campo id="postal" etiqueta="Cód. postal" valor={f.postal} cambiar={poner('postal')} />
                </div>
                <Campo id="telefono" etiqueta="Teléfono" tipo="tel" valor={f.telefono} cambiar={poner('telefono')} error={err.telefono} icono="?" />
                <label className="pg-check"><input type="checkbox" checked={f.sms} onChange={(e) => setF({ ...f, sms: e.target.checked })} />Enviarme novedades y ofertas por mensaje de texto</label>

                <h3 className="pg-sub">Método de envío</h3>
                {direccionLista ? (
                  <label className="pg-envio"><input type="radio" checked readOnly /><span>Envío a coordinar con la tienda</span><strong>Gratis</strong></label>
                ) : (
                  <div className="pg-aviso-gris">Ingresa tu dirección de envío para ver los métodos de envío disponibles.</div>
                )}

                <h2 className="pg-titulo">Pago</h2>
                <p className="pg-suave pg-seguro">Todas las transacciones son seguras y están cifradas.</p>
                <div className="pg-metodos" role="radiogroup" aria-label="Método de pago">
                  <div className={`pg-metodo${metodo === 'tarjeta' ? ' on' : ''}`}>
                    <label className="pg-m-cab">
                      <input type="radio" name="metodo" checked={metodo === 'tarjeta'} onChange={() => setMetodo('tarjeta')} />
                      <span>Tarjeta de crédito o débito</span>
                      <span className="pg-tarjetas"><b className="visa">VISA</b><b className="mc"><i /><i /></b><b className="up">UnionPay</b></span>
                    </label>
                    {metodo === 'tarjeta' && (
                      <div className="pg-m-cuerpo">
                        <Campo id="numero" etiqueta="Número de tarjeta" valor={tarjeta.numero} cambiar={(v) => setTarjeta({ ...tarjeta, numero: v.replace(/[^\d ]/g, '').slice(0, 23) })} icono="🔒" />
                        <div className="pg-fila">
                          <Campo id="vence" etiqueta="Vencimiento (MM / AA)" valor={tarjeta.vence} cambiar={(v) => setTarjeta({ ...tarjeta, vence: v.slice(0, 7) })} />
                          <Campo id="codigo" etiqueta="Código de seguridad" valor={tarjeta.codigo} cambiar={(v) => setTarjeta({ ...tarjeta, codigo: v.replace(/\D/g, '').slice(0, 4) })} icono="?" />
                        </div>
                        <Campo id="titular" etiqueta="Nombre en la tarjeta" valor={tarjeta.titular} cambiar={(v) => setTarjeta({ ...tarjeta, titular: v })} />
                        <label className="pg-check"><input type="checkbox" checked={tarjeta.igual} onChange={(e) => setTarjeta({ ...tarjeta, igual: e.target.checked })} />Usar la dirección de envío como dirección de facturación</label>
                      </div>
                    )}
                  </div>
                  {metodos.map((m) => (
                    <label key={m.id} className={`pg-metodo pg-m-cab${metodo === m.id ? ' on' : ''}`}>
                      <input type="radio" name="metodo" checked={metodo === m.id} onChange={() => setMetodo(m.id)} />
                      <span>{m.nombre}</span>{m.marca}
                    </label>
                  ))}
                </div>

                <div className="pg-guardar">
                  <div>
                    <strong>Guardar mi información para pagar más rápido</strong>
                    <p>Al pagar, aceptas crear una cuenta sujeta a los <a href="#/pago" onClick={(e) => e.preventDefault()}>Términos</a> y la <a href="#/pago" onClick={(e) => e.preventDefault()}>Política de privacidad</a>.</p>
                  </div>
                  <button type="button" className="pg-claro">Ahora no</button>
                </div>

                {aviso && (
                  <p className="pg-error pg-aviso" role="alert">
                    {aviso} {!usuario && <button type="button" className="pg-enlace" onClick={irIngresar}>Ingresar</button>}
                  </p>
                )}
                <button type="submit" className="pg-pagar" disabled={enviando}>{enviando ? 'Procesando...' : 'Pagar ahora'}</button>
                <button type="button" className="pg-pagar pg-ahorita" disabled={enviando} onClick={() => pagar(true)}>PAGAR AHORITA</button>
                <p className="pg-suave pg-nota">Compra simulada: registra el pedido sin llenar los datos ni cobrar nada.</p>
                <p className="pg-pie"><a href="#/pago" onClick={(e) => e.preventDefault()}>Términos y políticas</a></p>
              </form>
            )}
          </div>
        </div>

        <aside className="pg-col der">
          <div className="pg-in">
            {items.map(({ p, cant }) => {
              const foto = fotosDe(p)[0];
              return (
                <div className="pg-item" key={p.id}>
                  <div className="pg-miniatura">{foto && <img src={urlFoto(foto)} alt="" />}<span className="pg-cant">{cant}</span></div>
                  <div className="pg-item-info"><span>{p.nombre}</span><small>{p.categoria}</small></div>
                  <span className="pg-item-precio">Bs {p.precio * cant}</span>
                </div>
              );
            })}
            <div className="pg-descuento">
              <input value={codigo} onChange={(e) => { setCodigo(e.target.value); setErrCodigo(''); }} placeholder="Código de descuento" aria-label="Código de descuento" />
              <button type="button" disabled={!codigo.trim()} onClick={() => setErrCodigo('Ese código no es válido.')}>Aplicar</button>
            </div>
            {errCodigo && <p className="pg-error">{errCodigo}</p>}
            <div className="pg-linea"><span>Subtotal · {unidades} {unidades === 1 ? 'artículo' : 'artículos'}</span><span>Bs {subtotal}</span></div>
            <div className="pg-linea suave"><span>Envío</span><span>{direccionLista ? 'Gratis' : 'Ingresa la dirección de envío'}</span></div>
            <div className="pg-total"><strong>Total</strong><span><strong>Bs {subtotal}</strong></span></div>
          </div>
        </aside>
      </div>
    </div>
  );
}
