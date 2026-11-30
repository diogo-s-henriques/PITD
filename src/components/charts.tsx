import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * Gráficos SVG sem dependências externas. Servem a linguagem visual ISEC:
 * azul institucional, linhas finas e rótulos legíveis. Sempre que recebem
 * `href`, cada elemento é navegável para a vista filtrada correspondente.
 */

export const CHART = {
  primary: '#0085ca',
  deep: '#0071ad',
  mid: '#5ba7d6',
  light: '#a9cde5',
  pale: '#d9eaf5',
  accent: '#b95f3c',
  green: '#1f7a4d',
  amber: '#c08a2e',
  red: '#a0352c',
  gray: '#8496a5',
  grid: '#e6ecf1',
  track: '#eef2f5',
  text: '#748594',
} as const;

export const STATE_COLORS: Record<string, string> = {
  RASCUNHO: '#8496a5',
  SUBMETIDA: '#5ba7d6',
  EM_REVISAO: '#c08a2e',
  DEVOLVIDA: '#b95f3c',
  APROVADA: '#1f7a4d',
  REJEITADA: '#a0352c',
  ARQUIVADA: '#b7c2cc',
  CONCLUIDA: '#1f7a4d',
  EM_CURSO: '#0085ca',
  NAO_INICIADA: '#8496a5',
  ATRASADA: '#a0352c',
};

const PALETTE = ['#0085ca', '#0071ad', '#5ba7d6', '#1f7a4d', '#c08a2e', '#b95f3c', '#7d8fa0', '#79c5e9'];

function numeroLocal(value: number, decimais: number): string {
  return value.toFixed(decimais).replace('.', ',');
}

export function Kpi({
  label,
  value,
  href,
  accent = false,
  children,
}: {
  label: string;
  value: ReactNode;
  href?: string;
  accent?: boolean;
  children?: ReactNode;
}) {
  const body = (
    <div
      className={`panel relative h-full overflow-hidden rounded-xl px-4 py-3.5 ${
        href ? 'transition-colors hover:border-primary-300 hover:bg-[#f8fbfd]' : ''
      }`}
    >
      {/* Canto com a cor do cartão: sinaliza o indicador sem uma barra lateral. */}
      <span
        aria-hidden
        className={`absolute -right-4 -top-4 h-12 w-12 rounded-full ${accent ? 'bg-primary-100' : 'bg-[#eef4f8]'}`}
      />
      <span
        aria-hidden
        className={`absolute right-2 top-2 h-1.5 w-1.5 rounded-full ${accent ? 'bg-primary-600' : 'bg-primary-400'}`}
      />
      <div className="relative">
        <p className="eyebrow">{label}</p>
        <p className="kpi-value mt-2">{value}</p>
        {children}
      </div>
    </div>
  );
  return href ? (
    <Link href={href} className="block no-underline" title={`Aprofundar: ${label}`}>
      {body}
    </Link>
  ) : (
    body
  );
}

// ---------------------------------------------------------------------------
// Barras horizontais
// ---------------------------------------------------------------------------

export type BarItem = {
  label: string;
  value: number;
  sufixo?: string;
  nota?: string;
  href?: string;
  color?: string;
};

export function BarList({
  items,
  max,
  showPercent = false,
  decimais = 0,
  empty = 'Sem dados para os filtros selecionados.',
}: {
  items: BarItem[];
  max?: number;
  showPercent?: boolean;
  decimais?: number;
  empty?: string;
}) {
  if (items.length === 0) return <p className="py-4 text-sm text-ink-soft">{empty}</p>;
  const top = max ?? Math.max(...items.map((i) => i.value), 1);
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item, index) => {
        const color = item.color ?? PALETTE[index % PALETTE.length];
        const inner = (
          <>
            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 break-words text-[13px] leading-snug text-ink-soft">
                {item.label}
              </span>
              <span className="flex-none text-xs tabular-nums text-ink-faint">
                <span className="text-sm font-semibold text-ink">{numeroLocal(item.value, decimais)}</span>
                {item.sufixo ? <span className="ml-0.5">{item.sufixo}</span> : null}
                {item.nota ? <span className="ml-1.5">· {item.nota}</span> : null}
              </span>
            </div>
            <div className="mt-1 h-[7px] w-full overflow-hidden rounded-full" style={{ background: CHART.track }}>
              <div
                className="h-[7px] rounded-full"
                style={{
                  width: `${Math.min(100, (item.value / top) * 100)}%`,
                  background: color,
                  transition: 'width 300ms ease',
                }}
              />
            </div>
          </>
        );
        return (
          <li key={`${item.label}-${index}`} className="text-sm">
            {item.href ? (
              <Link href={item.href} className="group -mx-1.5 block px-1.5 py-0.5 no-underline hover:bg-[#f7fafc]">
                {inner}
              </Link>
            ) : (
              <div className="-mx-1.5 px-1.5 py-0.5">{inner}</div>
            )}
          </li>
        );
      })}
      {showPercent ? null : null}
    </ul>
  );
}

