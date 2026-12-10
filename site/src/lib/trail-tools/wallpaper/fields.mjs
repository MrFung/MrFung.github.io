export function el(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

export function field(title, type, value, key) {
  const label = el('label', title),
    input = el('input');
  input.type = type;
  input.value = value ?? '';
  input.dataset.key = key;
  if (type === 'number') {
    input.min = '0';
    input.step = key === 'distanceKm' ? 'any' : '1';
  }
  if (key === 'name') input.maxLength = 60;
  label.append(input);
  return label;
}

export function removeButton(label, callback) {
  const button = el('button', '移除');
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.addEventListener('click', callback);
  return button;
}
