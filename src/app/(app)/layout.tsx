import Link from 'next/link';
import { NAV } from '@/lib/nav';
import { Sidebar } from '@/components/Sidebar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  // O cabeçalho não depende de sessão: a aplicação é de consulta institucional.
  const alturaTopo = 58;

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 no-print">
        <div className="relative flex h-[58px] items-stretch bg-[linear-gradient(90deg,#204195_0%,#135caa_52%,#0b74bd_100%)]">
          <div className="relative flex w-[190px] flex-none items-center justify-start px-4 sm:w-[236px] lg:justify-center lg:px-3">
            <Link href="/painel" className="flex items-center no-underline" aria-label="Ir para o painel">
              <img src="/logos/35_anos_branco.png" alt="ISEC Lisboa · 35 anos" className="h-8 w-auto" />
            </Link>
          </div>

          <div className="relative flex min-w-0 flex-1 items-center justify-between gap-4 px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="hidden text-base font-semibold text-white [text-shadow:0_1px_3px_rgba(191,219,254,0.6)] lg:inline">
                Objetivos PITD
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-xs font-semibold text-white"
                  aria-hidden
                >
                  IL
                </span>
                <div className="hidden leading-tight md:block">
                  <div className="text-[13px] font-semibold text-white">ISEC Lisboa</div>
                  <div className="max-w-[230px] truncate text-[11px] text-[#eaf2f8]">Objetivos dos docentes</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside
          className="sticky hidden w-[236px] flex-none flex-col overflow-hidden bg-[linear-gradient(180deg,#204195_0%,#135caa_52%,#0b74bd_100%)] px-3 pb-2 pt-5 lg:flex no-print"
          style={{ top: alturaTopo, height: `calc(100vh - ${alturaTopo}px)` }}
        >
          <div className="min-h-0 flex-1 overflow-y-auto">
            <Sidebar groups={NAV} />
          </div>
          <div className="mt-auto flex-none border-t border-white/10 px-2.5 pb-0 pt-3 text-[10px] leading-relaxed text-[#b9c9ea]">
            <p className="font-semibold text-white/80">ISEC Lisboa</p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mx-auto max-w-app px-4 py-5 lg:px-7">
            <details className="mb-4 lg:hidden">
              <summary className="cursor-pointer border border-line bg-surface px-3 py-2 text-sm font-semibold">Menu</summary>
              <div className="border border-t-0 border-line bg-[linear-gradient(180deg,#204195_0%,#135caa_52%,#0b74bd_100%)] p-3">
                <Sidebar groups={NAV} />
              </div>
            </details>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
