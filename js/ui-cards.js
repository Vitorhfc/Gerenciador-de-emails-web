import { SHEETS, SECRETS, STATUS } from './config.js';

export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(Boolean));
  return node;
}
const button = (text, onclick, extra = '') =>
  el('button', { type: 'button', className: `btn small ${extra}`, textContent: text, onclick });
const isUrl = value => /^https?:\/\//i.test(value ?? '');

// Cada campo: clique no valor copia; senhas têm olho; links têm botão "abrir em nova guia".
function field(label, value, notify) {
  const filled = value !== '' && value != null;
  const secret = SECRETS.includes(label);
  const name = label.replaceAll('_', ' ');
  const tile = el('div', { className: `field${filled ? '' : ' blank'}` }, el('small', { textContent: name }));
  if (!filled) {
    tile.append(el('div', { className: 'row' }, el('span', { className: 'value', textContent: '—' })));
    return tile;
  }
  let visible = false;
  const text = el('span', { className: 'value', textContent: secret ? '••••••••' : value, title: secret ? '' : value });
  const copy = el('button', { type: 'button', className: 'value-btn', title: 'Clique para copiar',
    ariaLabel: `Copiar ${name}`, onclick: async () => {
      try {
        await navigator.clipboard.writeText(value);
        tile.classList.add('copied');
        setTimeout(() => tile.classList.remove('copied'), 1200);
        notify(`${name} copiado`);
      } catch { notify('Não foi possível copiar. Abra o painel em localhost ou HTTPS.'); }
    } }, text);
  const tools = [];
  if (secret) {
    const eye = el('button', { type: 'button', className: 'icon-btn mini-btn', textContent: '👁', title: 'Mostrar ou ocultar',
      ariaLabel: `Mostrar ou ocultar ${name}`, onclick: () => {
        visible = !visible;
        text.textContent = visible ? value : '••••••••';
        text.title = visible ? value : '';
        eye.setAttribute('aria-pressed', visible);
      } });
    tools.push(eye);
  }
  if (isUrl(value)) tools.push(el('a', { className: 'icon-btn mini-btn', textContent: '↗', href: value, target: '_blank',
    rel: 'noopener noreferrer', title: 'Abrir em nova guia', ariaLabel: `Abrir ${name} em nova guia` }));
  tile.append(el('div', { className: 'row' }, copy, ...tools));
  return tile;
}

function card(sheet, record, actions) {
  const { title, columns } = SHEETS[sheet];
  const name = record[title] || 'Sem nome';
  const status = sheet === 'PROJETOS' ? record['Status do projeto'] : '';
  const node = el('article', { className: `card glass ${STATUS[status] ?? ''}` });

  const edit = button('Editar', () => actions.edit(record));
  const remove = button('Excluir', () => actions.remove(record), 'danger');
  edit.disabled = remove.disabled = actions.readOnly;

  node.append(el('header', { className: 'card-head' },
    el('span', { className: 'avatar', textContent: name.trim().charAt(0).toUpperCase() || '?', ariaHidden: 'true' }),
    el('h2', { textContent: name, title: name }),
    status && el('span', { className: `badge ${STATUS[status] ?? ''}`, textContent: status }),
    el('div', { className: 'card-actions' }, edit, remove)));

  if (sheet === 'PROJETOS') {
    const tags = [record['Tipo de projeto'], ...(record['Linguagem do projeto'] ?? '').split(',')].filter(t => t?.trim());
    if (tags.length) node.append(el('div', { className: 'row' },
      ...tags.map(t => el('span', { className: 'tag', textContent: t.trim() }))));
  }
  const skip = [title, ...(sheet === 'PROJETOS' ? ['Status do projeto', 'Tipo de projeto', 'Linguagem do projeto'] : [])];
  node.append(el('div', { className: 'fields' },
    ...columns.filter(c => !skip.includes(c)).map(c => field(c, record[c] ?? '', actions.notify))));
  return node;
}

export function renderCards(container, state, actions) {
  if (state.loading && !Object.values(state.data).some(r => r?.length)) {
    container.replaceChildren(...[1, 2, 3].map(() => el('div', { className: 'skeleton' })));
    return;
  }
  const { tab, query, filter, data } = state;
  const term = query.toLowerCase();
  const rows = (data[tab] ?? []).filter(r =>
    (!filter || r[SHEETS[tab].filter] === filter) &&
    SHEETS[tab].columns.filter(c => !SECRETS.includes(c))
      .some(c => String(r[c] ?? '').toLowerCase().includes(term)));
  container.replaceChildren(...(rows.length
    ? rows.map(r => card(tab, r, actions))
    : [el('p', { className: 'empty glass', textContent: 'Nenhum registro aqui. Ajuste a busca ou crie um novo registro.' })]));
}
