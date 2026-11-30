/**
 * Converte «Objetivos PITD.xlsx» no conjunto de dados consumido pela aplicação.
 *
 * Uso: npm run importar
 *
 * O Excel é a fonte de verdade: a aplicação lê apenas o JSON gerado
 * (src/data/pitd.json), para que os textos e as contagens fiquem exatamente
 * iguais aos da folha «Objetivos».
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const candidatos = [
  resolve(raiz, 'Objetivos PITD.xlsx'),
  resolve(raiz, 'data/Objetivos PITD.xlsx'),
];
const origem = candidatos.find((caminho) => existsSync(caminho));
if (!origem) {
  console.error('Não encontrei «Objetivos PITD.xlsx» na raiz do projeto nem em data/.');
  process.exit(1);
}

const livro = XLSX.read(readFileSync(origem), { type: 'buffer' });
const folha = livro.Sheets[livro.SheetNames[0]];
const linhas = XLSX.utils.sheet_to_json(folha, { header: 1, defval: '', raw: false, blankrows: false });
const cabecalho = linhas[0].map((titulo) => String(titulo).trim());
const registos = linhas.slice(1);

const COL = {
  id: 'ID',
  docente: 'Docente',
  escola: 'Escola',
  dimensao: 'Dimensão',
  numero: 'Nº',
  categoria: 'Categoria (como no PITD)',
  objetivo: 'Objetivo',
  indicadores: 'Indicadores (com metas definidas e quantificadas)',
  observacoes: 'Observações',
  preenchido: 'Preenchido',
  fonte: 'Fonte',
  notaDea: 'Nota DEA (não faz parte do PITD)',
  metaQuantificada: 'Meta quantificada nos indicadores (estimativa DEA)',
  indicadorDea: 'Indicador quantificado (com meta definida) – DEA',
  meta: 'Meta',
  origemMeta: 'Origem da meta',
  realizado: 'Realizado',
  cumprido: 'Cumprido?',
};

const DIMENSOES = {
  'A) Ensino- Aprendizagem e Inovação Pedagógica': 'A) Ensino-Aprendizagem e Inovação Pedagógica',
  'B) Investigação e Internacionalização': 'B) Investigação e Internacionalização',
  'B) Investigação': 'B) Investigação e Internacionalização',
  'C) Ligação à Comunidade, Internacionalização e Responsabilidade Social':
    'C) Ligação à Comunidade, Internacionalização e Responsabilidade Social',
  'C) Ligação à Comunidade e Responsabilidade Social':
    'C) Ligação à Comunidade, Internacionalização e Responsabilidade Social',
  'D) Compromisso Organizacional': 'D) Compromisso Organizacional',
};

function texto(valor) {
  return String(valor ?? '').replace(/\r\n?/g, '\n').replace(/\s+$/gm, '').trim();
}

export function chave(textoOriginal) {
  return textoOriginal
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const objetivos = [];
const vistos = new Set();

registos.forEach((linha, indice) => {
  if (!linha.some((celula) => texto(celula))) return;
  const registo = Object.fromEntries(cabecalho.map((titulo, coluna) => [titulo, linha[coluna]]));

  const idOriginal = texto(registo[COL.id]) || String(indice + 1);
  let id = `obj-${idOriginal}`;
  let sufixo = 2;
  while (vistos.has(id)) id = `obj-${idOriginal}-${sufixo++}`;
  vistos.add(id);

  const dimensao = DIMENSOES[texto(registo[COL.dimensao])] ?? texto(registo[COL.dimensao]);

  objetivos.push({
    id,
    idOriginal,
    docente: texto(registo[COL.docente]),
    docenteChave: chave(texto(registo[COL.docente])),
    escola: texto(registo[COL.escola]) || 'Sem escola',
    dimensao,
    numero: texto(registo[COL.numero]),
    categoria: texto(registo[COL.categoria]),
    objetivo: texto(registo[COL.objetivo]),
    indicadores: texto(registo[COL.indicadores]),
    observacoes: texto(registo[COL.observacoes]),
    preenchido: texto(registo[COL.preenchido]),
    fonte: texto(registo[COL.fonte]),
    notaDea: texto(registo[COL.notaDea]),
    metaQuantificada: texto(registo[COL.metaQuantificada]),
    indicadorDea: texto(registo[COL.indicadorDea]),
    meta: texto(registo[COL.meta]),
    origemMeta: texto(registo[COL.origemMeta]) || 'Sem indicação',
    realizado: texto(registo[COL.realizado]),
    cumprido: texto(registo[COL.cumprido]),
  });
});

const docentes = [...new Set(objetivos.map((o) => o.docenteChave))].map((docenteChave) => {
  const doDocente = objetivos.filter((o) => o.docenteChave === docenteChave);
  return {
    nome: doDocente[0].docente,
    chave: docenteChave,
    escola: doDocente[0].escola,
  };
});

const dimensoes = [...new Set(objetivos.map((o) => o.dimensao))]
  .sort((a, b) => a.localeCompare(b, 'pt'))
  .map((nome) => ({ nome, chave: chave(nome) }));

const saida = {
  meta: {
    fonte: 'Objetivos PITD.xlsx',
    folha: livro.SheetNames[0],
    importadoEm: new Date().toISOString(),
    total: objetivos.length,
    docentes: docentes.length,
    dimensoes: dimensoes.length,
  },
  dimensoes,
  docentes,
  objetivos,
};

const destino = resolve(raiz, 'src/data/pitd.json');
writeFileSync(destino, `${JSON.stringify(saida, null, 2)}\n`, 'utf8');

console.log(
  `Importados ${objetivos.length} objetivos · ${docentes.length} docentes · ${dimensoes.length} dimensões → src/data/pitd.json`,
);
