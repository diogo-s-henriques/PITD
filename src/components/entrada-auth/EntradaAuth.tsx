import type { CSSProperties, ReactNode } from 'react';
import { GoogleIcon } from './GoogleIcon';
import styles from './EntradaAuth.module.css';

export type EntradaAuthTheme = {
  primary?: string;
  primaryHover?: string;
  focus?: string;
  pageBackground?: string;
  cardBackground?: string;
  border?: string;
  shadow?: string;
  buttonText?: string;
  note?: string;
  error?: string;
};

export type EntradaAuthTiming = {
  easing?: string;
  logoDelay?: number;
  logoDuration?: number;
  cardDelay?: number;
  cardDuration?: number;
};

export type EntradaAuthProps = {
  /** URL que inicia o login no projeto consumidor. */
  signInHref: string;
  /** Logótipo a apresentar. Pode ser <img>, <svg> ou <Image>. */
  logo: ReactNode;
  /** Imagem de fundo de uma banda no topo da página (ex.: banner institucional). */
  bannerSrc?: string;
  /** Altura da banda em px (reduzida automaticamente em mobile). */
  bannerHeight?: number;
  logoWidth?: number;
  cardWidth?: number;
  cardWidthMobile?: number;
  gap?: number;
  gapMobile?: number;
  radius?: number;
  /** Deslocamento vertical inicial do logótipo em mobile. */
  mobileLogoShift?: number;
  buttonLabel?: string;
  note?: string;
  /** Mensagem de erro já traduzida pelo projeto consumidor. */
  error?: ReactNode;
  /** Conteúdo extra (ex.: acessos rápidos de demonstração). */
  quickAccess?: ReactNode;
  /** Onde apresentar o acesso rápido. */
  quickAccessPlacement?: 'card' | 'bottom-left';
  ariaLabel?: string;
  providerIcon?: ReactNode;
  theme?: EntradaAuthTheme;
  timing?: EntradaAuthTiming;
  className?: string;
};

const DEFAULT_THEME: Required<EntradaAuthTheme> = {
  primary: '#204195',
  primaryHover: '#172c64',
  focus: '#0085ca',
  pageBackground: '#ffffff',
  cardBackground: '#ffffff',
  border: '#e6ebf0',
  shadow:
    '0 18px 48px rgba(32, 65, 149, 0.07), 0 1px 3px rgba(23, 43, 58, 0.04)',
  buttonText: '#ffffff',
  note: '#748594',
  error: '#a0352c',
};

const DEFAULT_TIMING: Required<EntradaAuthTiming> = {
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  logoDelay: 350,
  logoDuration: 1800,
  cardDelay: 900,
  cardDuration: 1500,
};

type AuthStyle = CSSProperties & Record<`--auth-${string}`, string>;

export function EntradaAuth({
  signInHref,
  logo,
  bannerSrc,
  bannerHeight = 120,
  logoWidth = 122,
  cardWidth = 320,
  cardWidthMobile = 330,
  gap = 44,
  gapMobile = 28,
  radius = 50,
  mobileLogoShift = 79,
  buttonLabel = 'Entrar com Google',
  note = 'Acesso restrito a contas autorizadas.',
  error,
  quickAccess,
  quickAccessPlacement = 'card',
  ariaLabel = 'Autenticação',
  providerIcon,
  theme,
  timing,
  className,
}: EntradaAuthProps) {
  const t = { ...DEFAULT_THEME, ...theme };
  const time = { ...DEFAULT_TIMING, ...timing };
  const logoShift = (cardWidth + gap) / 2;

  const style: AuthStyle = {
    '--auth-page-background': t.pageBackground,
    '--auth-banner-height': `${bannerHeight}px`,
    '--auth-card-background': t.cardBackground,
    '--auth-border': t.border,
    '--auth-shadow': t.shadow,
    '--auth-primary': t.primary,
    '--auth-primary-hover': t.primaryHover,
    '--auth-focus': t.focus,
    '--auth-button-text': t.buttonText,
    '--auth-note': t.note,
    '--auth-error': t.error,
    '--auth-logo-width': `${logoWidth}px`,
    '--auth-card-width': `${cardWidth}px`,
    '--auth-card-width-mobile': `${cardWidthMobile}px`,
    '--auth-gap': `${gap}px`,
    '--auth-gap-mobile': `${gapMobile}px`,
    '--auth-radius': `${radius}px`,
    '--auth-logo-shift': `${logoShift}px`,
    '--auth-logo-shift-mobile': `${mobileLogoShift}px`,
    '--auth-ease': time.easing,
    '--auth-logo-delay': `${time.logoDelay}ms`,
    '--auth-logo-duration': `${time.logoDuration}ms`,
    '--auth-card-delay': `${time.cardDelay}ms`,
    '--auth-card-duration': `${time.cardDuration}ms`,
  };

  return (
    <main
      className={className ? `${styles.page} ${className}` : styles.page}
      style={style}
    >
      {bannerSrc ? (
        <div
          className={styles.banner}
          style={{ backgroundImage: `url('${bannerSrc}')` }}
          aria-hidden
        />
      ) : null}

      <div className={styles.body}>
        <div className={styles.composition}>
          <div className={styles.logo}>{logo}</div>

          <section className={styles.card} aria-label={ariaLabel}>
            <a className={styles.googleButton} href={signInHref}>
              <span className={styles.googleIcon}>
                {providerIcon ?? <GoogleIcon />}
              </span>
              <span>{buttonLabel}</span>
            </a>

            {note ? <p className={styles.note}>{note}</p> : null}

            {error ? (
              <div className={styles.error} role="alert">
                {error}
              </div>
            ) : null}

            {quickAccess && quickAccessPlacement === 'card' ? (
              <div className={styles.quickAccess}>{quickAccess}</div>
            ) : null}
          </section>
        </div>
      </div>

      {quickAccess && quickAccessPlacement === 'bottom-left' ? (
        <aside className={styles.quickAccessCorner}>{quickAccess}</aside>
      ) : null}
    </main>
  );
}
