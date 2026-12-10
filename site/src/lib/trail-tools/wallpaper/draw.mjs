import { TRAIL_WALLPAPER_AUTHOR } from '../../../content/trailTools.mjs';
import { duration, formatTime, formatOffset } from './plan.mjs';

function tint(hex, white) {
  const n = parseInt(hex.slice(1), 16);
  return (
    'rgb(' +
    [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(255 * white + v * (1 - white))).join(',') +
    ')'
  );
}

function fitImage(ctx, image, x, y, w, h) {
  const ratio = Math.min(w / image.width, h / image.height);
  const width = image.width * ratio,
    height = image.height * ratio;
  ctx.drawImage(image, x + (w - width) / 2, y + (h - height) / 2, width, height);
}

export function sheetPages(plan) {
  const pages = [],
    other = plan.waves.slice(1);
  for (let w = 0; w < Math.max(1, other.length); w += 5) {
    const waves = other.slice(w, w + 5).map((wave, i) => ({ ...wave, number: w + i + 2 }));
    const capacity = waves.length > 3 ? 6 : waves.length ? 8 : 10;
    for (let s = 0; s < plan.stations.length; s += capacity)
      pages.push({ waves, stations: plan.stations.slice(s, s + capacity), startIndex: s });
  }
  return pages;
}

export function hasProfile(track) {
  return track?.points.some(
    (p, i, a) =>
      i > 0 &&
      Number.isFinite(p.elevationM) &&
      Number.isFinite(a[i - 1].elevationM) &&
      p.segment === a[i - 1].segment &&
      p.distanceKm > a[i - 1].distanceKm,
  );
}

