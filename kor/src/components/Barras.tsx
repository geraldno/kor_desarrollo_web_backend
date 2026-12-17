interface Dato { etiqueta: string; valor: number; }
interface Props { titulo: string; datos: Dato[]; prefijo?: string; }

/** Gráfico de barras en SVG (sin librerías), escala solo al ancho del contenedor. */
export default function Barras({ titulo, datos, prefijo = '' }: Props) {
  const max = Math.max(1, ...datos.map((d) => d.valor));
  const paso = 360 / Math.max(1, datos.length);
  return (
    <figure className="grafico">
      <figcaption>{titulo}</figcaption>
      <svg viewBox="0 0 400 200" role="img" aria-label={titulo}>
        <line x1="30" y1="160" x2="395" y2="160" stroke="#000" />
        <line x1="30" y1="20" x2="30" y2="160" stroke="#000" />
        {datos.map((d, i) => {
          const alto = (d.valor / max) * 125;
          const x = 40 + i * paso + paso * 0.15;
          const ancho = paso * 0.7;
          return (
            <g key={d.etiqueta}>
              <rect x={x} y={160 - alto} width={ancho} height={alto} fill="#000" />
              <text x={x + ancho / 2} y={152 - alto} textAnchor="middle" fontSize="11">{prefijo}{Number.isInteger(d.valor) ? d.valor : d.valor.toFixed(2)}</text>
              <text x={x + ancho / 2} y="178" textAnchor="middle" fontSize="10">{d.etiqueta}</text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
