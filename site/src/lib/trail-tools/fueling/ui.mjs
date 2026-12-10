export const format = (value) =>
  Number.isFinite(value) ? value.toLocaleString('zh-CN', { maximumFractionDigits: 2 }) : '未记录';
export const names = { carbs: '碳水', fluid: '液体', sodium: '钠' };
export const units = { carbs: 'g', fluid: 'mL', sodium: 'mg' };
export function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
export function field(title, value, type = 'number', props = {}) {
  const label = element('label', title);
  const input = element('input');
  input.type = type;
  if (type === 'number') Object.assign(input, { min: '0', step: 'any' });
  Object.assign(input, props);
  if (type === 'checkbox') {
    input.checked = Boolean(value);
    label.className = 'fuel-check';
    label.prepend(input);
  } else {
    input.value = value ?? '';
    label.append(input);
  }
  return { label, input };
}
export function selectField(title, value, options) {
  const label = element('label', title);
  const input = element('select');
  for (const [key, name] of options) input.add(new Option(name, key));
  input.value = value;
  label.append(input);
  return { label, input };
}
