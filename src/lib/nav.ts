export type NavItem = { href: string; label: string; exact?: boolean };
export type NavGroup = { heading: string; items: NavItem[] };

/**
 * Navegação da aplicação PITD, centrada nos objetivos, nos docentes e na
 * leitura agregada do plano.
 */
export const NAV: NavGroup[] = [
  {
    heading: '',
    items: [
      { href: '/painel', label: 'Dashboard', exact: true },
      { href: '/objetivos', label: 'Objetivos' },
      { href: '/docentes', label: 'Docentes' },
      { href: '/dimensoes', label: 'Dimensões' },
    ],
  },
  {
    heading: 'Análise',
    items: [{ href: '/estatisticas', label: 'Estatísticas' }],
  },
];
