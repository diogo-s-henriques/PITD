import Link from 'next/link';
import { PageHeader, Panel, ProgressBar } from '@/components/ui';
import { FiltrosBarra } from '@/components/FiltrosBarra';
import { Kpi } from '@/components/charts';
import { normalizar, numero, percentagem, plural } from '@/lib/format';
import { carregarVisao } from '@/lib/visao';
import { escolasDe, porDocente, resumo, um, type RawParams } from '@/lib/pitd';

export const metadata = { title: 'Docentes' };
export const dynamic = 'force-dynamic';

export default async function DocentesPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const sp = await searchParams;
  const termo = normalizar(um(sp, 'q'));
  const escola = um(sp, 'escola');
  const ordenar = um(sp, 'ordenar');

  const { docentes, objetivos } = await carregarVisao();
  const escolas = escolasDe(objetivos);

  let grupos = porDocente(objetivos);
  if (termo) grupos = grupos.filter((g) => normalizar(g.nome).includes(termo) || normalizar(g.chave).includes(termo));
  if (escola) grupos = grupos.filter((g) => (docentes.find((d) => d.chave === g.chave)?.escola ?? '') === escola);
  if (ordenar === 'cobertura') {
    grupos = [...grupos].sort((a, b) => a.cobertura - b.cobertura || a.nome.localeCompare(b.nome, 'pt'));
  } else if (ordenar === 'metas') {
    grupos = [...grupos].sort((a, b) => b.metasQuantificadas - a.metasQuantificadas || a.nome.localeCompare(b.nome, 'pt'));
  }

  const r = resumo(objetivos);
  const escolaDoDocente = new Map(docentes.map((d) => [d.chave, d.escola]));

  return (
    <div>
      <PageHeader
        title="Docentes"
        actions={
          <Link href="/estatisticas" className="btn-secondary no-underline">
            Estatísticas
          </Link>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Docentes" value={docentes.length} />
        <Kpi label="Objetivos no PITD" value={numero(r.total)} />
        <Kpi label="Objetivos preenchidos" value={`${numero(r.preenchidos)} de ${numero(r.total)}`} accent />
        <Kpi label="Metas quantificadas" value={`${numero(r.metasQuantificadas)} de ${numero(r.total)}`} />
      </div>

      <FiltrosBarra
        acao="/docentes"
        limparHref="/docentes"
        resultados={plural(grupos.length, 'docente', 'docentes')}
        colunas={4}
        campos={[
          {
            name: 'q',
            label: 'Pesquisar docente',
            tipo: 'text',
            value: um(sp, 'q'),
            placeholder: 'Nome do docente',
            span: 2,
          },
          {
            name: 'escola',
            label: 'Escola',
            tipo: 'select',
            value: escola,
            opcoes: [{ value: '', label: 'Todas as escolas' }, ...escolas.map((e) => ({ value: e, label: e }))],
          },
          {
            name: 'ordenar',
            label: 'Ordenar por',
            tipo: 'select',
            value: ordenar,
            secundario: true,
            opcoes: [
              { value: '', label: 'Ordem do PITD' },
              { value: 'cobertura', label: 'Menor preenchimento' },
              { value: 'metas', label: 'Mais metas quantificadas' },
            ],
          },
        ]}
      />

      <Panel title={plural(grupos.length, 'docente', 'docentes')} bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="table table-compact min-w-[900px]">
            <colgroup>
              <col style={{ width: '33%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '24%' }} />
              <col style={{ width: '8%' }} />
            </colgroup>
            <thead>
              <tr>
                <th>Docente</th>
                <th>Escola</th>
                <th>Objetivos</th>
                <th>Metas quantificadas</th>
                <th>Preenchimento</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {grupos.map((g) => (
                <tr key={g.chave}>
                  <td>
                    <Link href={`/docentes/${g.chave}`} className="text-ink no-underline hover:underline">
                      {g.nome}
                    </Link>
                  </td>
                  <td className="text-[11px] text-ink-soft">{escolaDoDocente.get(g.chave) ?? '-'}</td>
                  <td className="tabular-nums text-ink-soft">{g.total}</td>
                  <td className="tabular-nums text-ink-soft">
                    {g.metasQuantificadas}
                    <span className="ml-1 text-[10px] text-ink-faint">({percentagem(g.coberturaMeta, 0)})</span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="w-10 flex-none text-right text-[11px] font-semibold tabular-nums">
                        {percentagem(g.cobertura, 1)}
                      </span>
                      <div className="w-full min-w-[90px]">
                        <ProgressBar value={g.cobertura} height={5} />
                      </div>
                    </div>
                  </td>
                  <td className="text-right">
                    <Link
                      href={`/docentes/${g.chave}`}
                      className="text-xs font-semibold text-primary-600 no-underline hover:underline"
                      aria-label={`Abrir ${g.nome}`}
                    >
                      →
                    </Link>
                  </td>
                </tr>
              ))}
              {grupos.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-ink-soft">
                    Sem docentes para os filtros selecionados.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
