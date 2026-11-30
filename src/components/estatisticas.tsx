import Link from 'next/link';
import { percentagem, numero } from '@/lib/format';
import { nomeCurtoDimensao, type Grupo } from '@/lib/pitd';

/**
 * Blocos do ecrã de estatísticas. Densos e compactos: números legíveis,
 * barras finas e nada de blocos gigantes que obriguem a percorrer a página.
 */

const COR = {
  preenchido: '#1f7a4d',
  porPreencher: '#0085ca',
  na: '#c3ced8',
  meta: '#005c8d',
  nota: '#c08a2e',
};

const CARTAO = 'rounded-xl border border-[#e3eaf0] bg-white shadow-[0_1px_2px_rgba(16,42,64,0.05)]';
const TITULO = 'text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-faint';

function BarraSegmentos({ segmentos }: { segmentos: { valor: number; cor: string; label: string }[] }) {
  const total = Math.max(
    1,
    segmentos.reduce((acc, s) => acc + s.valor, 0),
  );
  return (
    <div className="flex h-2.5 w-full gap-[2px] overflow-hidden rounded-full bg-[#eef2f5]">
      {segmentos.map((s) =>
        s.valor > 0 ? (
          <span
            key={s.label}
            title={`${s.label}: ${numero(s.valor)}`}
            style={{ width: `${(s.valor / total) * 100}%`, background: s.cor }}
          />
        ) : null,
      )}
    </div>
  );
}

function MiniStat({
  label,
  valor,
  nota,
  href,
}: {
  label: string;
  valor: string;
  nota?: string;
  href?: string;
}) {
  const conteudo = (
    <>
      <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint">{label}</span>
      <span className="mt-1 block text-xl font-semibold leading-none tabular-nums text-ink">{valor}</span>
      {nota ? <span className="mt-1 block text-[11px] leading-snug text-ink-faint">{nota}</span> : null}
    </>
  );
  return href ? (
    <Link href={href} className="group block no-underline">
      <span className="block">{conteudo}</span>
      <span className="mt-1 inline-block text-[10px] font-semibold text-primary-600 opacity-0 transition-opacity group-hover:opacity-100">
        Abrir →
      </span>
    </Link>
  ) : (
    <div>{conteudo}</div>
  );
}

export function Panorama({
  resumo,
  docentes,
  notas,
}: {
  resumo: { total: number; preenchidos: number; porPreencher: number; na: number; notas: number; metasQuantificadas: number; cobertura: number; coberturaMeta: number };
  docentes: number;
  notas: number;
}) {
  return (
    <section className={`${CARTAO} relative overflow-hidden p-5`} aria-label="Panorama do PITD">
      <span aria-hidden className="absolute -right-16 -top-24 h-56 w-56 rounded-full bg-primary-50/80" />
      <span aria-hidden className="absolute -right-6 top-10 h-24 w-24 rounded-full bg-primary-100/50" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center">
        <div className="lg:w-[38%]">
          <p className={TITULO}>Preenchimento global</p>
          <div className="mt-2 flex items-end gap-2.5">
            <span className="text-[42px] font-semibold leading-none tabular-nums text-ink">
              {percentagem(resumo.cobertura, 1)}
            </span>
            <span className="pb-1 text-xs leading-tight text-ink-soft">
              dos objetivos
              <br />
              já preenchidos
            </span>
          </div>

          <div className="mt-3">
            <BarraSegmentos
              segmentos={[
                { valor: resumo.preenchidos, cor: COR.preenchido, label: 'Preenchidos' },
                { valor: resumo.porPreencher, cor: COR.porPreencher, label: 'Por preencher' },
                { valor: resumo.na + resumo.notas, cor: COR.na, label: 'N/A ou nota' },
              ]}
            />
          </div>

          <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-soft">
            <li className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: COR.preenchido }} aria-hidden />
              <span className="font-semibold tabular-nums text-ink">{numero(resumo.preenchidos)}</span> preenchidos
            </li>
            <li className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: COR.porPreencher }} aria-hidden />
              <span className="font-semibold tabular-nums text-ink">{numero(resumo.porPreencher)}</span> por preencher
            </li>
            <li className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: COR.na }} aria-hidden />
              <span className="font-semibold tabular-nums text-ink">{numero(resumo.na + resumo.notas)}</span> N/A ou nota
            </li>
          </ul>
        </div>

        <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-5 border-t border-[#e3eaf0] pt-5 sm:grid-cols-3 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <MiniStat label="Objetivos" valor={numero(resumo.total)} href="/objetivos" />
          <MiniStat
            label="Metas quantificadas"
            valor={numero(resumo.metasQuantificadas)}
            nota={`${percentagem(resumo.coberturaMeta, 1)} do total`}
            href="/objetivos?meta=QUANTIFICADA"
          />
          <MiniStat label="Docentes" valor={numero(docentes)} href="/docentes" />
          <MiniStat label="Por preencher" valor={numero(resumo.porPreencher)} href="/objetivos?preenchido=POR_PREENCHER" />
          <MiniStat label="N/A ou nota" valor={numero(resumo.na + resumo.notas)} href="/objetivos?nota=COM" />
          <MiniStat label="Notas DEA" valor={numero(notas)} href="/objetivos?nota=COM" />
        </div>
      </div>
    </section>
  );
}

