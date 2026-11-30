'use server';

import { redirect } from 'next/navigation';
import { terminarSessao } from '@/lib/auth';

export async function sair(): Promise<void> {
  await terminarSessao();
  redirect('/entrar');
}
