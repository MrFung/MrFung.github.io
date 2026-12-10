import assert from 'node:assert/strict';
import test from 'node:test';
import { parseActivityFile } from '../../src/lib/trail-tools/activity.mjs';
import { makeActivityFit } from '../fixtures/trail-tools/activity-fit.mjs';

test('reads separate time fields, calories, gain and sport from an activity FIT', async () => {
  const file = new File([makeActivityFit()], 'practice.FIT');
  const result = await parseActivityFile(file);
  assert.deepEqual(result, {
    format: 'FIT', title: 'practice', kind: 'trail', distanceKm: 24.5,
    ascentM: 1100, elapsedMinutes: 175, timerMinutes: 170, caloriesKcal: 1350,
    heartRateBpm: 151, timeBasis: 'elapsed', caloriesBasis: 'device',
  });
});

test('retains missing calories and rejects FIT course plans as historical activities', async () => {
  const result = await parseActivityFile(new File([makeActivityFit({ withCalories: false })], 'practice.fit'));
  assert.equal(result.caloriesKcal, null);
  assert.equal(result.caloriesBasis, null);
  await assert.rejects(
    parseActivityFile(new File([makeActivityFit({ withSession: false })], 'course.fit')),
    /活动记录/,
  );
});

test('reports corrupted and unsupported historical activity files', async () => {
  const corrupt = makeActivityFit();
  corrupt[25] ^= 0xff;
  await assert.rejects(parseActivityFile(new File([corrupt], 'corrupt.fit')), /无法读取 FIT/);
  await assert.rejects(parseActivityFile(new File([''], 'course.txt')), /FIT、TCX 或 GPX/);
});

test('cycling track FIT is never inferred as a road running record', async () => {
  const file = new File([makeActivityFit({ cycling: true })], 'cycling.fit');
  const result = await parseActivityFile(file);
  assert.equal(result.kind, null);
  assert.equal(result.caloriesKcal, 1350);
});