export function Dimensoes({ grupos }: { grupos: Grupo[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {grupos.map((g) => {
        const letra = g.nome.charAt(0);
        return (
          <Link
            key={g.chave}
            href={`/objetivos?dimensao=${g.chave}`}
            className={`${CARTAO} group flex flex-col p-4 no-underline transition-colors hover:border-primary-200 hover:bg-[#fbfdff]`}
          >
            <span className="flex items-start justify-between gap-2">
              <span className="flex min-w-0 items-start gap-2">
                <span className="flex h-6 w-6 flex-none items-center justify-center rounded-md bg-primary-50 text-[11px] font-bold text-primary-700">
                  {letra}
                </span>
                <span className="text-[11px] font-semibold leading-snug text-ink-soft">
                  {nomeCurtoDimensao(g.nome).slice(3)}
                </span>
              </span>
              <span aria-hidden className="text-[11px] text-line-strong transition-colors group-hover:text-primary-500">
                ↗
              </span>
            </span>

            <span className="mt-3 flex items-baseline gap-1.5">
              <span className="text-[26px] font-semibold leading-none tabular-nums text-ink">
                {percentagem(g.cobertura, 1)}
              </span>
              <span className="text-[10px] text-ink-faint">preenchido</span>
            </span>

            <span className="mt-2.5 block">
              <BarraSegmentos
                segmentos={[
                  { valor: g.preenchidos, cor: COR.preenchido, label: `${g.preenchidos} preenchidos` },
                  { valor: g.total - g.preenchidos, cor: '#dfe8ee', label: `${g.total - g.preenchidos} em falta` },
                ]}
              />
            </span>

            <span className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-ink-faint">
              <span>
                {numero(g.preenchidos)} de {numero(g.total)} objetivos
              </span>
              <span className="tabular-nums">{numero(g.metasQuantificadas)} metas</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

type Celula = { escola: string; dimensaoChave: string; total: number; preenchidos: number; metas: number };

function corCelula(pct: number): string {
  // Escala expandida e suave: cores mais contrastadas para melhor legibilidade.
  const alfa = 0.10 + (pct / 100) * 0.55;
  return `rgba(0, 92, 141, ${alfa.toFixed(3)})`;
}

export function MapaCalor({
  escolas,
  dimensoes,
  celulas,
}: {
  escolas: string[];
  dimensoes: { chave: string; nome: string }[];
  celulas: Celula[];
}) {
  const valor = (escola: string, chave: string) => celulas.find((c) => c.escola === escola && c.dimensaoChave === chave);

  return (
    <section className={`${CARTAO} overflow-hidden`} aria-labelledby="mapa-calor">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e9eff4] px-4 py-3">
        <div>
          <h2 id="mapa-calor" className={TITULO}>
            Preenchimento por escola e dimensão
          </h2>
          <p className="mt-0.5 text-[11px] text-ink-faint">Cada célula é a percentagem de objetivos preenchidos. Clique para abrir a lista.</p>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-ink-faint" aria-hidden>
          <span>0%</span>
          <span className="h-2.5 w-6 rounded-sm" style={{ background: corCelula(0) }} />
          <span className="h-2.5 w-6 rounded-sm" style={{ background: corCelula(35) }} />
          <span className="h-2.5 w-6 rounded-sm" style={{ background: corCelula(70) }} />
          <span className="h-2.5 w-6 rounded-sm" style={{ background: corCelula(100) }} />
          <span>100%</span>
        </div>
      </div>

      <div className="overflow-x-auto p-4">
        <table className="w-full min-w-[520px] border-separate border-spacing-1">
          <thead>
            <tr>
              <th className="w-[22%]" />
              {dimensoes.map((d) => (
                <th key={d.chave} className="pb-1 text-center text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
                  {d.nome.charAt(0)}
                </th>
              ))}
              <th className="pb-1 text-right text-[10px] font-semibold uppercase tracking-wider text-ink-faint">Total</th>
            </tr>
          </thead>
          <tbody>
            {escolas.map((escola) => {
              const totais = celulas.filter((c) => c.escola === escola);
              const total = totais.reduce((a, c) => a + c.total, 0);
              const preenchidos = totais.reduce((a, c) => a + c.preenchidos, 0);
              const pct = total ? (preenchidos / total) * 100 : 0;
              return (
                <tr key={escola}>
                  <th scope="row" className="pr-2 text-left text-[11px] font-semibold leading-snug text-ink-soft">
                    {escola}
                  </th>
                  {dimensoes.map((d) => {
                    const c = valor(escola, d.chave);
                    const p = c && c.total ? (c.preenchidos / c.total) * 100 : 0;
                    if (!c || c.total === 0) {
                      return (
                        <td key={d.chave} className="text-center">
                          <span className="flex h-11 items-center justify-center rounded-md border border-dashed border-[#e3eaf0] text-[10px] text-ink-faint">
                            -
                          </span>
                        </td>
                      );
                    }
                    return (
                      <td key={d.chave} className="text-center">
                        <Link
                          href={`/objetivos?escola=${encodeURIComponent(escola)}&dimensao=${d.chave}`}
                          title={`${escola} · ${d.nome}: ${c.preenchidos} de ${c.total} preenchidos · ${c.metas} metas quantificadas`}
                          className="flex h-11 flex-col items-center justify-center rounded-md text-[13px] font-semibold tabular-nums no-underline transition-transform hover:scale-[1.03]"
                          style={{ background: corCelula(p), color: '#172b3a' }}
                        >
                          {Math.round(p)}%
                          <span className="text-[10px] font-medium opacity-85">
                            {c.preenchidos}/{c.total}
                          </span>
                        </Link>
                      </td>
                    );
                  })}
                  <td className="pl-1 text-right">
                    <span className="block text-[13px] font-semibold tabular-nums text-ink">{percentagem(pct, 0)}</span>
                    <span className="block text-[9px] text-ink-faint">
                      {preenchidos}/{total}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function Pendencias({ grupos }: { grupos: Grupo[] }) {
  const lista = [...grupos].sort((a, b) => b.porPreencher - a.porPreencher || a.nome.localeCompare(b.nome, 'pt')).slice(0, 6);
  const max = Math.max(1, ...lista.map((g) => g.porPreencher));

  return (
    <section className={`${CARTAO} overflow-hidden`} aria-labelledby="pendencias">
      <div className="flex items-center justify-between gap-2 border-b border-[#e9eff4] px-4 py-3">
        <h2 id="pendencias" className={TITULO}>
          Mais objetivos por preencher
        </h2>
        <Link href="/docentes?ordenar=cobertura" className="text-[11px] font-semibold text-primary-600 no-underline hover:underline">
          Ver docentes
        </Link>
      </div>
      <ul className="divide-y divide-[#eef3f7]">
        {lista.map((g) => (
          <li key={g.chave}>
            <Link
              href={`/docentes/${g.chave}`}
              className="flex items-center gap-3 px-4 py-2 no-underline transition-colors hover:bg-[#f9fbfd]"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-medium leading-snug text-ink">{g.nome}</span>
                <span className="mt-1 flex items-center gap-2">
                  <span className="h-1 w-full max-w-[120px] overflow-hidden rounded-full bg-[#eef2f5]">
                    <span
                      className="block h-full rounded-full"
                      style={{ width: `${(g.porPreencher / max) * 100}%`, background: COR.porPreencher }}
                    />
                  </span>
                  <span className="flex-none text-[10px] text-ink-faint">{g.total} objetivos</span>
                </span>
              </span>
              <span className="flex-none text-right">
                <span className="block text-sm font-semibold tabular-nums text-ink">{g.porPreencher}</span>
                <span className="block text-[9px] uppercase tracking-wide text-ink-faint">em falta</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DistribuicaoDocentes({ grupos }: { grupos: Grupo[] }) {
  const max = Math.max(1, ...grupos.map((g) => g.total));
  return (
    <section className={`${CARTAO} flex flex-col`} aria-labelledby="distribuicao">
      <div className="flex items-center justify-between gap-2 border-b border-[#e9eff4] px-4 py-3">
        <h2 id="distribuicao" className={TITULO}>
          Objetivos por docente
        </h2>
        <span className="text-[10px] text-ink-faint">{grupos.length} docentes</span>
      </div>
      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="flex h-24 items-end gap-[2px]" role="img" aria-label="Número de objetivos por docente">
          {grupos.map((g) => (
            <Link
              key={g.chave}
              href={`/docentes/${g.chave}`}
              title={`${g.nome}: ${g.total} objetivos`}
              className="group flex flex-1 items-end"
              style={{ height: '100%' }}
            >
              <span
                className="w-full rounded-t-[2px] bg-primary-200 transition-colors group-hover:bg-primary-500"
                style={{ height: `${Math.max(8, (g.total / max) * 100)}%` }}
              />
            </Link>
          ))}
        </div>
        <p className="mt-2 flex justify-between text-[10px] text-ink-faint">
          <span>menos objetivos</span>
          <span>até {max}</span>
        </p>
      </div>
    </section>
  );
}

export function OrigemMetas({ origens, total }: { origens: { nome: string; total: number }[]; total: number }) {
  const cores = ['#005c8d', '#0085ca', '#5ba7d6', '#c3ced8', '#e2a94a'];
  return (
    <section className={`${CARTAO} flex flex-col`} aria-labelledby="origens">
      <div className="border-b border-[#e9eff4] px-4 py-3">
        <h2 id="origens" className={TITULO}>
          Origem da meta
        </h2>
      </div>
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex h-3 w-full gap-[2px] overflow-hidden rounded-full bg-[#eef2f5]">
            {origens.map((o, i) => (
              <span
                key={o.nome}
                title={`${o.nome}: ${o.total}`}
                style={{ width: `${(o.total / Math.max(1, total)) * 100}%`, background: cores[i % cores.length] }}
              />
            ))}
          </div>
          <ul className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {origens.map((o, i) => (
              <li key={o.nome} className="flex items-start justify-between gap-3 text-[11px]">
                <span className="flex min-w-0 items-start gap-1.5 text-ink-soft">
                  <span className="mt-1 h-2 w-2 flex-none rounded-full" style={{ background: cores[i % cores.length] }} aria-hidden />
                  <span className="leading-snug">{o.nome}</span>
                </span>
                <span className="flex-none font-semibold tabular-nums text-ink">{numero(o.total)}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-3 text-[10px] leading-snug text-ink-faint">Indica se a meta foi proposta pelo docente ou sinalizada pela DEA.</p>
      </div>
    </section>
  );
}

export function NotasDea({ notas, total }: { notas: { nome: string; total: number }[]; total: number }) {
  return (
    <section className={`${CARTAO} flex flex-col`} aria-labelledby="notas">
      <div className="flex items-center justify-between gap-2 border-b border-[#e9eff4] px-4 py-3">
        <h2 id="notas" className={TITULO}>
          Notas DEA
        </h2>
        <Link href="/objetivos?nota=COM" className="text-[11px] font-semibold text-primary-600 no-underline hover:underline">
          Ver linhas
        </Link>
      </div>
      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="flex items-baseline gap-2">
          <span className="text-[26px] font-semibold leading-none tabular-nums text-ink">{numero(total)}</span>
          <span className="text-[11px] text-ink-faint">linhas sinalizadas</span>
        </div>
        <ul className="mt-3 space-y-1.5">
          {notas.map((n) => (
            <li key={n.nome} className="flex items-start justify-between gap-3 text-[11px]">
              <span className="flex min-w-0 items-start gap-1.5 text-ink-soft">
                <span className="mt-1 h-1.5 w-1.5 flex-none rounded-full" style={{ background: COR.nota }} aria-hidden />
                <span className="leading-snug">{n.nome}</span>
              </span>
              <span className="flex-none font-semibold tabular-nums text-ink">{n.total}</span>
            </li>
          ))}
          {notas.length === 0 ? <li className="text-[11px] text-ink-soft">Sem notas registadas.</li> : null}
        </ul>
      </div>
    </section>
  );
}
