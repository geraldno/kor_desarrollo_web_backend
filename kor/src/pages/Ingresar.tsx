import { useState } from 'react';
import type { FormEvent } from 'react';
import { ingresar, registrar } from '../api/authApi';
import type { Usuario } from '../api/authApi';
import { CampoCaptcha, useCaptcha } from '../components/Captcha';
import { MedidorFuerza, nivelDe } from '../components/Fuerza';

interface Props { alIngresar: (u: Usuario) => void; alRecuperar: () => void; }

export default function Ingresar({ alIngresar, alRecuperar }: Props) {
  const [registro, setRegistro] = useState(false);
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const captcha = useCaptcha();
  const [err, setErr] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Escribe un correo válido.';
    if (pass.length < 8) e.pass = 'La contraseña necesita al menos 8 caracteres.';
    else if (registro && nivelDe(pass) === 'Débil') e.pass = 'Contraseña débil: agrega mayúsculas, números o símbolos.';
    if (!captcha.completo) e.captcha = captcha.mensajeFalta;
    setErr(e);
    setMsg('');
    if (Object.keys(e).length) return;

    const datos = { email, password: pass, ...captcha.datos };
    try {
      if (registro) {
        const r = await registrar(datos);
        setMsg(r.mensaje);
        setRegistro(false);
        setPass('');
        await captcha.refrescar();
      } else {
        const r = await ingresar(datos);
        alIngresar(r.usuario);
      }
    } catch (error) {
      await captcha.refrescar();
      setErr({ general: error instanceof Error ? error.message : 'Error inesperado.' });
    }
  };

  const cambiarModo = () => { setRegistro(!registro); setErr({}); setMsg(''); void captcha.refrescar(); };

  return (
    <section>
      <h2>{registro ? 'Crear cuenta' : 'Ingresar'}</h2>
      <form onSubmit={enviar} noValidate>
        <label>
          Correo
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          {err.email && <span className="error">{err.email}</span>}
        </label>
        <label>
          Contraseña
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} />
          {err.pass && <span className="error">{err.pass}</span>}
        </label>
        {registro && <MedidorFuerza clave={pass} />}
        <CampoCaptcha c={captcha} error={err.captcha} />
        {err.general && <p className="error">{err.general}</p>}
        <button type="submit">{registro ? 'Crear cuenta' : 'Ingresar'}</button>
        {msg && <p>{msg}</p>}
      </form>
      <p>
        <button onClick={cambiarModo}>{registro ? 'Ya tengo cuenta' : 'Crear una cuenta nueva'}</button>{' '}
        {!registro && <button onClick={alRecuperar}>Olvidé mi contraseña</button>}
      </p>
    </section>
  );
}
