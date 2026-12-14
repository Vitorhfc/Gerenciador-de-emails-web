import { SHEETS, KEYS } from './config.js';

const defaults = { mode: 'offline', url: '', token: '', theme: 'dark', background: '', blur: 14, opacity: 72 };

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { throw new Error('Armazenamento do navegador cheio ou bloqueado.'); }
}

export const loadSettings = () => ({ ...defaults, ...read(KEYS.settings) });
export const saveSettings = settings => write(KEYS.settings, settings);
export const loadCache = () => read(KEYS.cache);
export const saveCache = data => write(KEYS.cache, data);

function emptyData() {
  return Object.fromEntries(Object.keys(SHEETS).map(sheet => [sheet, []]));
}

export function loadLocal() {
  const data = read(KEYS.local);
  if (!data) {
    const initial = emptyData();
    write(KEYS.local, initial);
    return initial;
  }
  return data;
}

/** Cria (sem linha), atualiza (linha + values) ou exclui (values null). */
export function saveLocal(sheet, linha, values) {
  const data = loadLocal();
  const rows = data[sheet] ?? [];
  if (!linha) data[sheet] = [...rows, { _linha: Math.max(1, ...rows.map(r => r._linha)) + 1, ...values }];
  else if (values) data[sheet] = rows.map(r => r._linha === linha ? { ...r, ...values } : r);
  else data[sheet] = rows.filter(r => r._linha !== linha);
  write(KEYS.local, data);
  return data;
}

export function exportBackup(data) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  link.download = `backup-painel-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export async function importBackup(file) {
  const data = JSON.parse(await file.text());
  const names = Object.keys(SHEETS);
  const valid = names.every(n => Array.isArray(data?.[n]) && data[n].every(r => r && typeof r === 'object'));
  if (!valid) throw new Error('Backup inválido: faltam as abas EMAILS, PROJETOS ou SITES.');
  names.forEach(n => {
    data[n] = data[n].map((r, i) => ({
      _linha: i + 2,
      ...Object.fromEntries(SHEETS[n].columns.map(c => [c, String(r[c] ?? '')]))
    }));
  });
  write(KEYS.local, data);
}

/** Remove tudo que o painel guardou no navegador (configurações, dados locais, cache, menu). */
export function clearAll() {
  Object.keys(localStorage).filter(k => k.startsWith('painel:')).forEach(k => localStorage.removeItem(k));
}
