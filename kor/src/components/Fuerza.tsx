export type Nivel = 'Débil' | 'Intermedia' | 'Fuerte';

const ANCHO: Record<Nivel, string> = { Débil: '33%', Intermedia: '66%', Fuerte: '100%' };

export const nivelDe = (p: string): Nivel => {
  const puntos = [p.length >= 8, /[a-z]/.test(p) && /[A-Z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length;
  return puntos <= 1 ? 'Débil' : puntos <= 3 ? 'Intermedia' : 'Fuerte';
};

export function MedidorFuerza({ clave }: { clave: string }) {
  if (!clave) return null;
  const nivel = nivelDe(clave);
  return (
    <div>
      <div className="barra"><i style={{ width: ANCHO[nivel] }} /></div>
      <small>Seguridad: {nivel}</small>
    </div>
  );
}
