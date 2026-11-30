import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Badge,
  InfoRow,
  MetaBadge,
  PageHeader,
  Panel,
  PreenchimentoBadge,
} from '@/components/ui';
import { itensMeta } from '@/lib/format';
import { carregarDados } from '@/lib/dados';
import { obterObjetivo, objetivoAnterior, objetivoSeguinte } from '@/lib/pitd';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { objetivos } = await carregarDados();
  const objetivo = obterObjetivo(objetivos, id);
  return { title: objetivo ? `${objetivo.categoria || 'Objetivo'} · PITD` : 'Objetivo' };
}

export default async function ObjetivoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { objetivos } = await carregarDados();
  const objetivo = obterObjetivo(objetivos, id);
  if (!objetivo) notFound();

  const anterior = objetivoAnterior(objetivos, objetivo.id);
  const seguinte = objetivoSeguinte(objetivos, objetivo.id);
  const meta = itensMeta(objetivo.meta);

  return (
    <div>
      <PageHeader
        breadcrumb={
          <Link href="/objetivos">
            ← Objetivos · <span className="font-normal text-ink-faint">{objetivo.dimensao.charAt(0)}{objetivo.numero}</span>
          </Link>
        }
        title={objetivo.categoria || `Objetivo ${objetivo.numero}`}
        aside={
          <div className="flex flex-wrap items-center gap-2">
            <PreenchimentoBadge valor={objetivo.preenchido} />
            <MetaBadge metaQuantificada={objetivo.metaQuantificada} meta={objetivo.meta} />
          </div>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-line py-2 text-xs text-ink-soft">
        <span>
          Docente{' '}
          <Link href={`/docentes/${objetivo.docenteChave}`} className="font-semibold text-ink no-underline hover:underline">
            {objetivo.docente}
          </Link>
        </span>
        <span>
          Escola <strong className="ml-1 text-ink">{objetivo.escola}</strong>
        </span>
        <span>
          Dimensão <strong className="ml-1 text-ink">{objetivo.dimensao}</strong>
        </span>
        <div className="ml-auto flex items-center gap-2">
          <Badge tone="neutro">Nº {objetivo.numero}</Badge>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <Panel title="Objetivo" bodyClassName="p-3">
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div>
              <p className="eyebrow">Objetivo</p>
              <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed">
                {objetivo.objetivo || 'Objetivo por preencher no PITD.'}
              </p>

              <div className="mt-4 border-t border-line pt-3">
                <p className="eyebrow">Indicadores (com metas definidas e quantificadas)</p>
                <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-ink-soft">
                  {objetivo.indicadores || '-'}
                </p>
              </div>

              <div className="mt-4 border-t border-line pt-3">
                <p className="eyebrow">Meta</p>
                {meta.length === 0 ? (
                  <p className="mt-1 text-sm text-ink-soft">Sem meta definida.</p>
                ) : meta.length === 1 ? (
                  <p className="mt-1 break-words text-sm leading-relaxed text-ink">{meta[0]}</p>
                ) : (
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-sm leading-relaxed text-ink">
                    {meta.map((item, indice) => (
                      <li key={`${indice}-${item}`} className="break-words">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {objetivo.observacoes ? (
                <div className="mt-4 border-t border-line pt-3">
                  <p className="eyebrow">Observações</p>
                  <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-ink-soft">
                    {objetivo.observacoes}
                  </p>
                </div>
              ) : null}

              {objetivo.indicadorDea ? (
                <div className="mt-4 border-t border-line pt-3">
                  <p className="eyebrow">Indicador quantificado (com meta definida) · DEA</p>
                  <p className="mt-1 break-words text-sm leading-relaxed text-ink-soft">{objetivo.indicadorDea}</p>
                </div>
              ) : null}

              {objetivo.notaDea ? (
                <div className="mt-4 border-l-2 border-estado-info-line bg-estado-info-bg px-3 py-2 text-sm leading-relaxed text-estado-info">
                  <span className="font-semibold">Nota DEA: </span>
                  {objetivo.notaDea}
                </div>
              ) : null}
            </div>

            <div className="border-t border-line pt-4 xl:border-l xl:border-t-0 xl:pl-5 xl:pt-0">
              <p className="eyebrow">Detalhes</p>
              <dl className="mt-2">
                <InfoRow label="Docente" stacked>
                  {objetivo.docente}
                </InfoRow>
                <InfoRow label="Escola" stacked>
                  {objetivo.escola}
                </InfoRow>
                <InfoRow label="Dimensão" stacked>
                  {objetivo.dimensao}
                </InfoRow>
                <InfoRow label="Categoria" stacked>
                  {objetivo.categoria || '-'}
                </InfoRow>
                <InfoRow label="Preenchido" stacked>
                  <PreenchimentoBadge valor={objetivo.preenchido} />
                </InfoRow>
                <InfoRow label="Origem da meta" stacked>
                  {objetivo.origemMeta || '-'}
                </InfoRow>
                <InfoRow label="Meta quantificada (estimativa DEA)" stacked>
                  {objetivo.metaQuantificada || '-'}
                </InfoRow>
                <InfoRow label="Realizado" stacked>
                  {objetivo.realizado || 'Sem registo'}
                </InfoRow>
                <InfoRow label="Cumprido?" stacked>
                  {objetivo.cumprido || 'Sem avaliação'}
                </InfoRow>
                <InfoRow label="Fonte" stacked>
                  {objetivo.fonte || '-'}
                </InfoRow>
              </dl>
            </div>
          </div>
        </Panel>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          {anterior ? (
            <Link href={`/objetivos/${anterior.id}`} className="btn-secondary no-underline">
              ← {anterior.dimensao.charAt(0)}
              {anterior.numero} · {anterior.docente.split(' ')[0]}
            </Link>
          ) : (
            <span />
          )}
          {seguinte ? (
            <Link href={`/objetivos/${seguinte.id}`} className="btn-secondary no-underline">
              {seguinte.dimensao.charAt(0)}
              {seguinte.numero} · {seguinte.docente.split(' ')[0]} →
            </Link>
          ) : (
            <span />
          )}
        </div>
      </div>
    </div>
  );
}
