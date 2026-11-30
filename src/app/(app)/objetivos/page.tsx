import Link from 'next/link';
import { MetaBadge, PageHeader, Panel, PreenchimentoBadge } from '@/components/ui';
import { FiltrosBarra } from '@/components/FiltrosBarra';
import { plural, truncar } from '@/lib/format';
import { carregarDados } from '@/lib/dados';
import {
  escolasDe,
  filtrarObjetivos,
  nomeCurtoDimensao,
  parseFiltros,
  type RawParams,
} from '@/lib/pitd';
import { META_LABEL, PREENCHIMENTO_LABEL, PREENCHIMENTO_ESTADOS, META_ESTADOS } from '@/lib/status';

export const metadata = { title: 'Objetivos' };
export const dynamic = 'force-dynamic';

export default async function ObjetivosPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const sp = await searchParams;
  const filtros = parseFiltros(sp);
  const { objetivos, docentes, dimensoes } = await carregarDados();
  const escolas = escolasDe(objetivos);
  const todos = filtrarObjetivos(filtros, objetivos, dimensoes);

  const porPagina = 12;
  const totalPaginas = Math.max(1, Math.ceil(todos.length / porPagina));
  const paginaPedida = Number.parseInt(typeof sp.pagina === 'string' ? sp.pagina : '', 10);
  const pagina = Number.isFinite(paginaPedida) ? Math.min(Math.max(1, paginaPedida), totalPaginas) : 1;
  const visiveis = todos.slice((pagina - 1) * porPagina, pagina * porPagina);

  const paramsPagina = new URLSearchParams();
  for (const [chave, valor] of Object.entries(filtros)) {
    if (valor) paramsPagina.set(chave, valor);
  }
  const hrefPagina = (n: number) => {
    const q = new URLSearchParams(paramsPagina);
    q.set('pagina', String(n));
    return `/objetivos?${q.toString()}`;
  };

  const docenteSelecionado = docentes.find((d) => d.chave === filtros.docente);

  return (
    <div>
      <PageHeader
        title="Objetivos do PITD"
        aside={
          docenteSelecionado ? (
            <span className="badge border-estado-info-line bg-estado-info-bg text-estado-info">
              {docenteSelecionado.nome}
            </span>
          ) : null
        }
      />

      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/objetivos"
            className={`border px-3 py-1 text-xs font-semibold no-underline ${
              filtros.dimensao ? 'border-line bg-surface text-ink-soft' : 'border-primary-500 bg-primary-50 text-primary-700'
            }`}
          >
            Todas
          </Link>
          {dimensoes.map((d) => (
            <Link
              key={d.chave}
              href={`/objetivos?dimensao=${d.chave}`}
              title={d.nome}
              className={`border px-3 py-1 text-xs font-semibold no-underline ${
                filtros.dimensao === d.chave
                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                  : 'border-line bg-surface text-ink-soft'
              }`}
            >
              {nomeCurtoDimensao(d.nome)}
            </Link>
          ))}
        </div>
        <span className="text-[11px] text-ink-faint">{plural(todos.length, 'objetivo no âmbito', 'objetivos no âmbito')}</span>
      </div>

      <FiltrosBarra
        acao="/objetivos"
        limparHref="/objetivos"
        resultados={plural(todos.length, 'objetivo', 'objetivos')}
        colunas={5}
        campos={[
          {
            name: 'q',
            label: 'Pesquisar objetivo',
            tipo: 'text',
            value: filtros.q,
            placeholder: 'Objetivo, indicador, meta, docente…',
            span: 2,
          },
          {
            name: 'dimensao',
            label: 'Dimensão',
            tipo: 'select',
            value: filtros.dimensao,
            opcoes: [
              { value: '', label: 'Todas as dimensões' },
              ...dimensoes.map((d) => ({ value: d.chave, label: d.nome })),
            ],
          },
          {
            name: 'docente',
            label: 'Docente',
            tipo: 'select',
            value: filtros.docente,
            opcoes: [
              { value: '', label: 'Todos os docentes' },
              ...docentes.map((d) => ({ value: d.chave, label: d.nome })),
            ],
          },
          {
            name: 'escola',
            label: 'Escola',
            tipo: 'select',
            value: filtros.escola,
            opcoes: [
              { value: '', label: 'Todas as escolas' },
              ...escolas.map((e) => ({ value: e, label: e })),
            ],
          },
          {
            name: 'preenchido',
            label: 'Preenchimento',
            tipo: 'select',
            value: filtros.preenchido,
            secundario: true,
            opcoes: [
              { value: '', label: 'Todos os estados' },
              ...PREENCHIMENTO_ESTADOS.map((e) => ({ value: e, label: PREENCHIMENTO_LABEL[e] })),
            ],
          },
          {
            name: 'meta',
            label: 'Meta',
            tipo: 'select',
            value: filtros.meta,
            secundario: true,
            opcoes: [
              { value: '', label: 'Todas as metas' },
              ...META_ESTADOS.map((e) => ({ value: e, label: META_LABEL[e] })),
            ],
          },
          {
            name: 'nota',
            label: 'Nota DEA',
            tipo: 'select',
            value: filtros.nota,
            secundario: true,
            opcoes: [
              { value: '', label: 'Todas as linhas' },
              { value: 'COM', label: 'Com nota DEA' },
              { value: 'SEM', label: 'Sem nota DEA' },
            ],
          },
        ]}
      />

      <Panel
        title={plural(todos.length, 'objetivo', 'objetivos')}
        actions={
          <span className="text-[11px] text-ink-faint">
            Página {pagina} de {totalPaginas}
          </span>
        }
        bodyClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="table table-compact min-w-[1080px]">
            <colgroup>
              <col style={{ width: '29%' }} />
              <col style={{ width: '17%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '17%' }} />
              <col style={{ width: '16%' }} />
              <col style={{ width: '3%' }} />
            </colgroup>
            <thead>
              <tr>
                <th>Objetivo</th>
                <th>Docente</th>
                <th>Dimensão</th>
                <th>Indicador / meta</th>
                <th>Estado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visiveis.map((o) => (
                <tr key={o.id}>
                  <td className="max-w-[340px]">
                    <Link href={`/objetivos/${o.id}`} className="text-ink no-underline hover:underline">
                      <span className="block text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                        {o.categoria || 'Sem categoria'}
                      </span>
                      <span className="mt-0.5 line-clamp-2">{o.objetivo || 'Objetivo por preencher'}</span>
                    </Link>
                  </td>
                  <td className="max-w-[190px] text-[11px] text-ink-soft">
                    <Link
                      href={`/docentes/${o.docenteChave}`}
                      className="block truncate text-ink no-underline hover:underline"
                      title={o.docente}
                    >
                      {o.docente}
                    </Link>
                    <span className="block truncate text-ink-faint">{o.escola}</span>
                  </td>
                  <td className="max-w-[170px] text-[11px] leading-[1.4] text-ink-soft">
                    <span className="line-clamp-2" title={o.dimensao}>
                      {o.dimensao}
                    </span>
                  </td>
                  <td className="max-w-[220px] text-[10px] leading-[1.4] text-ink-soft">
                    <span className="line-clamp-2" title={o.meta || o.indicadores}>
                      {o.meta || o.indicadores || '-'}
                    </span>
                  </td>
                  <td>
                    <PreenchimentoBadge valor={o.preenchido} />
                    <span className="mt-1 block">
                      <MetaBadge metaQuantificada={o.metaQuantificada} meta={o.meta} />
                    </span>
                  </td>
                  <td className="text-right">
                    <Link
                      href={`/objetivos/${o.id}`}
                      className="text-xs font-semibold text-primary-600 no-underline hover:underline"
                      aria-label={`Abrir objetivo ${o.numero}`}
                    >
                      →
                    </Link>
                  </td>
                </tr>
              ))}
              {visiveis.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-ink-soft">
                    Sem objetivos para os filtros selecionados.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        {totalPaginas > 1 ? (
          <div className="flex items-center justify-between gap-2 border-t border-line px-3 py-2 text-[11px] text-ink-faint">
            <span>
              Página {pagina} de {totalPaginas}
            </span>
            <div className="flex gap-1.5">
              {pagina > 1 ? (
                <Link href={hrefPagina(pagina - 1)} className="btn-secondary px-2 py-0.5 text-[11px] no-underline">
                  Anterior
                </Link>
              ) : null}
              {pagina < totalPaginas ? (
                <Link href={hrefPagina(pagina + 1)} className="btn-secondary px-2 py-0.5 text-[11px] no-underline">
                  Seguinte
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}
      </Panel>
    </div>
  );
}
