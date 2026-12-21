/** Single-series column chart drawn on the server: one hue, thin columns, a tooltip per column and a table for screen readers. */
export function ColumnChart({
  title,
  data,
  format = (n) => String(n),
}: {
  title: string;
  data: { label: string; value: number }[];
  format?: (n: number) => string;
}) {
  const W = 560;
  const H = 180;
  const top = 18;
  const base = H - 24;
  const max = Math.max(1, ...data.map((d) => d.value));
  const slot = W / Math.max(1, data.length);
  const bar = Math.max(6, Math.min(28, slot - 8));
  const total = data.reduce((a, d) => a + d.value, 0);
  const last = data.at(-1);
  return (
    <figure className="min-w-0">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="font-display text-base font-bold">{title}</span>
        <span className="text-sm text-white/55">
          Σύνολο {format(total)}
          {last ? ` · τελευταίο ${format(last.value)}` : ""}
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 h-auto w-full" role="img" aria-label={`${title}: ${data.map((d) => `${d.label} ${format(d.value)}`).join(", ")}`}>
        {[0.5, 1].map((f) => (
          <g key={f}>
            <line x1={0} x2={W} y1={base - (base - top) * f} y2={base - (base - top) * f} stroke="rgb(255 255 255 / 0.08)" />
            <text x={0} y={base - (base - top) * f - 4} fill="rgb(255 255 255 / 0.5)" fontSize="11">
              {format(Math.round(max * f))}
            </text>
          </g>
        ))}
        <line x1={0} x2={W} y1={base} y2={base} stroke="rgb(255 255 255 / 0.25)" />
        {data.map((d, i) => {
          const h = d.value ? Math.max(3, ((base - top) * d.value) / max) : 0;
          const x = i * slot + (slot - bar) / 2;
          const y = base - h;
          const r = Math.min(4, h / 2, bar / 2);
          const path = h ? `M${x},${base} V${y + r} Q${x},${y} ${x + r},${y} H${x + bar - r} Q${x + bar},${y} ${x + bar},${y + r} V${base} Z` : "";
          const showLabel = data.length <= 12 || i % 2 === data.length % 2;
          return (
            <g key={d.label} className="group">
              <title>{`${d.label}: ${format(d.value)}`}</title>
              {/* Hit target wider and taller than the column. */}
              <rect x={i * slot} y={top} width={slot} height={base - top} fill="transparent" />
              {h ? <path d={path} fill="#a78bfa" className="transition-opacity group-hover:opacity-80" /> : null}
              <text x={x + bar / 2} y={y - 5} textAnchor="middle" fontSize="11" fill="#fff" className="opacity-0 group-hover:opacity-100">
                {format(d.value)}
              </text>
              {showLabel ? (
                <text x={i * slot + slot / 2} y={H - 6} textAnchor="middle" fontSize="11" fill="rgb(255 255 255 / 0.55)">
                  {d.label}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <th scope="row">{d.label}</th>
              <td>{format(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
