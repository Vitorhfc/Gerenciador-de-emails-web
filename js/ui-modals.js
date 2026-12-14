import { SHEETS, SECRETS, STATUS } from './config.js';
import { el } from './ui-cards.js';

const modal = () => document.querySelector('#modal');
const button = (textContent, props = {}) => el('button', { type: 'button', className: 'btn', textContent, ...props });
const labeled = (text, control) => el('label', {}, text, control);

function open(title, fields, submitText, onSubmit, extra = []) {
  const dialog = modal();
  const submit = button(submitText, { type: 'submit', className: 'btn primary' });
  const form = el('form', {}, el('h2', { textContent: title }), ...fields,
    el('footer', {}, ...extra, button('Cancelar', { onclick: () => dialog.close() }), submit));
  form.onsubmit = async event => {
    event.preventDefault();
    submit.disabled = true;
    if (await onSubmit(new FormData(form)) !== false) dialog.close();
    submit.disabled = false;
  };
  dialog.replaceChildren(form);
  dialog.showModal();
}

export function openRecord(sheet, record, onSave) {
  const fields = SHEETS[sheet].columns.map(column => {
    const value = record?.[column] ?? '';
    let control;
    if (column === 'Status do projeto') {
      const options = [...new Set(['', ...Object.keys(STATUS), value])];
      control = el('select', {}, ...options.map(o => el('option', { value: o, textContent: o || 'Selecione' })));
    } else {
      control = el('input', { type: SECRETS.includes(column) ? 'password' : 'text', autocomplete: 'off' });
    }
    control.name = column;
    control.value = value;
    control.required = column === SHEETS[sheet].title;
    return labeled(column.replaceAll('_', ' '), control);
  });
  open(record ? 'Editar registro' : 'Novo registro', fields, 'Salvar', data => onSave(Object.fromEntries(data)));
}

export function confirmDialog(message, onConfirm) {
  open('Confirmar', [el('p', { textContent: message })], 'Confirmar', onConfirm);
}

export function openSettings(settings, { save, exportData, importData, readImage }) {
  const input = (name, type, value, extra = {}) => el('input', { name, type, ...extra, value });
  const uploaded = settings.background.startsWith('data:');
  const background = input('background', 'text', uploaded ? '' : settings.background,
    { placeholder: uploaded ? 'Imagem enviada em uso' : 'https://…' });
  const upload = el('input', { type: 'file', accept: 'image/*' });
  const backup = el('input', { type: 'file', accept: '.json', hidden: true });
  backup.onchange = async () => { if (await importData(backup.files[0])) modal().close(); };
  let removed = false;
  const theme = el('select', { name: 'theme' },
    el('option', { value: 'dark', textContent: 'Escuro' }), el('option', { value: 'light', textContent: 'Claro' }));
  theme.value = settings.theme;

  open('Configurações', [
    labeled('URL da API (Apps Script)', input('url', 'url', settings.url)),
    labeled('Token', input('token', 'password', settings.token, { autocomplete: 'off' })),
    labeled('Tema', theme),
    labeled('URL da imagem de fundo', background),
    labeled('Ou envie uma imagem', upload),
    button('Remover imagem de fundo', { onclick: () => {
      removed = true; upload.value = background.value = ''; background.placeholder = 'Sem imagem';
    } }),
    labeled('Desfoque dos cards', input('blur', 'range', settings.blur, { min: 0, max: 30 })),
    labeled('Opacidade dos cards', input('opacity', 'range', settings.opacity, { min: 45, max: 100 })),
    backup
  ], 'Salvar', async data => {
    const next = { ...settings, ...Object.fromEntries(data) };
    next.url = next.url.trim();
    next.token = next.token.trim();
    const typed = next.background.trim();
    try {
      next.background = upload.files[0] ? await readImage(upload.files[0])
        : typed || (!removed && uploaded ? settings.background : '');
    } catch { alert('Não foi possível ler essa imagem.'); return false; }
    return save(next);
  }, [button('Exportar backup', { onclick: exportData }), button('Importar backup', { onclick: () => backup.click() })]);
}
