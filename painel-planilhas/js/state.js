const listeners = [];
export const state = { tab: 'PROJETOS', query: '', filter: '', data: {}, settings: {}, source: '', loading: false, stale: false };
export function subscribe(fn) { listeners.push(fn); }
export function setState(patch) {
  Object.assign(state, patch);
  listeners.forEach(fn => fn(state));
}
