import { parseActivityFile } from '../activity.mjs';
import { numeric, estimateEnergy } from './plan.mjs';
import { format } from './ui.mjs';

const example = {
  title:'课程示例 · 18 km 越野', kind:'trail', format:'示例', distanceKm:18, ascentM:600,
  elapsedMinutes:175, timerMinutes:null, heartRateBpm:null,
  caloriesKcal:1350, caloriesBasis:'example', timeBasis:'elapsed',
};
export function historyPanel({ $, all, state, read, save, setTime }) {
  const saved = read('history', []);
  const records = Array.isArray(saved) ? saved.filter(record => record && typeof record === 'object') : [];
  if (!records.length) records.push({ ...example });
  const fields = all('[data-record]');
  const select = $('#fuel-record-select');
  let index = Math.min(records.length-1, Math.max(0, Number(read('recordIndex', 0)) || 0));
  let sequence = 0;
  const current = () => records[index];
  function options() {
    select.replaceChildren(...records.map((record,i) => new Option(record.title || '未命名活动', String(i))));
    select.value = String(index);
  }
  function show() {
    options();
    for (const input of fields) {
      const value = current()[input.dataset.record];
      input.value = value ?? (input.dataset.record === 'timeBasis' ? 'elapsed' : '');
    }
    update();
  }
  function update() {
    const record = current();
    const basis = record.timeBasis === 'timer' ? 'timer' : 'elapsed';
    const duration = basis === 'timer' ? record.timerMinutes : record.elapsedMinutes;
    const course = {
      kind:$('#fuel-current-kind').value, distanceKm:numeric($('#fuel-current-distance').value),
      ascentM:numeric($('#fuel-current-ascent').value), sameCourse:$('#fuel-same-course').checked,
      similarEffort:$('#fuel-same-effort').checked,
    };
    const kcal = estimateEnergy(record, course, state.rates.minutes);
    const source = { device:'设备记录', manual:'手动填写', example:'课程示例' };
    $('#fuel-calorie-source').textContent = '热量来源 · '+(source[record.caloriesBasis] ?? '未记录');
    $('#fuel-use-history').disabled = !(duration > 0);
    $('#fuel-kcal').textContent = kcal === null ? '暂无可比估算。请核对活动类型、强度、路线、历史用时和热量。'
      : format(record.caloriesKcal)+' × '+format(state.rates.minutes)+' ÷ '+format(duration)+' ≈ '+format(Math.round(kcal))+' kcal';
  }
  function store() { save('history', records); save('recordIndex', index); }
  function resetComparison() {
    $('#fuel-same-effort').checked = current().format === '示例';
    $('#fuel-same-course').checked = false;
  }
  function add(record) {
    records.push(record);
    index = records.length-1;
    resetComparison();
    store(); show();
  }
  fields.forEach(input => input.addEventListener('input', () => {
    const key = input.dataset.record;
    const record = current();
    record[key] = input.type === 'number' ? numeric(input.value) : input.value;
    if (key === 'caloriesKcal') record.caloriesBasis = record[key] === null ? null : 'manual';
    input.setAttribute('aria-invalid', String(!input.validity.valid));
    if (key === 'title') options();
    store(); update();
  }));
  for (const input of all('#fuel-history input[id^=fuel-current], #fuel-history select[id^=fuel-current], #fuel-history input[id^=fuel-same]')) {
    input.addEventListener('input', update);
  }
  select.onchange = () => { index = Number(select.value); save('recordIndex', index); resetComparison(); show(); };
  $('#fuel-use-history').onclick = () => {
    const record = current();
    setTime(record.timeBasis === 'timer' ? record.timerMinutes : record.elapsedMinutes);
  };
  $('#fuel-new-record').onclick = () => add({title:'手动记录', timeBasis:'elapsed', format:'手动'});
  $('#fuel-history-file').onchange = async event => {
    const file = event.target.files[0];
    if (!file) return;
    const request = ++sequence;
    try {
      const record = await parseActivityFile(file);
      if (request !== sequence) return;
      add(record);
      $('#fuel-history-status').textContent = '已读取 '+record.format+' 活动摘要，可补全未记录字段。';
    } catch (error) {
      if (request === sequence) $('#fuel-history-status').textContent = error.message;
    }
    event.target.value = '';
  };
  resetComparison();
  show();
  return update;
}
