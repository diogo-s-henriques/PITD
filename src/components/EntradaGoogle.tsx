import type { ReactNode } from 'react';
import { EntradaAuth } from '@/components/entrada-auth';
import styles from './EntradaGoogle.module.css';

const ERROS: Record<string, string> = {
  config: 'A autenticação Google ainda não está configurada. Contacte a administração.',
  state: 'A sessão de autenticação expirou. Tente novamente.',
  google: 'Não foi possível concluir a autenticação com a Google. Tente novamente.',
  dominio: 'Utilize uma conta Google do domínio institucional do ISEC Lisboa.',
  'nao-autorizado': 'Esta conta Google não está autorizada na plataforma. Contacte a administração.',
  inativo: 'A sua conta está inativa. Contacte a administração.',
  email: 'A conta Google não devolveu um email verificado. Tente novamente.',
};

export function EntradaGoogle({ erro, quickAccess }: { erro?: string; quickAccess?: ReactNode }) {
  const erroTraduzido = erro ? (ERROS[erro] ?? ERROS.google) : undefined;

  return (
    <EntradaAuth
      className={styles.page}
      signInHref="/api/auth/google"
      bannerSrc="/banner-intranet.png"
      bannerHeight={96}
      logo={
        <img
          src="/logos/35_anos_azul.png"
          alt="ISEC Lisboa - 35 anos"
          width={378}
          height={534}
        />
      }
      error={erroTraduzido}
      quickAccess={quickAccess}
      quickAccessPlacement="bottom-left"
      theme={{ primary: '#204195', primaryHover: '#172c64', focus: '#005c8d' }}
    />
  );
}
