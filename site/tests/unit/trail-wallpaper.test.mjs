import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createRacePlan,
  parseStationTable,
  formatTime,
  formatOffset,
} from '../../src/lib/trail-tools/wallpaper/plan.mjs';

const input = {
  target: 180,
  zone: '+05:45',
  starts: ['2026-12-12T23:40', '2026-12-13T01:10'],
  stations: [
    { name: '山口', distanceKm: 10, stop: 10, cutoff: '2026-12-13T00:40', ascentM: 100, descentM: 0 },
    { name: '终点', distanceKm: 20, stop: 0, cutoff: '2026-12-13T02:40', ascentM: 0, descentM: 100 },
  ],
};
test('repairs an intermediate departure deadline and exactly preserves target and original cutoff', () => {
  const p = createRacePlan(input),
    [cp, finish] = p.stations;
  assert.equal(cp.arriveMinute, 40);
  assert.equal(cp.departureMargin, 10);
  assert.equal(cp.arrivalMargin, 20);
  assert.equal(finish.arriveMinute, 180);
  assert.equal(finish.departureMargin, 0);
  assert.equal(cp.segmentMinute + finish.segmentMinute, 180);
  assert.equal(finish.departMinute, null);
  assert.equal(p.waves[1].offset, 90);
  assert.equal(formatOffset(90), '+1:30');
  assert.equal(formatTime(p.waves[1].start + finish.cutoffMinute, p.zone), '12/13 04:10');
  assert.equal(finish.cutoff, input.stations[1].cutoff);
});
test('terrain weighting, missing cutoffs and elapsed-only plan', () => {
  const p = createRacePlan({
    target: 101,
    stations: [
      { name: '坡顶', distanceKm: 5, ascentM: 500, descentM: 0, stop: 1 },
      { name: '终点', distanceKm: 10, ascentM: 0, descentM: 0, stop: 0 },
    ],
  });
  assert.equal(p.stations[0].moveMinute, 66);
  assert.equal(p.stations[1].arriveMinute, 101);
  assert.equal(p.stations[1].arrivalMargin, null);
  assert.equal(p.waves.length, 0);
});
test('rejects invalid dates, unavailable budgets, unanchored cutoff and unmatched distances', () => {
  for (const changes of [
    { target: 1000 },
    { target: 1 },
    { starts: [] },
    { starts: ['2026-02-30T00:00'] },
    { starts: input.starts.toReversed?.() ?? [...input.starts].reverse() },
    { stations: [{ name: '终点', distanceKm: null, stop: 0 }] },
  ])
    assert.throws(() => createRacePlan({ ...input, ...changes }));
});
test('accepts dated tabular rows or CSV with blank cutoffs; rejects ambiguous clocks', () => {
  assert.deepEqual(parseStationTable('站点\t公里\t停留\t关门\n松溪\t5\t10\t2026-12-13 01:00\n终点,10,0,'), [
    { name: '松溪', distanceKm: 5, stop: 10, cutoff: '2026-12-13T01:00' },
    { name: '终点', distanceKm: 10, stop: 0, cutoff: '' },
  ]);
  assert.throws(() => parseStationTable('松溪,5,10,01:00'));
});

test('canvas preserves dated rows, wave shifts on every row and a highlighted zero finish', async () => {
  const { drawWallpaper, sheetPages } = await import('../../src/lib/trail-tools/wallpaper/draw.mjs');
  const plan = createRacePlan(input);
  const words = [];
  const ctx = new Proxy(
    {
      fillText(t) {
        words.push(String(t));
      },
      measureText(t) {
        return { width: String(t).length * 24 };
      },
    },
    { get: (o, k) => (k in o ? o[k] : () => {}) },
  );
  const canvas = { getContext: () => ctx };
  drawWallpaper(
    canvas,
    {
      plan,
      track: null,
      profile: { width: 200, height: 100 },
      race: '山地示例',
      group: '20K',
      color: '#216048',
    },
    0,
  );
  assert.equal(canvas.width, 1440);
  assert.equal(canvas.height, 3120);
  assert.equal(words.filter((t) => t.includes('第2枪 +1:30')).length, 2);
  assert.ok(words.includes('压关门 · 0分'));
  assert.ok(words.some((t) => t.includes('12/13 00:20')));
  assert.ok(sheetPages({ ...plan, stations: Array(30).fill(plan.stations[0]) }).length > 1);
});

