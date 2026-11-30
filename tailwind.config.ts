import type { Config } from 'tailwindcss';

/**
 * Identidade ISEC Lisboa: azul institucional #0085CA e azul profundo #204195.
 * Superfícies brancas, linhas discretas e cantos de 3-6px - uma linguagem de
 * plataforma institucional, não de aplicação genérica.
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#f2f5f7',
        surface: '#ffffff',
        line: '#dce3e9',
        'line-strong': '#c3ced8',
        ink: {
          DEFAULT: '#172b3a',
          soft: '#495d6d',
          faint: '#748594',
        },
        primary: {
          50: '#eef8fd',
          100: '#d8eef9',
          200: '#b0ddf3',
          300: '#79c5e9',
          400: '#3ba8dc',
          500: '#0085ca',
          600: '#0071ad',
          700: '#005c8d',
          800: '#0a4a70',
          900: '#0d3a57',
        },
        // Um único azul de ação em toda a interface (ISEC #0085CA).
        secondary: {
          50: '#eef8fd',
          100: '#d8eef9',
          200: '#b0ddf3',
          300: '#79c5e9',
          400: '#3ba8dc',
          500: '#0085ca',
          600: '#0071ad',
          700: '#005c8d',
          800: '#0a4a70',
          900: '#0d3a57',
        },
        estado: {
          aprovado: '#1f7a4d',
          'aprovado-bg': '#e8f5ed',
          'aprovado-line': '#b8dcc8',
          pendente: '#956a09',
          'pendente-bg': '#fdf5e3',
          'pendente-line': '#ecd9a4',
          info: '#006b9f',
          'info-bg': '#e7f4fb',
          'info-line': '#b7dced',
          devolvido: '#a0551f',
          'devolvido-bg': '#fdf1e7',
          'devolvido-line': '#eed2bb',
          rejeitado: '#a0352c',
          'rejeitado-bg': '#fbebea',
          'rejeitado-line': '#edc7c2',
          neutro: '#5a6a77',
          'neutro-bg': '#eef2f5',
          'neutro-line': '#d6dee5',
        },
      },
      fontFamily: {
        sans: ['var(--font-titillium)', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        xs: ['0.72rem', { lineHeight: '1.05rem' }],
        sm: ['0.8rem', { lineHeight: '1.18rem' }],
        base: ['0.875rem', { lineHeight: '1.35rem' }],
        lg: ['1rem', { lineHeight: '1.45rem' }],
        xl: ['1.125rem', { lineHeight: '1.5rem' }],
        '2xl': ['1.4rem', { lineHeight: '1.75rem' }],
        '3xl': ['1.75rem', { lineHeight: '2.1rem' }],
      },
      borderRadius: {
        DEFAULT: '4px',
        sm: '3px',
        md: '6px',
      },
      boxShadow: {
        none: 'none',
        panel: '0 1px 1px rgba(23, 43, 58, 0.04)',
      },
      maxWidth: {
        app: '1560px',
      },
    },
  },
  plugins: [],
};

export default config;
