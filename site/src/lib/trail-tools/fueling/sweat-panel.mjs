import { measuredSweatRate, numeric } from './plan.mjs';
import { bodyMassChange } from './personal-fueling.mjs';
import { format } from './ui.mjs';

function readMeasurement(fields) {
  return Object.fromEntries(fields.map((field) => [field.dataset.sweat, numeric(field.value)]));
}

export function sweatPanel({ $, all, current, store, updateHistory }) {
  const fields = all('[data-sweat]');
  const output = $('#fuel-sweat-rate');
  const changeOutput = $('#fuel-sweat-mass-change');
  const save = $('#fuel-save-sweat');
  const status = $('#fuel-sweat-status');

  function render() {
    const { before, after, drinks, urine, minutes } = readMeasurement(fields);
    const rate = measuredSweatRate(before, after, drinks, urine, minutes);
    save.disabled = rate === null;
    const change = bodyMassChange(before, after);
    changeOutput.textContent = change === null ? '' : '体重变化 ' + format(change) + '%';
    if ([before, after, drinks, urine, minutes].includes(null)) {
      output.textContent = '';
      return;
    }
    output.textContent =
      rate === null
        ? '核对称重、用时和喝入排出的液体量。'
        : '该次训练的估算出汗率约 ' + format(Math.round(rate)) + ' mL/h';
  }

  for (const field of fields)
    field.addEventListener('input', () => {
      status.textContent = '';
      render();
    });
  save.addEventListener('click', () => {
    const record = current();
    record.sweat = readMeasurement(fields);
    store();
    status.textContent = '已把汗率测量保存到「' + (record.title || '未命名活动') + '」。';
    updateHistory();
  });

  return {
    show(record) {
      for (const field of fields) {
        const key = field.dataset.sweat;
        field.value = record.sweat?.[key] ?? (key === 'urine' ? 0 : '');
      }
      status.textContent = record.sweat ? '已读取这次活动保存的汗率测量。' : '';
      render();
    },
  };
}
