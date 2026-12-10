import { parseActivityFile } from '../activity.mjs';
import { numeric, estimateEnergy } from './plan.mjs';
import { format } from './ui.mjs';
import { historyIntakePanel } from './history-intake-panel.mjs';
import { sweatPanel } from './sweat-panel.mjs';

const example = {
  title: '演算示例 · 18 km 越野',
  kind: 'trail',
  format: '示例',
  distanceKm: 18,
  ascentM: 600,
  elapsedMinutes: 175,
  timerMinutes: null,
  heartRateBpm: null,
  caloriesKcal: 1350,
  caloriesBasis: 'example',
  timeBasis: 'elapsed',
};
const fieldSources = {
  GPX: {
    distanceKm: 'GPX 轨迹计算',
    ascentM: 'GPX 海拔计算',
    elapsedMinutes: 'GPX 首末时间差',
    heartRateBpm: 'GPX 心率采样平均',
  },
  TCX: {
    distanceKm: 'TCX 分圈汇总',
    ascentM: 'TCX 海拔计算',
    elapsedMinutes: 'TCX 距起始到末轨迹点',
    timerMinutes: 'TCX 分圈计时汇总',
    caloriesKcal: 'TCX 设备记录',
    heartRateBpm: 'TCX 分圈加权平均',
  },
};

function sourceFor(record, field) {
  if (!Number.isFinite(record[field])) return '未记录';
  if (record.manualFields?.includes(field) || record.format === '手动') return '手动填写';
  if (record.format === '示例') return '演算示例';
  if (record.format === 'FIT') return 'FIT 设备摘要';
  return fieldSources[record.format]?.[field] ?? '已记录';
}

const comparisonFields = new Set(['kind', 'distanceKm', 'ascentM']);

export function historyPanel({ $, all, state, read, save, setTime, applyRates }) {
  const saved = read('history', []);
  const records = Array.isArray(saved)
    ? saved.filter((record) => record && typeof record === 'object')
    : [];
  if (!records.length) records.push({ ...example });
  const fields = all('[data-record]');
  const select = $('#fuel-record-select');
  let index = Math.min(records.length - 1, Math.max(0, Math.trunc(Number(read('recordIndex', 0))) || 0));
  let sequence = 0;
  const current = () => records[index];
  const intake = historyIntakePanel({ $, all, read, save, current, store, getCourse, update, applyRates });
  const sweat = sweatPanel({ $, all, current, store, updateHistory: update });

  function getCourse() {
    return {
      timeBasis: current().timeBasis === 'timer' ? 'timer' : 'elapsed',
      elapsedMinutes: state.rates.minutes,
      kind: $('#fuel-current-kind').value,
      distanceKm: numeric($('#fuel-current-distance').value),
      ascentM: numeric($('#fuel-current-ascent').value),
      sameCourse: $('#fuel-same-course').checked,
      similarEffort: $('#fuel-same-effort').checked,
    };
  }

  function options() {
    select.replaceChildren(
      ...records.map((record, i) => new Option(record.title || '未命名活动', String(i))),
    );
    select.value = String(index);
  }
  function show() {
    options();
    for (const input of fields) {
      const value = current()[input.dataset.record];
      input.value = value ?? (input.dataset.record === 'timeBasis' ? 'elapsed' : '');
    }
    intake.show(current());
    sweat.show(current());
    update();
  }
  function update() {
    const record = current();
    const course = getCourse();
    const basis = course.timeBasis;
    const duration = basis === 'timer' ? record.timerMinutes : record.elapsedMinutes;
    const currentMinutes =
      basis === 'timer' ? numeric($('#fuel-current-timer').value) : state.rates.minutes;
    $('#fuel-current-timer-field').hidden = basis !== 'timer';
    const kcal = estimateEnergy(record, course, currentMinutes);
    $('#fuel-history-source').textContent = '记录来源 · ' + record.format;
    for (const field of all('[data-source]')) {
      field.textContent = sourceFor(record, field.dataset.source);
    }
    $('#fuel-use-history').disabled = !(record.elapsedMinutes > 0);
    intake.render(record, course);
    const basisName = basis === 'timer' ? '计时器用时' : '经过用时';
    if (kcal !== null) {
      $('#fuel-kcal').textContent =
        format(record.caloriesKcal) +
        ' × ' +
        format(currentMinutes) +
        ' ÷ ' +
        format(duration) +
        ' ≈ ' +
        format(Math.round(kcal)) +
        ' kcal（' +
        basisName +
        '）';
    } else if (
      basis === 'timer' &&
      ((state.rates.minutes > 0 && currentMinutes > state.rates.minutes) ||
        (record.elapsedMinutes > 0 && duration > record.elapsedMinutes))
    ) {
      $('#fuel-kcal').textContent = '计时器用时应在对应的经过用时以内，请核对本次与历史时长。';
    } else if (basis === 'timer' && !(currentMinutes > 0)) {
      $('#fuel-kcal').textContent = '填写本次预计计时器用时后，可按同样的时间口径估算。';
    } else {
      $('#fuel-kcal').textContent = '暂无可比估算。请核对活动类型、强度、路线、历史用时和热量。';
    }
  }
  function store() {
    save('history', records);
    save('recordIndex', index);
  }
  function resetComparison() {
    $('#fuel-same-effort').checked = current().format === '示例';
    $('#fuel-same-course').checked = false;
  }
  function add(record) {
    records.push(record);
    index = records.length - 1;
    resetComparison();
    store();
    show();
  }
  fields.forEach((input) =>
    input.addEventListener('input', () => {
      const key = input.dataset.record;
      const record = current();
      record[key] = input.type === 'number' ? numeric(input.value) : input.value;
      if (input.type === 'number')
        record.manualFields = [...new Set([...(record.manualFields ?? []), key])];
      if (comparisonFields.has(key)) {
        $('#fuel-same-course').checked = false;
        intake.resetWeather();
      }
      input.setAttribute('aria-invalid', String(!input.validity.valid));
      if (key === 'title') options();
      store();
      update();
    }),
  );
  for (const input of all(
    '#fuel-history input[id^=fuel-current], #fuel-history select[id^=fuel-current], #fuel-history input[id^=fuel-same]',
  )) {
    input.addEventListener('input', () => {
      if (['fuel-current-kind', 'fuel-current-distance', 'fuel-current-ascent'].includes(input.id)) {
        $('#fuel-same-course').checked = false;
        intake.resetWeather();
      }
      if (input.id === 'fuel-same-effort' && !input.checked) intake.resetWeather();
      update();
    });
  }
  $('#fuel-effort').addEventListener('input', () => {
    $('#fuel-same-effort').checked = false;
    intake.resetWeather();
    update();
  });
  $('#fuel-conditions').addEventListener('input', () => {
    intake.resetWeather();
    update();
  });
  select.onchange = () => {
    index = Number(select.value);
    save('recordIndex', index);
    resetComparison();
    show();
  };
  $('#fuel-use-history').onclick = () => {
    setTime(current().elapsedMinutes);
  };
  $('#fuel-new-record').onclick = () => add({ title: '手动记录', timeBasis: 'elapsed', format: '手动' });
  $('#fuel-history-file').onchange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const request = ++sequence;
    try {
      const record = await parseActivityFile(file);
      if (request !== sequence) return;
      add(record);
      $('#fuel-history-status').textContent = '已读取 ' + record.format + ' 活动摘要，可补全未记录字段。';
    } catch (error) {
      if (request === sequence) $('#fuel-history-status').textContent = error.message;
    } finally {
      if (request === sequence) event.target.value = '';
    }
  };
  resetComparison();
  show();
  return update;
}
