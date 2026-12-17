import { useCallback, useEffect, useRef, useState } from 'react';
import { pedirCaptcha } from '../api/authApi';
import { RECAPTCHA_SITE_KEY } from '../config';

// --- reCAPTCHA de Google -------------------------------------------------------------------
interface Grecaptcha {
  ready: (fn: () => void) => void;
  render: (el: HTMLElement, opciones: Record<string, unknown>) => number;
  reset: (id?: number) => void;
}
declare global { interface Window { grecaptcha?: Grecaptcha } }

let carga: Promise<void> | null = null;
function cargarGoogle(): Promise<void> {
  carga ??= new Promise<void>((ok, mal) => {
    const s = document.createElement('script');
    s.src = 'https://www.google.com/recaptcha/api.js?render=explicit&hl=es';
    s.async = true;
    s.onload = () => (window.grecaptcha ? window.grecaptcha.ready(ok) : mal(new Error('sin grecaptcha')));
    s.onerror = () => { carga = null; mal(new Error('no cargó')); };
    document.head.appendChild(s);
  });
  return carga;
}

// --- estado compartido por Ingresar y Recuperar ----------------------------------------------
/**
 * Con VITE_RECAPTCHA_SITE_KEY usa el "No soy un robot" de Google; sin ella, el CAPTCHA de
 * imagen de texto de siempre (el backend decide igual según tenga RECAPTCHA_SECRET o no).
 */
export function useCaptcha() {
  const google = RECAPTCHA_SITE_KEY !== '';
  const [c, setC] = useState({ id: '', svg: '', texto: '' });
  const [token, setToken] = useState('');
  const [fallo, setFallo] = useState(false);
  const widget = useRef<number | null>(null);
  const marcarFallo = useCallback(() => setFallo(true), []);

  const refrescar = useCallback(async () => {
    if (google) {
      setToken('');
      if (widget.current !== null) window.grecaptcha?.reset(widget.current);
      return;
    }
    try { const r = await pedirCaptcha(); setC({ ...r, texto: '' }); setFallo(false); } catch { setFallo(true); }
  }, [google]);
  useEffect(() => { if (!google) void refrescar(); }, [google, refrescar]);

  return {
    google, svg: c.svg, texto: c.texto, fallo, refrescar, widget, setToken,
    marcarFallo,
    setTexto: (texto: string) => setC((x) => ({ ...x, texto })),
    /** ¿ya resolvió el desafío? */
    completo: google ? token !== '' : c.texto.trim().length === 5,
    mensajeFalta: google ? 'Marca la casilla "No soy un robot".' : 'Escribe los 5 caracteres de la imagen.',
    /** campos que se envían al backend */
    datos: google ? { captchaToken: token } : { captchaId: c.id, captchaTexto: c.texto },
  };
}

export type CaptchaEstado = ReturnType<typeof useCaptcha>;

export function CampoCaptcha({ c, error }: { c: CaptchaEstado; error?: string }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const { google, widget, setToken, marcarFallo } = c;

  useEffect(() => {
    if (!google) return;
    let cancelado = false;
    cargarGoogle()
      .then(() => {
        if (cancelado || !contenedor.current || widget.current !== null) return;
        widget.current = window.grecaptcha!.render(contenedor.current, {
          sitekey: RECAPTCHA_SITE_KEY,
          callback: (t: string) => setToken(t),
          'expired-callback': () => setToken(''),
          'error-callback': () => setToken(''),
        });
      })
      .catch(() => { if (!cancelado) marcarFallo(); });
    return () => { cancelado = true; };
  }, [google, widget, setToken, marcarFallo]);

  if (google) {
    return (
      <>
        <div ref={contenedor} />
        {error && <span className="error">{error}</span>}
        {c.fallo && <p className="error">No se pudo cargar reCAPTCHA. Revisa tu conexión a internet y recarga la página.</p>}
      </>
    );
  }

  return (
    <>
      <label>
        Código de la imagen
        {c.svg && (
          <img alt="CAPTCHA" style={{ border: '1px solid #000', width: 160, height: 50 }}
            src={`data:image/svg+xml;utf8,${encodeURIComponent(c.svg)}`} />
        )}
        <input value={c.texto} maxLength={5} autoComplete="off" onChange={(e) => c.setTexto(e.target.value)} />
        {error && <span className="error">{error}</span>}
      </label>
      <button type="button" onClick={c.refrescar}>Cambiar imagen</button>
      {c.fallo && <p className="error">No se pudo cargar el CAPTCHA. Revisa que el backend esté encendido.</p>}
    </>
  );
}