/** Barras com dois indicadores por categoria (comparação de exercícios). */
export function GroupedBars({
  items,
  legend,
  max,
  unidade = '',
  decimais = 0,
}: {
  items: { label: string; a: number; b: number; href?: string }[];
  legend: [string, string];
  max?: number;
  unidade?: string;
  decimais?: number;
}) {
  if (items.length === 0) return <p className="py-4 text-sm text-ink-soft">Sem dados.</p>;
  const top = max ?? Math.max(1, ...items.flatMap((i) => [i.a, i.b]));
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-ink-soft">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5" style={{ background: CHART.primary }} /> {legend[0]}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5" style={{ background: CHART.deep }} /> {legend[1]}
        </span>
      </div>
      <ul className="flex flex-col gap-3">
        {items.map((item, i) => {
          const content = (
            <>
              <div className="flex items-baseline justify-between gap-4">
                <span className="break-words text-[13px] leading-snug text-ink-soft">{item.label}</span>
                <span className="flex-none text-xs tabular-nums text-ink-faint">
                  {numeroLocal(item.a, decimais)}
                  {unidade} <span className="mx-1 text-line-strong">|</span> {numeroLocal(item.b, decimais)}
                  {unidade}
                </span>
              </div>
              <div className="mt-1.5 flex h-[14px] gap-1">
                <div className="flex-1" style={{ background: CHART.track }}>
                  <div className="h-full" style={{ width: `${(item.a / top) * 100}%`, background: CHART.primary }} />
                </div>
                <div className="flex-1" style={{ background: CHART.track }}>
                  <div className="h-full" style={{ width: `${(item.b / top) * 100}%`, background: CHART.deep }} />
                </div>
              </div>
            </>
          );
          return (
            <li key={`${item.label}-${i}`}>
              {item.href ? (
                <Link href={item.href} className="-mx-1.5 block px-1.5 py-0.5 no-underline hover:bg-[#f7fafc]">
                  {content}
                </Link>
              ) : (
                <div className="-mx-1.5 px-1.5 py-0.5">{content}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Donut
// ---------------------------------------------------------------------------

export function Donut({
  data,
  total,
  centerLabel = 'Total',
  size = 168,
  thickness = 22,
  hrefBase,
}: {
  data: { label: string; value: number; color?: string; href?: string }[];
  total?: number;
  centerLabel?: string;
  size?: number;
  thickness?: number;
  hrefBase?: string;
}) {
  const soma = total ?? data.reduce((acc, d) => acc + d.value, 0);
  const raio = (size - thickness) / 2;
  const circunferencia = 2 * Math.PI * raio;
  let offset = 0;

  return (
    <div className="flex flex-wrap items-center gap-5">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Distribuição: ${centerLabel}`}>
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          <circle cx={size / 2} cy={size / 2} r={raio} fill="none" stroke={CHART.track} strokeWidth={thickness} />
          {soma > 0 &&
            data.map((d, i) => {
              const fracao = d.value / soma;
              const dash = fracao * circunferencia;
              const segmento = (
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={raio}
                  fill="none"
                  stroke={d.color ?? PALETTE[i % PALETTE.length]}
                  strokeWidth={thickness}
                  strokeDasharray={`${Math.max(dash - 1.5, 0)} ${circunferencia}`}
                  strokeDashoffset={-offset}
                  style={d.href ? { cursor: 'pointer' } : undefined}
                />
              );
              offset += dash;
              return d.href ? (
                <Link key={`${d.label}-${i}`} href={d.href} aria-label={`Ver ${d.label}: ${d.value}`}>
                  {segmento}
                </Link>
              ) : (
                <g key={`${d.label}-${i}`}>{segmento}</g>
              );
            })}
        </g>
        <text x="50%" y="47%" textAnchor="middle" fontSize="22" fontWeight="600" fill="#172b3a">
          {soma}
        </text>
        <text x="50%" y="57%" textAnchor="middle" fontSize="10" fill={CHART.text} letterSpacing="0.5">
          {centerLabel.toUpperCase()}
        </text>
      </svg>
      <ul className="min-w-[150px] flex-1 space-y-1.5">
        {data.map((d, i) => {
          const pct = soma > 0 ? Math.round((d.value / soma) * 100) : 0;
          const row = (
            <>
              <span className="flex min-w-0 items-center gap-2 text-[13px] text-ink-soft">
                <span className="h-2.5 w-2.5 flex-none" style={{ background: d.color ?? PALETTE[i % PALETTE.length] }} />
                <span className="break-words">{d.label}</span>
              </span>
              <span className="flex-none text-xs tabular-nums text-ink-faint">
                <span className="font-semibold text-ink">{d.value}</span> · {pct}%
              </span>
            </>
          );
          const href = d.href ?? (hrefBase ? `${hrefBase}${encodeURIComponent(d.label)}` : undefined);
          return (
            <li key={`${d.label}-${i}`}>
              {href ? (
                <Link href={href} className="-mx-1 flex items-baseline justify-between gap-3 px-1 py-0.5 no-underline hover:bg-[#f7fafc]">
                  {row}
                </Link>
              ) : (
                <div className="-mx-1 flex items-baseline justify-between gap-3 px-1 py-0.5">{row}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Evolução temporal
// ---------------------------------------------------------------------------

export function LineChart({
  data,
  series,
  altura = 240,
  sufixo = '%',
  ariaLabel = 'Evolução temporal',
}: {
  data: { label: string; [key: string]: string | number | null }[];
  series: { chave: string; nome: string; cor: string; tracejado?: boolean }[];
  altura?: number;
  sufixo?: string;
  ariaLabel?: string;
}) {
  if (data.length === 0) return <p className="py-4 text-sm text-ink-soft">Sem registos.</p>;
  const largura = 900;
  const pad = { esq: 40, dir: 16, topo: 16, base: 34 };
  const lp = largura - pad.esq - pad.dir;
  const ap = altura - pad.topo - pad.base;
  const valores = data.flatMap((d) =>
    series.map((s) => {
      const v = d[s.chave];
      return typeof v === 'number' ? v : 0;
    }),
  );
  const max = Math.max(100, ...valores);
  const passo = data.length > 1 ? lp / (data.length - 1) : 0;
  const x = (i: number) => pad.esq + i * passo;
  const y = (v: number) => pad.topo + ap - (v / max) * ap;

  return (
    <div>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${largura} ${altura}`} className="block h-auto w-full" style={{ minWidth: 620 }} role="img" aria-label={ariaLabel}>
          {[0, 25, 50, 75, 100].map((v) => (
            <g key={v}>
              <line x1={pad.esq} x2={largura - pad.dir} y1={y(v)} y2={y(v)} stroke={v === 0 ? '#c3ced8' : CHART.grid} strokeDasharray={v === 0 ? undefined : '3 4'} />
              <text x={pad.esq - 8} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill={CHART.text}>
                {v}
                {sufixo}
              </text>
            </g>
          ))}
          {data.map((d, i) => (
            <text key={`x${i}`} x={x(i)} y={altura - 12} textAnchor="middle" fontSize="10" fill={CHART.text}>
              {d.label}
            </text>
          ))}
          {series.map((s) => {
            const pontos = data
              .map((d, i) => {
                const v = d[s.chave];
                return typeof v === 'number' ? `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}` : null;
              })
              .filter(Boolean)
              .join(' ');
            return (
              <g key={s.chave}>
                <path
                  d={pontos}
                  fill="none"
                  stroke={s.cor}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={s.tracejado ? '5 4' : undefined}
                />
                {data.map((d, i) => {
                  const v = d[s.chave];
                  return typeof v === 'number' ? <circle key={i} cx={x(i)} cy={y(v)} r="3" fill={s.cor} /> : null;
                })}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-ink-soft">
        {series.map((s) => (
          <span key={s.chave} className="flex items-center gap-1.5">
            <span
              className={`inline-block w-4 ${s.tracejado ? 'border-t-2 border-dashed' : 'h-0.5'}`}
              style={s.tracejado ? { borderColor: s.cor } : { background: s.cor }}
            />
            {s.nome}
          </span>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Barra de progresso/governo e medidor
// ---------------------------------------------------------------------------

export function Gauge({ value, label = 'cumprimento global' }: { value: number; label?: string }) {
  const clamped = Math.min(100, Math.max(0, value));
  const raio = 56;
  const circunferencia = Math.PI * raio;
  const arco = (clamped / 100) * circunferencia;
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 160 92" width="160" height="92" role="img" aria-label={`${label}: ${clamped}%`}>
        <path d="M 24 78 A 56 56 0 0 1 136 78" fill="none" stroke={CHART.track} strokeWidth="14" strokeLinecap="butt" />
        <path
          d="M 24 78 A 56 56 0 0 1 136 78"
          fill="none"
          stroke={clamped >= 100 ? CHART.green : CHART.primary}
          strokeWidth="14"
          strokeDasharray={`${arco} ${circunferencia}`}
        />
        <text x="80" y="68" textAnchor="middle" fontSize="26" fontWeight="600" fill="#172b3a">
          {clamped}%
        </text>
      </svg>
      <p className="mt-1 text-xs text-ink-faint">{label}</p>
    </div>
  );
}

export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft">
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5" style={{ background: i.color }} />
          {i.label}
        </span>
      ))}
    </div>
  );
}