function elevation(ctx, track, stations, ink, text) {
  let low = Infinity,
    high = -Infinity;
  for (const p of track.points)
    if (Number.isFinite(p.elevationM)) {
      low = Math.min(low, p.elevationM);
      high = Math.max(high, p.elevationM);
    }
  const left = 126,
    right = 1360,
    top = 1255,
    bottom = 1410;
  const px = (d) => left + (d / track.distanceKm) * (right - left);
  const py = (e) =>
    high === low ? (bottom + top) / 2 : bottom - ((e - low) / (high - low)) * (bottom - top);
  ctx.lineWidth = 2;
  for (const value of new Set([high, low])) {
    const y = py(value);
    ctx.strokeStyle = '#cbd6d0';
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
    ctx.stroke();
    text(Math.round(value) + 'm', 54, y - 5, 21, 66);
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  ctx.beginPath();
  let last = null;
  for (const p of track.points) {
    if (Number.isFinite(p.elevationM)) {
      if (!last || last.segment !== p.segment) ctx.moveTo(px(p.distanceKm), py(p.elevationM));
      else ctx.lineTo(px(p.distanceKm), py(p.elevationM));
      last = p;
    } else last = null;
  }
  ctx.stroke();
  let labelEnd = left + 90;
  for (const [index, s] of stations.entries()) {
    const x = px(s.distanceKm);
    ctx.fillStyle = ink;
    ctx.fillRect(x - 2, bottom + 5, 4, 9);
    if (x > labelEnd && x < right - 170) {
      text('CP' + (index + 1), x - 15, bottom + 39, 22, 86);
      labelEnd = x + 90;
    }
  }
  text('0 km', left, bottom + 39, 22, 180);
  text(track.distanceKm.toFixed(1) + ' km', right - 144, bottom + 39, 22, 144);
}

export function drawProfilePreview(canvas, track, stations) {
  canvas.width = 1440;
  canvas.height = 278;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#faf4f7';
  ctx.fillRect(0, 0, 1440, 278);
  ctx.translate(0, -1192);
  elevation(ctx, track, stations, '#a32858', (value, x, y, size, width) => {
    ctx.fillStyle = '#685561';
    ctx.font = '500 ' + size + 'px sans-serif';
    ctx.fillText(value, x, y, width);
  });
}

function drawAttribution(ctx, y, data, rect, text) {
  const { name, account } = TRAIL_WALLPAPER_AUTHOR;
  rect(52, y, 1336, 2, tint(data.color, 0.65));
  text(name, 52, y + 65, 41, 900, 750);
  text(account, 52, y + 105, 31, 900);
  if (data.signature) text(data.signature, 52, y + 144, 28, 900);
  if (data.qr) {
    text('附加二维码', 1012, y + 39, 22, 144);
    fitImage(ctx, data.qr, 1012, y + 52, 144, 144);
  }
  if (data.authorQr) fitImage(ctx, data.authorQr, 1208, y + 16, 180, 180);
}

export function drawWallpaper(canvas, data, pageIndex = 0) {
  const {
    plan,
    race,
    group,
    location = '',
    track,
    profile,
    profileStations = plan.stations,
    color = '#43715d',
  } = data;
  const pages = sheetPages(plan),
    page = pages[pageIndex];
  canvas.width = 1440;
  canvas.height = 3120;
  const ctx = canvas.getContext('2d');
  const ink = tint(color, 0.04),
    dark = '#172a23',
    muted = '#40554d';
  const rect = (x, y, w, h, fill) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  };
  function text(value, x, y, size, width, weight = 500, fill = dark) {
    ctx.font = weight + ' ' + size + 'px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillStyle = fill;
    ctx.fillText(String(value), x, y, width);
  }
  const base = plan.waves[0]?.start,
    clock = (n) => (base === undefined ? duration(n) : formatTime(base + n, plan.zone));
  rect(0, 0, 1440, 3120, tint(color, 0.95));
  rect(52, 678, 112, 10, ink);
  text([location, group].filter(Boolean).join('  /  ') || '个人路书', 52, 748, 36, 1300, 600);
  text(race, 48, 858, 82, 1340, 750);
  let timingMode = '累计用时版';
  if (plan.waves.length === 1) timingMode = '单枪计划';
  if (plan.waves.length > 1) timingMode = plan.waves.length + '枪通用 · 首枪基准';
  text('目标 ' + duration(plan.target) + ' · ' + timingMode, 52, 925, 44, 1320, 650);
  const when =
    base === undefined
      ? '从起点累计计时'
      : plan.waves[0].value.slice(0, 10) +
        ' 起跑 ' +
        clock(0).slice(6) +
        '   /   完赛 ' +
        clock(plan.target) +
        '   UTC' +
        plan.zone;
  text(when, 52, 988, 33, 1336);
  if (page.waves.length) {
    const starts = [
      '第1枪 ' + clock(0),
      ...page.waves.map((w) => '第' + w.number + '枪 ' + formatTime(w.start, plan.zone)),
    ];
    for (let i = 0; i < starts.length; i += 3)
      text(starts.slice(i, i + 3).join('     '), 52, 1030 + (i / 3) * 35, 28, 1336);
  }
  const total = plan.stations.at(-1).distanceKm;
  const meters = (n) => (Number.isFinite(n) ? Math.round(n) + 'm' : '—');
  rect(52, 1090, 1336, 78, tint(color, 0.79));
  text(
    total.toFixed(2) +
      ' km     ↑ ' +
      meters(track?.ascentM) +
      '     ↓ ' +
      meters(track?.descentM) +
      '     停留 ' +
      plan.stopTotal +
      '分',
    74,
    1141,
    38,
    1290,
    650,
  );
  text(profile ? '导入的赛事海拔图' : 'GPX 海拔 · 轨迹里程', 52, 1206, 29, 1100, 650);
  if (profile) fitImage(ctx, profile, 52, 1220, 1336, 228);
  else if (hasProfile(track)) elevation(ctx, track, profileStations, ink, text);
  else text('缺少连续海拔记录，请导入赛事海拔图', 52, 1350, 34, 1300);

  const xs = [52, 350, 568, 785, 1097, 1388];
  const width = (i) => xs[i + 1] - xs[i] - 27;
  const headY = 1493,
    startY = headY + 104;
  rect(52, headY, 1336, 104, '#213e32');
  const titles = ['站点', '本段距离', '段耗时', base === undefined ? '累计到站' : '首枪到站', '首枪关门'];
  if (!plan.waves.length) titles[4] = '关门';
  const captions = [
    '累计公里',
    '升 / 降',
    '累计用时',
    base === undefined ? '累计离站' : '离站',
    '离站 / 终点余量',
  ];
  titles.forEach((t, i) => {
    text(t, xs[i] + 13, headY + 46, 33, width(i), 700, '#fff');
    text(captions[i], xs[i] + 13, headY + 82, 24, width(i), 450, '#e0ece5');
  });
  const rowH = Math.min(page.waves.length ? 210 : 174, Math.floor(1000 / page.stations.length));
  page.stations.forEach((s, i) => {
    const y = startY + i * rowH,
      finish = s.departMinute === null,
      limit = finish && s.departureMargin === 0;
    const stripe = i % 2 ? 0.91 : 0.97;
    rect(52, y, 1336, rowH - 2, limit ? '#ffdf91' : tint(color, finish ? 0.74 : stripe));
    let margin = '未填关门';
    if (s.departureMargin !== null) margin = '余 ' + s.departureMargin + '分';
    if (limit) margin = '压关门 · 0分';
    const primary = [
      s.name,
      s.km.toFixed(2) + ' km',
      duration(s.segmentMinute),
      clock(s.arriveMinute),
      s.cutoffMinute === null ? '—' : clock(s.cutoffMinute),
    ];
    const secondary = [
      s.distanceKm.toFixed(2) + ' km',
      '↑' + meters(s.ascentM) + ' ↓' + meters(s.descentM),
      duration(s.arriveMinute),
      finish ? '完赛' : '离 ' + clock(s.departMinute),
      margin,
    ];
    primary.forEach((v, j) => text(v, xs[j] + 13, y + 46, 36, width(j), 700));
    secondary.forEach((v, j) => text(v, xs[j] + 13, y + 83, 26, width(j), 550, limit ? '#583708' : muted));
    const shifts = page.waves.map((w) => '第' + w.number + '枪 ' + formatOffset(w.offset));
    const shiftLabel = finish ? '完赛 / 关门均加    ' : '到站 / 离站 / 关门均加    ';
    for (let k = 0; k < shifts.length; k += 3)
      text(
        (k === 0 ? shiftLabel : '') + shifts.slice(k, k + 3).join('     '),
        65,
        y + 116 + Math.floor(k / 3) * 32,
        25,
        1304,
        600,
      );
  });
  const noteY = startY + rowH * page.stations.length + 48;
  const hasPages = pages.length > 1;
  text('个人计划 · 段耗时含前站停留。关门按录入值；后枪按起跑差顺延。', 52, noteY, 28, hasPages ? 1060 : 1336);
  if (page.waves.length) text('后枪加时满 1 小时以「时:分」表示。', 52, noteY + 40, 26, 1080);
  if (hasPages) text('第 ' + (pageIndex + 1) + ' / ' + pages.length + ' 张', 1160, noteY, 27, 228);
  drawAttribution(ctx, noteY + (page.waves.length ? 67 : 27), { ...data, color }, rect, text);
}
