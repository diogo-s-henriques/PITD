import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

// Tipografia institucional TW Titillium (SIL OFL), a mesma da Universitas.
const titillium = localFont({
  src: [
    { path: '../../public/fonts/Titillium-Light.otf', weight: '300', style: 'normal' },
    { path: '../../public/fonts/Titillium-Regular.otf', weight: '400', style: 'normal' },
    { path: '../../public/fonts/Titillium-Semibold.otf', weight: '600', style: 'normal' },
    { path: '../../public/fonts/Titillium-Bold.otf', weight: '700', style: 'normal' },
  ],
  variable: '--font-titillium',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Objetivos PITD · ISEC Lisboa',
    template: '%s · Objetivos PITD ISEC Lisboa',
  },
  description: 'Plataforma de consulta e monitorização dos objetivos do Plano Individual de Trabalho Docente do ISEC Lisboa.',
  icons: { icon: '/logos/favicon.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" className={titillium.variable}>
      <body>{children}</body>
    </html>
  );
}
