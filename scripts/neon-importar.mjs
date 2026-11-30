/**
 * Cria o schema no Neon e substitui os dados das tabelas pelos do
 * `src/data/pitd.json` (gerado a partir do Excel).
 *
 * Uso: npm run db:importar
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { neon } from '@neondatabase/serverless';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ficheiro = path.join(raiz, 'src', 'data', 'pitd.json');

const ligacao = process.env.DATABASE_URL;
if (!ligacao) {
  console.error('DATABASE_URL não definida. Cria um .env.local com a connection string do Neon.');
  process.exit(1);
}

// O driver HTTP não suporta channel_binding; removemos esse parâmetro.
const urlLimpa = ligacao
  .replace(/([?&])channel_binding=[^&]*/g, '$1')
  .replace(/[?&]+$/, '');

const sql = neon(urlLimpa);
const dados = JSON.parse(fs.readFileSync(ficheiro, 'utf8'));

async function criarSchema() {
  await sql`create table if not exists pitd_dimensoes (
    chave text primary key,
    nome text not null,
    ordem integer not null
  )`;

  await sql`create table if not exists pitd_docentes (
    chave text primary key,
    nome text not null,
    escola text not null,
    ordem integer not null
  )`;

  await sql`create table if not exists pitd_objetivos (
    id text primary key,
    id_original text,
    docente text,
    docente_chave text,
    escola text,
    dimensao text,
    numero text,
    categoria text,
    objetivo text,
    indicadores text,
    observacoes text,
    preenchido text,
    fonte text,
    nota_dea text,
    meta_quantificada text,
    indicador_dea text,
    meta text,
    origem_meta text,
    realizado text,
    cumprido text,
    ordem integer not null
  )`;

  await sql`create table if not exists pitd_meta (
    id integer primary key,
    fonte text not null,
    folha text not null,
    importado_em timestamptz not null
  )`;

  await sql`create index if not exists pitd_objetivos_docente_idx on pitd_objetivos (docente_chave)`;
  await sql`create index if not exists pitd_objetivos_dimensao_idx on pitd_objetivos (dimensao)`;
  await sql`create index if not exists pitd_objetivos_escola_idx on pitd_objetivos (escola)`;
}

async function inserir(tabela, colunas, linhas) {
  const porBloco = 100;
  for (let inicio = 0; inicio < linhas.length; inicio += porBloco) {
    const bloco = linhas.slice(inicio, inicio + porBloco);
    const parametros = [];
    const marcadores = bloco.map(
      (linha) =>
        `(${colunas
          .map((coluna) => {
            parametros.push(linha[coluna] ?? '');
            return `$${parametros.length}`;
          })
          .join(',')})`,
    );
    await sql.query(
      `insert into ${tabela} (${colunas.join(',')}) values ${marcadores.join(',')}`,
      parametros,
    );
  }
}

async function principal() {
  console.log(`A importar ${dados.objetivos.length} objetivos de ${dados.docentes.length} docentes…`);
  await criarSchema();

  await sql`truncate table pitd_objetivos, pitd_docentes, pitd_dimensoes, pitd_meta`;

  await inserir(
    'pitd_dimensoes',
    ['chave', 'nome', 'ordem'],
    dados.dimensoes.map((d, i) => ({ ...d, ordem: i })),
  );

  await inserir(
    'pitd_docentes',
    ['chave', 'nome', 'escola', 'ordem'],
    dados.docentes.map((d, i) => ({ ...d, ordem: i })),
  );

  await inserir(
    'pitd_objetivos',
    [
      'id',
      'id_original',
      'docente',
      'docente_chave',
      'escola',
      'dimensao',
      'numero',
      'categoria',
      'objetivo',
      'indicadores',
      'observacoes',
      'preenchido',
      'fonte',
      'nota_dea',
      'meta_quantificada',
      'indicador_dea',
      'meta',
      'origem_meta',
      'realizado',
      'cumprido',
      'ordem',
    ],
    dados.objetivos.map((o, i) => ({
      id: o.id,
      id_original: o.idOriginal,
      docente: o.docente,
      docente_chave: o.docenteChave,
      escola: o.escola,
      dimensao: o.dimensao,
      numero: o.numero,
      categoria: o.categoria,
      objetivo: o.objetivo,
      indicadores: o.indicadores,
      observacoes: o.observacoes,
      preenchido: o.preenchido,
      fonte: o.fonte,
      nota_dea: o.notaDea,
      meta_quantificada: o.metaQuantificada,
      indicador_dea: o.indicadorDea,
      meta: o.meta,
      origem_meta: o.origemMeta,
      realizado: o.realizado,
      cumprido: o.cumprido,
      ordem: i,
    })),
  );

  await sql`insert into pitd_meta (id, fonte, folha, importado_em)
    values (1, ${dados.meta.fonte}, ${dados.meta.folha}, now())
    on conflict (id) do update
      set fonte = excluded.fonte, folha = excluded.folha, importado_em = excluded.importado_em`;

  const [{ total }] = await sql`select count(*)::int as total from pitd_objetivos`;
  const [{ docentes }] = await sql`select count(*)::int as docentes from pitd_docentes`;
  const [{ dimensoes }] = await sql`select count(*)::int as dimensoes from pitd_dimensoes`;

  console.log(`Importação concluída: ${total} objetivos, ${docentes} docentes, ${dimensoes} dimensões.`);
}

principal().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
