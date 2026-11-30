import Link from 'next/link';
import { PageHeader } from '@/components/ui';
import {
  DistribuicaoDocentes,
  Dimensoes,
  MapaCalor,
  NotasDea,
  OrigemMetas,
  Panorama,
  Pendencias,
} from '@/components/estatisticas';
import { TabelaDocentes } from '@/components/TabelaDocentes';
import { numero } from '@/lib/format';
import { carregarVisao } from '@/lib/visao';
import { metaEstado, preenchimentoEstado } from '@/lib/status';
import { notasDea, origensDe, porDimensao, porDocente, porEscola, resumo } from '@/lib/pitd';

export const metadata = { title: 'Estatísticas' };
export const dynamic = 'force-dynamic';

export default async function EstatisticasPage() {
  const { objetivos, dimensoes, docentes } = await carregarVisao();
  const r = resumo(objetivos);
  const dimensao = porDimensao(objetivos, dimensoes);
  const docentesGrupos = porDocente(objetivos);
  const escolas = porEscola(objetivos).map((e) => e.nome);
  const origens = origensDe(objetivos);
  const notas = notasDea(objetivos);
  const totalNotas = notas.reduce((acc, n) => acc + n.total, 0);

  const chaveDimensao = new Map(dimensoes.map((d) => [d.nome, d.chave]));
  const mapa = new Map<string, { total: number; preenchidos: number; metas: number }>();
  for (const o of objetivos) {
    const chave = `${o.escola}|${chaveDimensao.get(o.dimensao) ?? o.dimensao}`;
    const atual = mapa.get(chave) ?? { total: 0, preenchidos: 0, metas: 0 };
    atual.total += 1;
    if (preenchimentoEstado(o.preenchido) === 'PREENCHIDO') atual.preenchidos += 1;
    if (metaEstado(o.metaQuantificada, o.meta) === 'QUANTIFICADA') atual.metas += 1;
    mapa.set(chave, atual);
  }
  const celulas = [...mapa.entries()].map(([chave, valor]) => {
    const [escola, dimensaoChave] = chave.split('|');
    return { escola, dimensaoChave, ...valor };
  });

  const escolaDoDocente = new Map(docentes.map((d) => [d.chave, d.escola]));

  return (
    <div>
      <PageHeader
        title="Estatísticas"
        actions={
          <Link href="/docentes" className="btn-secondary no-underline">
            Docentes
          </Link>
        }
      />

      <Panorama resumo={r} docentes={docentes.length} notas={totalNotas} />

      <div className="mt-4">
        <Dimensoes grupos={dimensao} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <MapaCalor escolas={escolas} dimensoes={dimensoes} celulas={celulas} />
        </div>
        <div className="lg:col-span-5">
          <Pendencias grupos={docentesGrupos} />
        </div>

        <div className="lg:col-span-4">
          <DistribuicaoDocentes grupos={docentesGrupos} />
        </div>
        <div className="lg:col-span-4">
          <OrigemMetas origens={origens} total={r.total} />
        </div>
        <div className="lg:col-span-4">
          <NotasDea notas={notas} total={totalNotas} />
        </div>
      </div>

      <section className="mt-4 overflow-hidden rounded-xl border border-[#e3eaf0] bg-white shadow-[0_1px_2px_rgba(16,42,64,0.05)]">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#e9eff4] px-4 py-3">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
            Preenchimento por docente
          </h2>
          <span className="text-[11px] text-ink-faint">
            {numero(docentesGrupos.length)} docentes · ordem alfabética
          </span>
        </div>
        <TabelaDocentes
          linhas={docentesGrupos.map((d) => ({
            chave: d.chave,
            nome: d.nome,
            escola: escolaDoDocente.get(d.chave) ?? '-',
            total: d.total,
            preenchidos: d.preenchidos,
            porPreencher: d.porPreencher,
            metasQuantificadas: d.metasQuantificadas,
            cobertura: d.cobertura,
            coberturaMeta: d.coberturaMeta,
          }))}
        />
      </section>
    </div>
  );
}
