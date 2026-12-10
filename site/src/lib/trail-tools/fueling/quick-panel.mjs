import { numeric, targets } from './plan.mjs';
import {
  defaultDuration,
  durationInMinutes,
  rateNames,
  restoreQuickPlan,
  splitDuration,
  suggestedRates,
} from './quick-plan.mjs';
import { format, units } from './ui.mjs';

function durationLabel(duration) {
  const { hours, minutes } = splitDuration(duration);
  return [hours ? format(hours) + ' 小时' : '', minutes ? format(minutes) + ' 分钟' : '']
    .filter(Boolean)
    .join(' ');
}

function guidance(minutes, hourly, mode) {
  if (mode === 'custom') return '按你填写的每小时目标核算。';
  if (minutes < 60) {
    return '短课通常先备清水，按口渴饮用。短时高强度可按耐受补少量碳水。';
  }
  if (hourly.carbs > 60) {
    return '高碳水目标宜搭配已在训练中试过的碳水来源。备水量按出汗情况估算，按口渴饮用。';
  }
  return '液体按出汗情况估算备水，饮用时按口渴调整。';
}

export function quickPanel({ $, all, state, read, save, onPlanChange, onChooseFoods }) {
  const preferences = restoreQuickPlan(read('goals', {}));
  const hours = $('[data-duration=hours]');
  const minutes = $('[data-duration=minutes]');
  const effort = $('#fuel-effort');
  const conditions = $('#fuel-conditions');
  const toggle = $('#fuel-mode-toggle');
  const chooseFoods = $('#fuel-plan-foods');
  const fields = all('[data-goal]');
  let draftSources = { ...preferences.referenceSources };

  function setDuration(duration) {
    const parts = splitDuration(duration);
    hours.value = parts.hours;
    minutes.value = parts.minutes;
  }

  function getDuration() {
    if (!hours.validity.valid || !minutes.validity.valid) return null;
    return durationInMinutes(hours.value, minutes.value);
  }

  function setCustomRates(rates) {
    for (const field of fields) field.value = rates[field.dataset.goal];
  }

  function render(totals, hourly) {
    const duration = state.rates.minutes;
    const isCustom = preferences.mode === 'custom';
    const isMinuteInvalid = !minutes.validity.valid || Number(minutes.value) >= 60;
    hours.setAttribute(
      'aria-invalid',
      String(!hours.validity.valid || (duration === null && !isMinuteInvalid)),
    );
    minutes.setAttribute('aria-invalid', String(isMinuteInvalid));
    for (const field of fields) {
      field.setAttribute('aria-invalid', String(isCustom && !field.validity.valid));
    }
    $('#fuel-auto-targets').hidden = isCustom;
    $('#fuel-custom-targets').hidden = !isCustom;
    toggle.setAttribute('aria-expanded', String(isCustom));
    toggle.textContent = isCustom ? '恢复自动估算' : '自定义每小时目标';
    chooseFoods.disabled = !totals;
    const mode = isCustom ? '手动目标' : '自动估算';
    $('#fuel-plan-duration').textContent = [duration && durationLabel(duration), mode]
      .filter(Boolean)
      .join(' · ');
    $('#fuel-guidance').textContent = totals ? guidance(duration, hourly, preferences.mode) : '';
    $('#fuel-plan-reference').textContent = isCustom
      ? Object.entries(draftSources)
          .filter(([key]) => hourly[key] !== null)
          .map(([key, name]) => rateNames[key] + '参考「' + name + '」')
          .join(' · ')
      : '';
    let error = '';
    if (isMinuteInvalid) error = '分钟应小于 60，且不能为负数。';
    else if (duration === null) error = '请填写大于零的用时，小时用整数。';
    else if (!totals) error = '请填写有效的非负补给目标。';
    $('#fuel-error').textContent = error;
    const perHour = totals ? targets(60, hourly.carbs, hourly.fluid, hourly.sodium) : null;
    for (const output of all('[data-total]')) {
      output.textContent = totals ? format(totals[output.dataset.total]) : '—';
    }
    for (const output of all('[data-hourly]')) {
      const nutrient = output.dataset.hourly;
      output.textContent = perHour ? format(perHour[nutrient]) + ' ' + units[nutrient] + '/小时' : '—';
    }
  }

  function refresh() {
    const duration = getDuration();
    preferences.effort = effort.value;
    preferences.conditions = conditions.value;
    const isCustom = preferences.mode === 'custom';
    const estimated = suggestedRates(duration, effort.value, conditions.value);
    const hourly = isCustom
      ? Object.fromEntries(fields.map((field) => [field.dataset.goal, numeric(field.value)]))
      : estimated;
    const rates = hourly ?? { carbs: null, fluid: null, sodium: null };
    state.rates = { minutes: duration, ...rates };
    state.goals = targets(duration, rates.carbs, rates.fluid, rates.sodium);
    if (state.goals) {
      preferences.minutes = duration;
      if (isCustom) {
        preferences.customRates = hourly;
        preferences.referenceSources = { ...draftSources };
      }
      save('goals', preferences);
    }
    render(state.goals, rates);
    onPlanChange();
  }

  function applyRates(rates, title) {
    const fallback = suggestedRates(getDuration() ?? defaultDuration, effort.value, conditions.value);
    const combined = {};
    if (preferences.mode === 'auto') draftSources = {};
    for (const key of Object.keys(rateNames)) {
      if (Object.hasOwn(rates, key)) {
        combined[key] = rates[key];
        draftSources[key] = title;
      } else {
        combined[key] = numeric(state.rates[key]) ?? fallback[key];
      }
    }
    setCustomRates(combined);
    preferences.mode = 'custom';
    preferences.customRates = combined;
    preferences.referenceSources = { ...draftSources };
    refresh();
    if (!state.goals) save('goals', preferences);
  }

  function setTime(value) {
    const duration = numeric(value);
    if (!(duration > 0) || duration > Number.MAX_SAFE_INTEGER) return;
    setDuration(duration);
    refresh();
  }

  setDuration(preferences.minutes);
  effort.value = preferences.effort;
  conditions.value = preferences.conditions;
  if (preferences.customRates) setCustomRates(preferences.customRates);

  toggle.addEventListener('click', () => {
    const useCustom = preferences.mode === 'auto';
    if (useCustom && !preferences.customRates) {
      const initialRates =
        suggestedRates(getDuration(), effort.value, conditions.value) ?? suggestedRates(defaultDuration);
      setCustomRates(initialRates);
    }
    preferences.mode = useCustom ? 'custom' : 'auto';
    refresh();
  });
  chooseFoods.addEventListener('click', onChooseFoods);
  for (const field of [hours, minutes, effort, conditions]) field.addEventListener('input', refresh);
  for (const field of fields) {
    field.addEventListener('input', () => {
      if (numeric(field.value) !== null && field.validity.valid) delete draftSources[field.dataset.goal];
      refresh();
    });
  }
  return { applyRates, refresh, setTime };
}
