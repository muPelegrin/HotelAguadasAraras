import type { EventSpace } from '@/data/events';

const PX_PER_M = 10;
const GAP = 26;
const PAD = 2;

export const formatM = (n: number) => n.toFixed(2).replace('.', ',');

/**
 * Contornos das salas na MESMA escala, a partir das dimensões oficiais (largura × profundidade).
 * Não são plantas arquitetônicas: só comparam tamanhos.
 * Só entram espaços com dimensões publicadas.
 */
export function FloorPlans({ spaces, highlight, onHover }: { spaces: EventSpace[]; highlight: string | null; onHover?: (id: string | null) => void }) {
  const rooms = spaces.filter((s) => s.dims && s.areaM2);
  const maxD = Math.max(...rooms.map((r) => r.dims!.d));
  const widths = rooms.map((r) => r.dims!.w * PX_PER_M);
  const offsets = widths.map((_, i) => PAD + widths.slice(0, i).reduce((sum, w) => sum + w + GAP, 0));
  const layout = rooms.map((r, i) => {
    const d = r.dims!.d * PX_PER_M;
    return { r, x: offsets[i], y: PAD + (maxD * PX_PER_M - d), w: widths[i], d };
  });
  const width = offsets[offsets.length - 1] + widths[widths.length - 1] + PAD;
  const height = maxD * PX_PER_M + PAD * 2 + 30;
  const label = `Comparação de tamanho das salas, na mesma escala: ${rooms.map((r) => `${r.name}, ${r.areaM2} m²`).join('; ')}.`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} className="floor-plans h-auto w-full">
      {layout.map(({ r, x: rx, y, w, d }) => {
        const on = highlight === r.id;
        return (
          <g key={r.id} onPointerEnter={() => onHover?.(r.id)} onPointerLeave={() => onHover?.(null)}>
            <rect
              x={rx}
              y={y}
              width={w}
              height={d}
              pathLength={1}
              className={`plan-rect transition-[fill,stroke] duration-500 ${on ? 'fill-sol/20 stroke-sol' : 'fill-white/[0.03] stroke-white/70'}`}
              strokeWidth={1.4}
              vectorEffect="non-scaling-stroke"
            />
            <text x={rx + 8} y={y + 20} className={`fill-current font-sans text-[11px] font-semibold ${on ? 'text-sol' : 'text-white'}`}>
              {r.name.replace('Sala ', '')}
            </text>
            <text x={rx + 8} y={y + 36} className="fill-current font-sans text-[10px] text-white/70">
              {r.areaM2} m²
            </text>
            <text x={rx} y={height - 6} className="fill-current font-sans text-[9px] text-white/60">
              {formatM(r.dims!.w)} × {formatM(r.dims!.d)} m
            </text>
          </g>
        );
      })}
    </svg>
  );
}
