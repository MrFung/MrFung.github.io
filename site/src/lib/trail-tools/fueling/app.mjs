import { numeric, targets } from './plan.mjs';
import { format } from './ui.mjs';
import { routePanel } from './route-panel.mjs';
import { historyPanel } from './history-panel.mjs';
import { foodPanel } from './food-panel.mjs';

export function mountFueling(root) {
  const $ = (selector) => root.querySelector(selector);
  const all = (selector) => [...root.querySelectorAll(selector)];
  const key = 'fuga.fueling.v1.';
  function read(name, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key + name)) ?? fallback;
    } catch {
      return fallback;
    }
  }
  function save(name, data) {
    try {
      localStorage.setItem(key + name, JSON.stringify(data));
    } catch {
      $('#fuel-storage-error').textContent = '浏览器未能保存本机数据。本页仍可计算，可复制清单留存。';
    }
  }
  const fields = all('[data-goal]');
  const saved = read('goals', {});
  fields.forEach((input) => {
    if (numeric(saved[input.dataset.goal]) !== null) input.value = saved[input.dataset.goal];
  });
  const state = { goals: null, rates: {} };
  const context = { $, all, read, save, state, setTime };
  const updateHistory = historyPanel(context);
  const updateRoute = routePanel(context);
  const updateFood = foodPanel(context);
  function refresh() {
    state.rates = Object.fromEntries(fields.map((input) => [input.dataset.goal, numeric(input.value)]));
    const { minutes, carbs, fluid, sodium } = state.rates;
    state.goals = targets(minutes, carbs, fluid, sodium);
    fields.forEach((input) => input.setAttribute('aria-invalid', String(!input.checkValidity())));
    $('#fuel-error').textContent = state.goals ? '' : '请填写大于零的用时和有效的非负目标。';
    all('[data-total]').forEach((output) => {
      output.textContent = state.goals ? format(state.goals[output.dataset.total]) : '—';
    });
    if (state.goals) save('goals', state.rates);
    updateHistory();
    updateRoute();
    updateFood();
  }
  function setTime(minutes) {
    if (numeric(minutes) > 0) {
      $('[data-goal=minutes]').value = minutes;
      refresh();
    }
  }
  for (const button of all('[data-mode]')) {
    button.addEventListener('click', () => {
      for (const mode of all('[data-mode]')) mode.setAttribute('aria-pressed', String(mode === button));
      for (const panel of all('[data-panel]')) panel.hidden = panel.id !== 'fuel-' + button.dataset.mode;
    });
  }
  fields.forEach((input) => input.addEventListener('input', refresh));
  refresh();
}
