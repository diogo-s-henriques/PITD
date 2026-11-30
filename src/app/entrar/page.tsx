import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { EntradaGoogle } from '@/components/EntradaGoogle';
import { getSessao } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Entrar',
  robots: { index: false, follow: false },
};

export default async function EntrarPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string | string[] }>;
}) {
  if (await getSessao()) redirect('/painel');

  const sp = await searchParams;
  const erro = typeof sp.erro === 'string' ? sp.erro : undefined;

  return <EntradaGoogle erro={erro} />;
}
