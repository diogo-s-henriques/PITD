# Objetivos PITD · ISEC Lisboa

Aplicação de consulta dos objetivos do Plano Individual de Trabalho Docente, com o mesmo sistema
de design da plataforma de Monitorização do Plano de Atividades (tipografia Titillium, azul
institucional, cabeçalho e barra lateral, painéis, tabelas e gráficos).

## Arrancar

```bash
npm install
cp .env.example .env.local   # preencher DATABASE_URL com a connection string do Neon
npm run db:importar          # criar o schema e carregar os objetivos
npm run dev
```

A aplicação fica em http://localhost:3000.

## Dados

Os dados vivem numa base de dados PostgreSQL no Neon (tabelas `pitd_objetivos`, `pitd_docentes`,
`pitd_dimensoes` e `pitd_meta`). `Objetivos PITD.xlsx` (na raiz do projeto) continua a ser a fonte de
verdade; o comando

```bash
npm run importar    # Excel → src/data/pitd.json
npm run db:importar # src/data/pitd.json → Neon
```

regenera o JSON e substitui o conteúdo das tabelas. O conjunto importado tem:

- 651 objetivos de 38 docentes, distribuídos pelas dimensões A, B, C e D;
- os textos, categorias, indicadores, metas e notas são mantidos tal como estão no Excel;
- os títulos das dimensões B e C são uniformizados entre escolas (por exemplo,
  «B) Investigação» → «B) Investigação e Internacionalização»);
- as colunas «Realizado» e «Cumprido?» estão vazias no ficheiro, pelo que a aplicação não
  apresenta percentagens de execução — apenas o estado de preenchimento e a existência de meta
  quantificada.

## Páginas

| Rota | Conteúdo |
| --- | --- |
| `/painel` | Dashboard: pendências, cobertura do PITD, exploração por dimensão/docente/escola, origem das metas e notas DEA |
| `/objetivos` | Lista de objetivos com pesquisa e filtros (dimensão, docente, escola, preenchimento, meta, nota DEA) |
| `/objetivos/[id]` | Detalhe do objetivo, indicadores, meta, observações, indicador DEA e notas |
| `/docentes` | Docentes com contagens, metas quantificadas e preenchimento |
| `/docentes/[chave]` | Objetivos de um docente, agrupados por dimensão |
| `/dimensoes` | Visão por dimensão e categorias com mais objetivos |
| `/estatisticas` | Leitura agregada, distribuições e preenchimento por docente |

## Verificação

```bash
npm run typecheck
npm run build
```
