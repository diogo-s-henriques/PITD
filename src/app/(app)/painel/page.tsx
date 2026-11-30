import { Badge } from '@/components/ui';
import { DashboardPitd, type ObjetivoPainel } from '@/components/dashboard/DashboardPitd';
import { metaEstado, preenchimentoEstado } from '@/lib/status';
import { carregarVisao } from '@/lib/visao';
import { notasDea, origensDe, resumo } from '@/lib/pitd';
import { numero } from '@/lib/format';

export const metadata = { title: 'Dashboard' };
export const dynamic = 'force-dynamic';

export default async function PainelPage() {
  const { objetivos, docentes, dimensoes, meta } = await carregarVisao();
  const r = resumo(objetivos);
  const chaveDimensao = new Map(dimensoes.map((d) => [d.nome, d.chave]));

  const lista: ObjetivoPainel[] = objetivos.map((o) => ({
    id: o.id,
    codigo: `${o.dimensao.charAt(0)}${o.numero}`,
    categoria: o.categoria,
    objetivo: o.objetivo,
    docente: o.docente,
    docenteChave: o.docenteChave,
    escola: o.escola,
    dimensao: o.dimensao,
    dimensaoChave: chaveDimensao.get(o.dimensao) ?? o.dimensao,
    preenchimento: preenchimentoEstado(o.preenchido),
    meta: metaEstado(o.metaQuantificada, o.meta),
  }));

  return (
    <div>
      <div className="mb-5 border-b border-line pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl">Objetivos PITD</h1>
            <p className="mt-1 text-sm text-ink-soft">
              Plano Individual de Trabalho Docente · {numero(r.total)} objetivos de {numero(docentes.length)} docentes
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="info">Fonte: {meta.fonte}</Badge>
            <Badge tone="neutro">{dimensoes.length} dimensões</Badge>
          </div>
        </div>
      </div>

      <DashboardPitd
        objetivos={lista}
        totalMetasQuantificadas={r.metasQuantificadas}
        notas={notasDea(objetivos)}
        origens={origensDe(objetivos)}
      />
    </div>
  );
}
