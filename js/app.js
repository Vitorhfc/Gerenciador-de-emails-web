import { SHEETS } from './config.js';
import * as api from './api.js';
import * as storage from './storage.js';
import { state, setState, subscribe } from './state.js';
import { el, renderCards } from './ui-cards.js';
import { openRecord, openSettings, confirmDialog } from './ui-modals.js';
import { applyTheme, readImage } from './theme.js';

const $ = id => document.getElementById(id);
let timer;
function notify(message) {
  $('toast').textContent = message;
  $('toast').classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => $('toast').classList.remove('show'), 3500);
}
const readOnly = () => state.settings.mode === 'online' && (state.loading || state.stale);

let loadId = 0;
async function load() {
  const id = ++loadId; // descarta respostas antigas
  const { settings } = state;
  try {
    if (settings.mode === 'offline') {
      setState({ data: storage.loadLocal(), source: 'Modo offline: dados salvos neste navegador', loading: false, stale: false });
      return;
    }
    const cached = storage.loadCache();
    const hasCache = cached?.url === settings.url && cached.data;
    setState({ loading: true, ...(hasCache ? { data: cached.data } : {}),
      source: hasCache ? 'Sincronizando… (exibindo dados salvos)' : 'Sincronizando…' });
    if (!settings.url) throw new Error('Informe a URL e o token em Configurações.');
    const data = await api.fetchAll(settings);
    if (id !== loadId) return;
    setState({ data, loading: false, stale: false, source: `Sincronizado às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` });
    try { storage.saveCache({ url: settings.url, data, at: Date.now() }); } catch (e) { notify(e.message); }
  } catch (error) {
    if (id !== loadId) return;
    const cache = storage.loadCache();
    const data = cache?.url === settings.url ? cache.data : {};
    setState({ data, loading: false, stale: true, source: 'Falha ao sincronizar: cache somente para leitura' });
    notify(error.message);
  }
}

let saving = false;
async function persist(tab, linha, values) {
  const { settings } = state;
  if (saving) return false;
  saving = true;
  try {
    if (settings.mode === 'offline') {
      setState({ data: storage.saveLocal(tab, linha, values) });
    } else {
      // Não grava usando números de linha de um cache antigo
      if (readOnly()) throw new Error('Sincronize antes de alterar os dados.');
      if (!linha) await api.createRow(settings, tab, values);
      else if (values) await api.updateRow(settings, tab, linha, values);
      else await api.clearRow(settings, tab, linha);
      await load();
    }
    notify(values ? 'Registro salvo' : 'Registro excluído');
    return true;
  } catch (error) {
    notify(error.message);
    return false;
  } finally {
    saving = false;
  }
}

const actions = {
  notify,
  get readOnly() { return readOnly(); },
  edit: record => {
    const tab = state.tab;
    openRecord(tab, record, values => persist(tab, record._linha, values));
  },
  remove: record => {
    const tab = state.tab;
    confirmDialog(`Excluir "${record[SHEETS[tab].title] || 'sem nome'}"?`, () => persist(tab, record._linha, null));
  }
};

function saveSettings(settings) {
  try { storage.saveSettings(settings); }
  catch (error) { notify(error.message); return false; }
  setState({ settings });
  applyTheme(settings);
  load();
  return true;
}

function render() {
  $('tabs').replaceChildren(...Object.keys(SHEETS).map(name => el('button', {
    className: 'tab', type: 'button', ariaCurrent: String(name === state.tab),
    onclick: () => { setState({ tab: name, filter: '', query: '' }); $('search').value = ''; if (mobile()) setSidebar(false); }
  }, el('span', { textContent: name }), el('span', { className: 'count', textContent: state.data[name]?.length ?? 0 }))));
  $('title').textContent = state.tab;
  $('spinner').hidden = !state.loading;
  $('app').toggleAttribute('aria-busy', state.loading);
  const key = SHEETS[state.tab].filter;
  const options = [...new Set((state.data[state.tab] ?? []).map(r => r[key]).filter(Boolean))];
  if (state.filter && !options.includes(state.filter)) state.filter = '';
  $('filter').replaceChildren(el('option', { value: '', textContent: `Todos (${key.replaceAll('_', ' ')})` }),
    ...options.map(o => el('option', { value: o, textContent: o })));
  $('filter').value = state.filter;
  $('mode').value = state.settings.mode;
  $('source').textContent = state.source;
  $('sync').disabled = state.settings.mode === 'offline' || state.loading;
  $('sync').classList.toggle('spin', state.loading);
  $('new').disabled = readOnly();
  renderCards($('grid'), state, actions);
}

const mobile = () => matchMedia('(max-width: 800px)').matches;
function setSidebar(open) {
  $('app').dataset.sidebar = open ? 'open' : 'closed';
  $('menu').setAttribute('aria-expanded', open);
  if (!mobile()) try { localStorage.setItem('painel:sidebar', open ? 'open' : 'closed'); } catch {}
}
$('menu').onclick = () => setSidebar($('app').dataset.sidebar !== 'open');
$('scrim').onclick = () => setSidebar(false);
setSidebar(!mobile() && localStorage.getItem('painel:sidebar') !== 'closed');
$('clear').onclick = () => confirmDialog('Limpar todos os dados do navegador (configurações, dados offline e cache do Drive)? Dados offline não sincronizados serão perdidos.', () => {
  storage.clearAll();
  state.settings = storage.loadSettings();
  applyTheme(state.settings);
  setState({ data: {}, query: '', filter: '', stale: false });
  $('search').value = '';
  load();
  notify('Dados locais limpos');
});

subscribe(render);
let searchTimer;
$('search').oninput = e => {
  clearTimeout(searchTimer);
  const query = e.target.value;
  searchTimer = setTimeout(() => setState({ query }), 150); // evita recriar todos os cards a cada tecla
};
$('filter').onchange = e => setState({ filter: e.target.value });
$('mode').onchange = e => saveSettings({ ...state.settings, mode: e.target.value });
$('sync').onclick = load;
$('new').onclick = () => {
  const tab = state.tab;
  openRecord(tab, null, values => persist(tab, null, values));
};
$('settings').onclick = () => openSettings(state.settings, {
  save: saveSettings,
  readImage,
  exportData: () => storage.exportBackup(state.data),
  importData: async file => {
    if (!confirm('Substituir os dados locais por este backup?')) return false;
    try {
      await storage.importBackup(file);
      saveSettings({ ...state.settings, mode: 'offline' });
      notify('Backup importado');
      return true;
    } catch (error) { notify(error.message); return false; }
  }
});

state.settings = storage.loadSettings();
applyTheme(state.settings);
load();