test('每张屏保在站表说明下保留 Maple 名称、小红书号和原码', async () => {
  const { drawWallpaper, sheetPages } = await import('../../src/lib/trail-tools/wallpaper/draw.mjs');
  const plan = createRacePlan({
    target: 360,
    starts: Array.from({ length: 7 }, (_, i) => '2026-12-12T' + String(6 + i).padStart(2, '0') + ':00'),
    stations: Array.from({ length: 12 }, (_, i) => ({ name: '站点 ' + (i + 1), distanceKm: 5 * (i + 1), stop: 0 })),
  });
  const originalCode = { width: 247, height: 247 };
  const extraCode = { width: 240, height: 240 };
  const pages = sheetPages(plan);
  assert.equal(pages.length, 4);

  for (const page of pages.keys()) {
    const labels = [];
    const images = new Map();
    const ctx = {
      fillRect() {},
      fillText(value, x, y) {
        labels.push({ value, x, y });
      },
      drawImage(image, x, y, width, height) {
        images.set(image, { x, y, width, height });
      },
    };
    const canvas = { getContext: () => ctx };
    drawWallpaper(canvas, { plan, race: '多站比赛', authorQr: originalCode, signature: '赛事编辑', qr: extraCode }, page);

    const name = labels.find(({ value }) => value === 'Maple');
    const account = labels.find(({ value }) => value === '个人小红书 · 182426224');
    const note = labels.find(({ value }) => value.startsWith('个人计划'));
    assert.ok(name && account);
    assert.ok(note.y < name.y && name.y < account.y);
    const original = images.get(originalCode);
    const extra = images.get(extraCode);
    assert.ok(original.x > account.x && original.y > note.y);
    assert.equal(original.width, original.height);
    assert.ok(extra.x + extra.width < original.x);
    assert.ok(original.y + original.height <= canvas.height - 200);
    assert.ok(labels.some(({ value }) => value === '赛事编辑'));
    assert.ok(!labels.some(({ value }) => value.includes('跑者整理版')));
  }
});

test('import preview splits the real elevation line at track gaps', async () => {
  const { drawProfilePreview } = await import('../../src/lib/trail-tools/wallpaper/draw.mjs');
  let starts = 0;
  const labels = [];
  const ctx = new Proxy(
    {
      moveTo() {
        starts++;
      },
      fillText(t) {
        labels.push(t);
      },
    },
    { get: (o, k) => (k in o ? o[k] : () => {}) },
  );
  const track = {
    distanceKm: 3,
    points: [0, 1, 1, 3].map((d, i) => ({ distanceKm: d, elevationM: i * 18, segment: i < 2 ? 0 : 1 })),
  };
  drawProfilePreview({ getContext: () => ctx }, track, [
    { distanceKm: 1, name: '松溪' },
    { distanceKm: 3, name: '终点' },
  ]);
  assert.ok(labels.includes('CP1'));
  assert.ok(starts >= 4);
});

test('large finite distances cannot overflow the integer time allocation', () => {
  const plan = createRacePlan({
    target: 180,
    stations: [
      { name: '沿途', distanceKm: 5e307, stop: 5 },
      { name: '终点', distanceKm: 1e308, stop: 0 },
    ],
  });
  assert.equal(plan.stations.at(-1).arriveMinute, 180);
  assert.ok(plan.stations.every((station) => Number.isSafeInteger(station.moveMinute)));
});

test('invalid station table cannot replace a usable plan', () => {
  assert.throws(() => parseStationTable('沿途,5,3,\n终点,10,3,'), /终点.*0/);
  assert.throws(() => parseStationTable('沿途,8,3,\n终点,7,0,'), /递增/);
});
