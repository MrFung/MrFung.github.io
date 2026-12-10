import { catalog, tally, combine, nutrients } from './foods.mjs';
import { numeric } from './plan.mjs';
import { element, field, selectField, format, names, units } from './ui.mjs';

export function foodPanel({ $, state, read, save }) {
  let foods = read('foods', catalog());
  if (!Array.isArray(foods) || !foods.length) foods = catalog();
  const result = $('#fuel-food-result');
  const packing = $('#fuel-packing');
  const rows = $('#fuel-food-list');
  const fallback = $('#fuel-copy-fallback');
  let copyText = '';
  const store = () => save('foods', foods);
  function refresh() {
    result.replaceChildren();
    packing.replaceChildren();
    fallback.hidden = true;
    $('#fuel-copy-status').textContent = '';
    const valid = foods.every(
      (food) =>
        numeric(food.quantity) !== null &&
        numeric(food.step) > 0 &&
        Math.abs(food.quantity / food.step - Math.round(food.quantity / food.step)) < 0.000001,
    );
    $('#fuel-copy').disabled = !valid || !state.goals;
    if (!valid) {
      result.textContent = '请填写有效的摄入份数，并按每种食物的可拆分份量调整。';
      return;
    }
    const { amount, partial, packing: items } = tally(foods);
    const lines = nutrients.map((key) => {
      const hasUnknown = partial.includes(key);
      let actual = format(amount[key]) + ' ' + units[key];
      if (hasUnknown) actual = amount[key] > 0 ? '已知 ' + actual + '，另有未知' : '未知';
      const target = state.goals?.[key];
      let comparison = '请先填写训练参数';
      if (hasUnknown) comparison = '部分标签缺失，差额未知';
      else if (target !== undefined) {
        const delta = amount[key] - target;
        comparison =
          Math.abs(delta) < 0.001
            ? '刚好达到目标'
            : (delta < 0 ? '还差 ' : '多出 ') + format(Math.abs(delta)) + ' ' + units[key];
      }
      return (
        names[key] + ' ' + actual + ' / 目标 ' + format(target) + ' ' + units[key] + ' · ' + comparison
      );
    });
    lines.forEach((line) => result.append(element('p', line, 'fuel-leg')));
    const packed = items.map(
      (food) =>
        (food.name || '未命名补给品') +
        '（' +
        (food.serving || '每份') +
        '）· 摄入 ' +
        format(food.quantity) +
        ' 份，携带 ' +
        format(food.carry) +
        ' 份',
    );
    if (!packed.length) packed.push('尚未安排补给品。');
    packed.forEach((line) => packing.append(element('li', line)));
    copyText = [
      'FUGA 补给计划 · ' + format(state.rates.minutes) + ' 分钟',
      ...lines,
      '携带清单',
      ...packed,
    ].join('\n');
  }
  function render() {
    rows.replaceChildren();
    foods.forEach((food) => {
      const row = element('div', '', 'fuel-item');
      const candidate = field('参与自动组合 · ' + food.name, food.selected, 'checkbox');
      const details = element('details');
      const summary = element('summary');
      const grid = element('div', '', 'fuel-fields');
      function describe() {
        const title = food.name || '未命名补给品';
        summary.textContent = title + ' · ' + (food.serving || '每份') + '（编辑标签）';
        candidate.label.lastChild.textContent = '参与自动组合 · ' + title;
      }
      describe();
      candidate.input.onchange = () => {
        food.selected = candidate.input.checked;
        store();
      };
      details.append(summary, grid);
      const quantity = field(food.name + '摄入份数', food.quantity, 'number', { step: String(food.step) });
      for (const [key, title] of [
        ['name', '名称'],
        ['serving', '每份规格'],
        ...nutrients.map((k) => [k, '每份' + names[k] + '（' + units[k] + '）']),
      ]) {
        const number = nutrients.includes(key);
        const item = field(title, food[key], number ? 'number' : 'text');
        item.input.placeholder = number ? '未知' : '';
        item.input.oninput = () => {
          food[key] = number ? numeric(item.input.value) : item.input.value;
          item.input.setAttribute('aria-invalid', String(!item.input.validity.valid));
          quantity.label.firstChild.textContent = food.name + '摄入份数';
          describe();
          store();
          refresh();
        };
        grid.append(item.label);
      }
      const increment = selectField('可拆分份量', String(food.step), [
        ['1', '整份'],
        ['0.5', '半份'],
        ['0.25', '四分之一份'],
      ]);
      increment.input.onchange = () => {
        food.step = Number(increment.input.value);
        quantity.input.step = increment.input.value;
        store();
        refresh();
      };
      grid.append(increment.label);
      function caption() {
        return nutrients
          .map(
            (k) => names[k] + ' ' + (numeric(food[k]) === null ? '未知' : format(food[k]) + ' ' + units[k]),
          )
          .join(' · ');
      }
      const perServing = element('p', caption());
      details.oninput = () => {
        perServing.textContent = caption();
      };
      quantity.input.oninput = () => {
        food.quantity = numeric(quantity.input.value);
        quantity.input.setAttribute(
          'aria-invalid',
          String(food.quantity === null || !quantity.input.validity.valid),
        );
        store();
        refresh();
      };
      row.append(details, perServing, quantity.label, candidate.label);
      rows.append(row);
    });
  }
  $('#fuel-add-food').onclick = () => {
    foods.push({
      id: crypto.randomUUID(),
      name: '自定义补给品',
      serving: '1 份',
      selected: true,
      carbs: null,
      fluid: null,
      sodium: null,
      step: 1,
      quantity: 0,
    });
    store();
    render();
    refresh();
    const last = rows.lastElementChild.querySelector('details');
    last.open = true;
    last.querySelector('input').focus();
  };
  $('#fuel-combine').onclick = () => {
    const status = $('#fuel-combo-status');
    if (!state.goals) {
      status.textContent = '请先填写完整的训练目标。';
      return;
    }
    if (
      !foods.some(
        (food) =>
          food.selected &&
          nutrients.every((k) => numeric(food[k]) !== null) &&
          nutrients.some((k) => food[k] > 0),
      )
    ) {
      status.textContent = '请勾选至少一种标签完整、能提供补给的候选品。';
      return;
    }
    foods = combine(foods, state.goals);
    store();
    render();
    refresh();
    status.textContent = '已按候选品与可拆分份量生成近似组合。请查看差额，可手动调整。';
  };
  $('#fuel-copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(copyText);
      $('#fuel-copy-status').textContent = '已复制携带清单和摄入核对。';
    } catch {
      fallback.hidden = false;
      fallback.querySelector('textarea').value = copyText;
      fallback.querySelector('textarea').select();
    }
  };
  render();
  return refresh;
}
