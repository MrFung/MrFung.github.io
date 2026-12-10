import { routePanel } from './route-panel.mjs';
import { historyPanel } from './history-panel.mjs';
import { foodPanel } from './food-panel.mjs';
import { quickPanel } from './quick-panel.mjs';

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

  const state = { goals: null, rates: {} };
  const modes = all('[data-mode]');
  const panels = all('[data-panel]');
  function selectMode(mode) {
    for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    for (const panel of panels) panel.hidden = panel.id !== 'fuel-' + mode;
  }
  function onChooseFoods() {
    selectMode('foods');
    $('#fuel-combine').click();
    $('#fuel-intake-heading').focus();
  }
  function onPlanChange() {
    updateHistory();
    updateRoute();
    updateFood();
  }

  const shared = { $, all, read, save, state };
  const quick = quickPanel({ ...shared, onPlanChange, onChooseFoods });
  const context = {
    ...shared,
    setTime: quick.setTime,
    applyRates(rates, title) {
      quick.applyRates(rates, title);
      selectMode('time');
      $('#fuel-total-heading').focus();
    },
  };
  const updateHistory = historyPanel(context);
  const updateRoute = routePanel(context);
  const updateFood = foodPanel(context);

  for (const button of modes) button.addEventListener('click', () => selectMode(button.dataset.mode));
  quick.refresh();
}
