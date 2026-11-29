// Diagrama de la rueda: las 4 fases de The Wheel con el numero de ciclos en cada una
import { PHASES } from '../lib/format';

const ORDER = ['CSP', 'ASSIGNED', 'CC', 'CLOSED'];

export default function WheelDiagram({ counts = {}, size = 240 }) {
  const c = size / 2;
  const r = size / 2 - 18;
  const total = ORDER.reduce((s, p) => s + (counts[p] || 0), 0);
  const arc = (i) => {
    const a0 = (i * 90 - 90 + 3) * (Math.PI / 180);
    const a1 = ((i + 1) * 90 - 90 - 3) * (Math.PI / 180);
    return `M ${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)}`;
  };
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Ciclos por fase">
      {ORDER.map((p, i) => {
        const mid = (i * 90 - 45) * (Math.PI / 180);
        return (
          <g key={p}>
            <path d={arc(i)} fill="none" stroke={PHASES[p].color} strokeWidth="22" strokeLinecap="round" opacity={counts[p] ? 1 : 0.28} />
            <text x={c + (r - 40) * Math.cos(mid)} y={c + (r - 40) * Math.sin(mid) + 5} textAnchor="middle" fill="var(--text)" fontWeight="700" fontSize="16">{counts[p] || 0}</text>
          </g>
        );
      })}
      <text x={c} y={c - 4} textAnchor="middle" fill="var(--text)" fontSize="30" fontWeight="800">{total}</text>
      <text x={c} y={c + 18} textAnchor="middle" fill="var(--muted)" fontSize="12">ciclos</text>
    </svg>
  );
}
