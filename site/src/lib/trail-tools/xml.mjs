export function readXml(text, rootName) {
  if (/<!DOCTYPE/i.test(text)) throw new Error('运动文件包含不支持的 XML 声明。');
  const document = new DOMParser().parseFromString(text, 'application/xml');
  if (document.documentElement.localName !== rootName ||
      document.getElementsByTagNameNS('*', 'parsererror').length) {
    throw new Error(`无法识别 ${rootName} 文件，请导入原始导出文件。`);
  }
  return document.documentElement;
}

export function children(element, name) {
  return Array.from(element?.children ?? []).filter((child) => child.localName === name);
}

export function child(element, name) {
  return children(element, name)[0];
}

export function value(element, name) {
  return child(element, name)?.textContent?.trim() ?? '';
}

export function finiteNumber(text) {
  if (text == null || (typeof text === 'string' && !text.trim())) return null;
  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}

export function recordedTime(text) {
  // Require an offset so the browser's time zone cannot change the result.
  if (!/^\d{4}-\d{2}-\d{2}T.+(?:Z|[+-]\d\d:\d\d)$/i.test(text)) return null;
  return finiteNumber(Date.parse(text));
}
