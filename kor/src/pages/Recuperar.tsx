import { useState } from 'react';
import type { FormEvent } from 'react';
import { olvide, restablecer } from '../api/authApi';
import { CampoCaptcha, useCaptcha } from '../components/Captcha';
import { MedidorFuerza, nivelDe } from '../components/Fuerza';

interface Props { token: string | null; alTerminar: () => void; }

export default function Recuperar({ token, alTerminar }: Props) {
  return token ? <Restablecer token={token} alTerminar={alTerminar} /> : <Solicitar />;
}

function Solicitar() {
  const [email, setEmail] = useState('');
  const captcha = useCaptcha();
  const [err, setErr] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Escribe un correo válido.';
    if (!captcha.completo) e.captcha = captcha.mensajeFalta;
    setErr(e);
    setMsg('');
    if (Object.keys(e).length) return;
    try {
      const r = await olvide({ email, ...captcha.datos });
      setMsg(r.mensaje);
    } catch (error) {
      setErr({ general: error instanceof Error ? error.message : 'Error inesperado.' });
    }
    await captcha.refrescar();
  };

  return (
    <section>
      <h2>Recuperar contraseña</h2>
      <p className="lead">Escribe tu correo y te enviaremos un enlace para elegir una contraseña nueva. El enlace vale 15 minutos.</p>
      <form onSubmit={enviar} noValidate>
        <label>
          Correo
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          {err.email && <span className="error">{err.email}</span>}
        </label>
        <CampoCaptcha c={captcha} error={err.captcha} />
        {err.general && <p className="error">{err.general}</p>}
        <button type="submit">Enviar enlace</button>
        {msg && <p className="aviso">{msg}</p>}
      </form>
    </section>
  );
}

function Restablecer({ token, alTerminar }: { token: string; alTerminar: () => void }) {
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    setErr('');
    if (pass.length < 8) return setErr('La contraseña necesita al menos 8 caracteres.');
    if (nivelDe(pass) === 'Débil') return setErr('Contraseña débil: agrega mayúsculas, números o símbolos.');
    try {
      const r = await restablecer({ token, password: pass });
      setMsg(r.mensaje);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Error inesperado.');
    }
  };

  if (msg) {
    return (
      <section>
        <h2>Contraseña actualizada</h2>
        <p>{msg}</p>
        <button onClick={alTerminar}>Ir a ingresar</button>
      </section>
    );
  }

  return (
    <section>
      <h2>Elige una contraseña nueva</h2>
      <form onSubmit={enviar} noValidate>
        <label>
          Contraseña nueva
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} />
        </label>
        <MedidorFuerza clave={pass} />
        {err && <p className="error">{err}</p>}
        <button type="submit">Guardar contraseña</button>
      </form>
    </section>
  );
}
