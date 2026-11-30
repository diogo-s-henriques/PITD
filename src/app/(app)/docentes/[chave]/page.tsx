import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Kpi } from '@/components/charts';
import {
  Badge,
  MetaBadge,
  PageHeader,
  Panel,
  PreenchimentoBadge,
  ProgressBar,
} from '@/components/ui';
import { numero, percentagem, plural } from '@/lib/format';
import { carregarVisao } from '@/lib/visao';
import { obterDocente, porDimensao, resumo } from '@/lib/pitd';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ chave: string }> }) {
  const { chave } = await params;
  const { docentes } = await carregarVisao();
  const docente = obterDocente(docentes, chave);
  return { title: docente ? docente.nome : 'Docente' };
}

export default async function DocentePage({ params }: { params: Promise<{ chave: string }> }) {
  const { chave } = await params;
  const { docentes, objetivos, dimensoes } = await carregarVisao();
  const docente = obterDocente(docentes, chave);
  if (!docente) notFound();

  const doDocente = objetivos.filter((o) => o.docenteChave === docente.chave);
  const r = resumo(doDocente);
  const grupos = porDimensao(doDocente, dimensoes);

  return (
    <div>
      <PageHeader
        breadcrumb={
          <Link href="/docentes">
            ← Docentes · <span className="font-normal text-ink-faint">{docente.escola}</span>
          </Link>
        }
        title={docente.nome}
        aside={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="info">{docente.escola}</Badge>
            <Badge tone="neutro">{plural(r.total, 'objetivo', 'objetivos')}</Badge>
          </div>
        }
        actions={
          <Link href={`/objetivos?docente=${docente.chave}`} className="btn-secondary no-underline">
            Ver na lista de objetivos
          </Link>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Objetivos" value={r.total} />
        <Kpi label="Preenchidos" value={`${r.preenchidos} de ${r.total}`} />
        <Kpi label="Metas quantificadas" value={`${r.metasQuantificadas} de ${r.total}`} />
        <Kpi label="Preenchimento" value={percentagem(r.cobertura, 1)} accent>
          <div className="mt-2">
            <ProgressBar value={r.cobertura} height={5} />
          </div>
        </Kpi>
      </div>

      <div className="flex flex-col gap-4">
        {grupos.map((grupo) => {
          const lista = doDocente.filter((o) => o.dimensao === grupo.nome);
          return (
            <Panel
              key={grupo.chave}
              title={grupo.nome}
              actions={
                <span className="flex items-center gap-2 text-[11px] text-ink-faint">
                  <span className="tabular-nums">
                    {grupo.preenchidos} de {grupo.total} preenchidos
                  </span>
                  <span className="h-1.5 w-16 overflow-hidden rounded-full bg-[#eef2f5]">
                    <span
                      className="block h-full rounded-full"
                      style={{ width: `${grupo.cobertura}%`, background: grupo.cobertura >= 100 ? '#1f7a4d' : '#0085ca' }}
                    />
                  </span>
                </span>
              }
              bodyClassName="p-0"
            >
              <div className="overflow-x-auto">
                <table className="table table-compact min-w-[860px]">
                  <thead>
                    <tr>
                      <th className="w-[30%]">Categoria</th>
                      <th className="w-[34%]">Objetivo</th>
                      <th className="w-[20%]">Meta</th>
                      <th className="w-[16%]">Estado</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((o) => (
                      <tr key={o.id}>
                        <td className="text-[11px] leading-[1.4]">
                          <Link
                            href={`/objetivos/${o.id}`}
                            className="text-ink no-underline hover:underline"
                            title={o.categoria}
                          >
                            <span className="line-clamp-2">{o.categoria || '-'}</span>
                          </Link>
                        </td>
                        <td className="max-w-[340px] text-[11px] leading-[1.4] text-ink-soft">
                          <span className="line-clamp-2" title={o.objetivo}>
                            {o.objetivo || 'Objetivo por preencher'}
                          </span>
                        </td>
                        <td className="max-w-[220px] text-[10px] leading-[1.4] text-ink-soft">
                          <span className="line-clamp-2" title={o.meta}>
                            {o.meta || '-'}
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
                          >
                            →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          );
        })}

        <p className="text-[11px] text-ink-faint">
          {numero(doDocente.length)} objetivos registados em {dimensoes.length} dimensões · {docente.escola}
        </p>
      </div>
    </div>
  );
}
