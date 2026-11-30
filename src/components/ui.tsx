import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  META_LABEL,
  META_TONE,
  PREENCHIMENTO_LABEL,
  PREENCHIMENTO_TONE,
  metaEstado,
  preenchimentoEstado,
  toneClasses,
} from '@/lib/status';

export function Badge({
  children,
  tone = 'neutro',
  className = '',
}: {
  children: ReactNode;
  tone?: string;
  className?: string;
}) {
  return <span className={`badge ${toneClasses(tone)} ${className}`}>{children}</span>;
}

export function PreenchimentoBadge({ valor, className = '' }: { valor: string; className?: string }) {
  const estado = preenchimentoEstado(valor);
  return (
    <span className={`badge ${toneClasses(PREENCHIMENTO_TONE[estado])} ${className}`}>
      {PREENCHIMENTO_LABEL[estado]}
    </span>
  );
}

export function MetaBadge({
  metaQuantificada,
  meta,
  className = '',
}: {
  metaQuantificada: string;
  meta: string;
  className?: string;
}) {
  const estado = metaEstado(metaQuantificada, meta);
  return (
    <span className={`badge ${toneClasses(META_TONE[estado])} ${className}`}>{META_LABEL[estado]}</span>
  );
}

export function PageHeader({
  title,
  actions,
  breadcrumb,
  aside,
}: {
  title: string;
  actions?: ReactNode;
  breadcrumb?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-5 border-b border-line pb-4">
      {breadcrumb ? <div className="mb-1.5 text-xs text-ink-faint">{breadcrumb}</div> : null}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl">{title}</h1>
            {aside}
          </div>
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}

export function Panel({
  title,
  actions,
  children,
  bodyClassName = 'p-4',
  className = '',
  id,
  footer,
}: {
  title?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  bodyClassName?: string;
  className?: string;
  id?: string;
  footer?: ReactNode;
}) {
  return (
    <section id={id} className={`panel ${className} ${id ? 'scroll-mt-24' : ''}`}>
      {title ? (
        <div className="panel-header">
          <div className="min-w-0">
            <h2 className="panel-title">{title}</h2>
          </div>
          {actions ? <div className="flex flex-none items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      <div className={bodyClassName}>{children}</div>
      {footer ? <div className="border-t border-line px-4 py-2.5 text-xs text-ink-faint">{footer}</div> : null}
    </section>
  );
}

export function EmptyState({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="border border-dashed border-line-strong bg-[#fbfcfd] px-6 py-10 text-center">
      <p className="text-sm font-semibold text-ink">{title}</p>
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function InfoRow({
  label,
  children,
  stacked = false,
}: {
  label: string;
  children: ReactNode;
  stacked?: boolean;
}) {
  return (
    <div
      className={`grid grid-cols-1 gap-0.5 border-b border-line/70 py-2 last:border-0 ${
        stacked ? '' : 'sm:grid-cols-[190px_1fr] sm:gap-4'
      }`}
    >
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">{label}</dt>
      <dd className={`min-w-0 text-ink ${stacked ? 'text-[13px] leading-relaxed' : 'text-sm'}`}>{children}</dd>
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="link-quiet">
      ← {children}
    </Link>
  );
}

export function ProgressBar({
  value,
  height = 8,
  color,
  track = '#e8edf1',
}: {
  value: number;
  height?: number;
  color?: string;
  track?: string;
}) {
  const safe = Math.min(100, Math.max(0, value));
  return (
    <div className="w-full overflow-hidden" style={{ height, background: track, borderRadius: 999 }}>
      <div
        style={{
          width: `${safe}%`,
          height,
          borderRadius: 999,
          background: color ?? (safe >= 100 ? '#1f7a4d' : safe > 0 ? '#0085ca' : '#c3ced8'),
          transition: 'width 300ms ease',
        }}
      />
    </div>
  );
}

/** Cabeçalho de secção numerado, usado nos detalhes. */
export function SectionTitle({ n, title }: { n: number; title: string }) {
  return (
    <div className="mb-3 flex items-start gap-2.5 border-b border-line pb-2">
      <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-sm bg-secondary-500 text-[11px] font-semibold text-white">
        {n}
      </span>
      <div>
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
      </div>
    </div>
  );
}
