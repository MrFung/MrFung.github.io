const clockPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const zonePattern = /^[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00)$/;

function requireValue(ok, message) {
  if (!ok) throw new Error(message);
}

export function duration(minutes) {
  return Math.floor(minutes / 60) + ':' + String(minutes % 60).padStart(2, '0');
}
export const formatOffset = (minutes) => '+' + (minutes < 60 ? minutes + '分' : duration(minutes));

function zoneMinutes(zone) {
  requireValue(zonePattern.test(zone), '时区请填 UTC 偏移，例如 +08:00。');
  return (zone[0] === '-' ? -1 : 1) * (Number(zone.slice(1, 3)) * 60 + Number(zone.slice(4)));
}

function instant(value, zone) {
  requireValue(clockPattern.test(value), '请填写完整的日期和钟点。');
  const wall = new Date(value + 'Z');
  requireValue(
    Number.isFinite(wall.valueOf()) && wall.toISOString().slice(0, 16) === value,
    '日期或钟点无效。',
  );
  return wall.valueOf() / 60000 - zoneMinutes(zone);
}

export function formatTime(minute, zone) {
  return new Date((minute + zoneMinutes(zone)) * 60000)
    .toISOString()
    .slice(5, 16)
    .replace('-', '/')
    .replace('T', ' ');
}

export function parseStationTable(text) {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .filter((line) => line.trim());
  if (/^(站点|站名|名称)[,，\t]/.test(lines[0])) lines.shift();
  requireValue(lines.length, '请先粘贴站点表。');
  let previousKm = 0;
  return lines.map((line, i) => {
    const cells = line.split(line.includes('\t') ? '\t' : /[,，]/).map((s) => s.trim());
    const [name, km, stop = '0', raw = ''] = cells,
      cutoff = raw.replace(' ', 'T');
    requireValue(
      cells.length >= 2 &&
        cells.length <= 4 &&
        name &&
        km &&
        Number(km) > 0 &&
        Number.isFinite(Number(km)) &&
        /^\d+$/.test(stop || '0'),
      '第 ' + (i + 1) + ' 行需要站名、累计公里、停留分钟和可选的关门日期钟点。',
    );
    const distanceKm = Number(km);
    const stopMinutes = Number(stop);
    requireValue(distanceKm > previousKm, '第 ' + (i + 1) + ' 行的累计公里须递增。');
    requireValue(Number.isSafeInteger(stopMinutes), '第 ' + (i + 1) + ' 行的停留分钟数无效。');
    requireValue(i < lines.length - 1 || stopMinutes === 0, '终点的停留须为 0 分钟。');
    if (cutoff) instant(cutoff, '+00:00');
    previousKm = distanceKm;
    return { name, distanceKm, stop: stopMinutes, cutoff };
  });
}

function allocate(total, weights) {
  const largest = weights.reduce((max, weight) => Math.max(max, weight), 0);
  requireValue(Number.isFinite(largest) && largest > 0, '赛段距离或升降数据无效。');
  const normalized = weights.map((weight) => weight / largest);
  const sum = normalized.reduce((total, weight) => total + weight, 0);
  const shares = normalized.map((weight) => total * (weight / sum));
  const whole = shares.map(Math.floor);
  const order = shares.map((n, i) => ({ i, rest: n - whole[i] })).sort((a, b) => b.rest - a.rest);
  const spare = total - whole.reduce((a, b) => a + b, 0);
  for (const { i } of order.slice(0, spare)) whole[i]++;
  return whole;
}

export function createRacePlan({ target, stations, starts = [], zone = '+08:00' }) {
  zoneMinutes(zone);
  requireValue(
    Number.isSafeInteger(target) && target > 0 && target <= 525600,
    '目标用时请填写 1 至 525600 的整数分钟。',
  );
  requireValue(stations?.length, '请添加终点与累计公里。');
  const waves = starts.map((value) => ({ value, start: instant(value, zone) }));
  waves.forEach((wave, i) => {
    requireValue(!i || wave.start > waves[i - 1].start, '各枪起跑时间须依次递增。');
    wave.offset = wave.start - waves[0].start;
  });
  let previous = 0,
    stopTotal = 0;
  const rows = stations.map((s, i) => {
    const km = s.distanceKm - previous;
    requireValue(
      s.name?.trim() && Number.isFinite(s.distanceKm) && km > 0,
      '第 ' + (i + 1) + ' 站需填写站名，累计公里须逐站递增。',
    );
    requireValue(
      [s.ascentM, s.descentM].every((amount) => amount == null || (Number.isFinite(amount) && amount >= 0)),
      s.name + ' 的升降数据无效。',
    );
    requireValue(Number.isSafeInteger(s.stop) && s.stop >= 0, '请核对 ' + s.name + ' 的停留分钟数。');
    requireValue(i !== stations.length - 1 || s.stop === 0, '终点的停留须为 0 分钟。');
    requireValue(!s.cutoff || waves.length, '输入关门钟点前，请先填写首枪起跑日期与时间。');
    const cutoffMinute = s.cutoff ? instant(s.cutoff, zone) - waves[0].start : null;
    previous = s.distanceKm;
    stopTotal += s.stop;
    return { ...s, km, cutoffMinute };
  });
  const weights = rows.map((s) => s.km + (s.ascentM ?? 0) / 100 + (s.descentM ?? 0) / 500);
  const moveTotal = target - stopTotal;
  requireValue(moveTotal >= rows.length, '目标用时不足以覆盖停留和各段移动，请核对目标或停留。');
  const moving = allocate(moveTotal - rows.length, weights).map((n) => n + 1);
  let elapsed = 0,
    adjusted = false;
  for (let i = 0; i < rows.length - 1; i++) {
    elapsed += moving[i] + rows[i].stop;
    if (rows[i].cutoffMinute === null) continue;
    const excess = elapsed + 10 - rows[i].cutoffMinute;
    if (excess <= 0) continue;
    const slack = moving.slice(0, i + 1).map((n) => n - 1);
    requireValue(
      slack.reduce((a, b) => a + b, 0) >= excess,
      rows[i].name + ' 无法在关门前留足 10 分钟离站余量，请核对关门与停留。',
    );
    const reductions = allocate(excess, slack);
    reductions.forEach((n, j) => (moving[j] -= n));
    allocate(excess, weights.slice(i + 1)).forEach((n, j) => (moving[i + 1 + j] += n));
    elapsed -= excess;
    adjusted = true;
  }
  elapsed = 0;
  rows.forEach((s, i) => {
    s.moveMinute = moving[i];
    s.segmentMinute = moving[i] + (rows[i - 1]?.stop ?? 0);
    elapsed += moving[i];
    s.arriveMinute = elapsed;
    s.arrivalMargin = s.cutoffMinute === null ? null : s.cutoffMinute - elapsed;
    elapsed += s.stop;
    s.departMinute = i === rows.length - 1 ? null : elapsed;
    s.departureMargin = s.cutoffMinute === null ? null : s.cutoffMinute - elapsed;
    requireValue(
      s.departureMargin === null || s.departureMargin >= (s.departMinute === null ? 0 : 10),
      s.name + ' 将超过关门，请调整目标或核对钟点。',
    );
  });
  requireValue(elapsed === target, '分段用时无法与目标对齐，请核对赛段资料。');
  return { target, zone, waves, stations: rows, stopTotal, moveTotal, adjusted };
}
