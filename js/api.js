import { SHEETS } from './config.js';

// Nomes reais na planilha, para tolerar diferenças de maiúsculas
const headers = {};
const same = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();
const real = (sheet, column) => headers[sheet]?.columns.find(c => same(c, column)) ?? column;

async function request(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Falha HTTP ${response.status}`);
  const json = await response.json();
  if (!json.sucesso) throw new Error(json.erro || json.mensagem || 'A API recusou a operação.');
  return json;
}

export async function fetchAll({ url, token }) {
  const endpoint = new URL(url);
  endpoint.searchParams.set('token', token);
  const json = await request(endpoint);

  return Object.fromEntries(Object.entries(SHEETS).map(([name, schema]) => {
    const tab = json.abas.find(a => same(a.nome, name));
    if (!tab) throw new Error(`A aba ${name} não existe na planilha.`);

    // Extrai o nome/chave caso tab.colunas seja um array de objetos { chave, nome, indice }
    const colNames = (tab.colunas ?? []).map(c =>
      typeof c === 'object' && c !== null ? (c.nome || c.chave) : c
    );

    headers[name] = { name: tab.nome, columns: colNames };

    const missing = schema.columns.filter(c => !colNames.some(h => same(h, c)));
    if (missing.length) throw new Error(`Colunas ausentes em ${name}: ${missing.join(', ')}`);

    const rows = (tab.registros ?? []).map(r => ({
      _linha: r._linha,
      ...Object.fromEntries(schema.columns.map(c => {
        const key = real(name, c);
        const val = r[key];
        return [c, val === null || val === undefined ? '' : String(val)];
      }))
    }));

    return [name, rows.filter(r => schema.columns.some(c => r[c] !== ''))];
  }));
}

function post({ url, token }, body) {
  return request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ token, ...body })
  });
}

const pairs = (sheet, values) =>
  Object.entries(values).map(([column, valor]) => ({ cabecalho: real(sheet, column), valor }));
const tabName = sheet => headers[sheet]?.name ?? sheet;

export const createRow = (cfg, sheet, values) =>
  post(cfg, { acao: 'criar', sheet: tabName(sheet), valores: pairs(sheet, values) });
export const updateRow = (cfg, sheet, linha, values) =>
  post(cfg, { acao: 'atualizar', sheet: tabName(sheet), linha, alteracoes: pairs(sheet, values) });
export const clearRow = (cfg, sheet, linha) =>
  post(cfg, { acao: 'limpar', sheet: tabName(sheet), linha });
