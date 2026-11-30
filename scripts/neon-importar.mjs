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

  // Acesso: uma conta por docente (email institucional) e os visualizadores.
  await sql`create table if not exists pitd_utilizadores (
    email text primary key,
    nome text not null,
    papel text not null default 'DOCENTE',
    docente_chave text,
    ativo boolean not null default true,
    criado_em timestamptz not null default now()
  )`;

  await sql`create table if not exists pitd_sessoes (
    token_hash text primary key,
    email text not null references pitd_utilizadores(email) on delete cascade,
    expira_em timestamptz not null,
    criado_em timestamptz not null default now()
  )`;

  await sql`create index if not exists pitd_sessoes_email_idx on pitd_sessoes (email)`;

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

const PARTICULAS = new Set(['de', 'da', 'do', 'dos', 'das', 'e']);

function partesNome(nome) {
  return nome
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z ]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((parte) => parte && !PARTICULAS.has(parte));
}

/**
 * Emails confirmados manualmente, por não seguirem a regra (ou por a regra
 * gerar endereços que não correspondem ao endereço real da pessoa).
 * Chave: nome completo normalizado sem partículas.
 */
const EMAILS_CONFIRMADOS = new Map([
  ['carlos bruno saramago santos', 'carlos.saramago'],
  ['carlos manuel ferreira pereira santos', 'carlos.santos'],
]);

/**
 * Email institucional: primeironome.ultimonome@iseclisboa.pt. Em caso de
 * colisão (dois docentes com o mesmo primeiro e último nome), acrescenta-se o
 * segundo nome: primeironome.segundonome.ultimonome@iseclisboa.pt.
 * Os emails em EMAILS_CONFIRMADOS prevalecem sobre a regra.
 */
function gerarEmails(docentes) {
  const bases = docentes.map((d) => {
    const partes = partesNome(d.nome);
    return { docente: d, partes, base: `${partes[0]}.${partes[partes.length - 1]}` };
  });
  const contagem = new Map();
  for (const { base } of bases) contagem.set(base, (contagem.get(base) ?? 0) + 1);

  const usados = new Set();
  return bases.map(({ docente, partes, base }) => {
    const ultimo = partes[partes.length - 1];
    const confirmado = EMAILS_CONFIRMADOS.get(partes.join(' '));
    let local = confirmado ?? (contagem.get(base) > 1 && partes.length > 2 ? `${partes[0]}.${partes[1]}.${ultimo}` : base);
    let sufixo = 2;
    while (usados.has(local)) local = `${base}${sufixo++}`;
    usados.add(local);
    return { email: `${local}@iseclisboa.pt`, nome: docente.nome, docenteChave: docente.chave };
  });
}

// Contas com acesso de leitura a todos os processos (não são docentes do PITD).
const VISUALIZADORES = [
  { email: 'tania.carraquico@iseclisboa.pt', nome: 'Tânia Carraquico' },
  { email: 'diogo.henriques@iseclisboa.pt', nome: 'Diogo Henriques' },
];

async function semearUtilizadores(sql) {
  const docentes = gerarEmails(dados.docentes).map((d) => ({ ...d, papel: 'DOCENTE' }));
  const visualizadores = VISUALIZADORES.map((v) => ({
    email: v.email,
    nome: v.nome,
    docenteChave: null,
    papel: 'VISUALIZADOR',
  }));

  const contas = [...docentes, ...visualizadores];
  const porBloco = 20;

  for (let inicio = 0; inicio < contas.length; inicio += porBloco) {
    const bloco = contas.slice(inicio, inicio + porBloco);
    const parametros = [];
    const marcadores = bloco.map((conta) => {
      const valores = [conta.email, conta.nome, conta.papel, conta.docenteChave];
      return `(${valores
        .map((valor) => {
          parametros.push(valor);
          return `$${parametros.length}`;
        })
        .join(',')})`;
    });

    await sql.query(
      `insert into pitd_utilizadores (email, nome, papel, docente_chave)
       values ${marcadores.join(',')}
       on conflict (email) do update set
         nome = excluded.nome,
         docente_chave = excluded.docente_chave,
         papel = case when pitd_utilizadores.papel = 'VISUALIZADOR' then 'VISUALIZADOR' else excluded.papel end`,
      parametros,
    );
  }

  // Remove contas de docente que já não correspondem a um email gerado (por
  // exemplo, depois de corrigir o endereço de alguém).
  await sql.query(
    `delete from pitd_utilizadores
     where papel = 'DOCENTE' and not (email = any($1::text[]))`,
    [docentes.map((d) => d.email)],
  );

  return docentes.length;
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

  const totalContas = await semearUtilizadores(sql);

  const [{ total }] = await sql`select count(*)::int as total from pitd_objetivos`;
  const [{ docentes }] = await sql`select count(*)::int as docentes from pitd_docentes`;
  const [{ dimensoes }] = await sql`select count(*)::int as dimensoes from pitd_dimensoes`;

  const [{ contas }] = await sql`select count(*)::int as contas from pitd_utilizadores`;

  console.log(
    `Importação concluída: ${total} objetivos, ${docentes} docentes, ${dimensoes} dimensões, ` +
      `${contas} contas de acesso (${totalContas} docentes + ${VISUALIZADORES.length} visualizadores).`,
  );
}

principal().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
