import assert from 'node:assert/strict';
import test from 'node:test';
import {
  durationInMinutes,
  restoreQuickPlan,
  splitDuration,
  suggestedRates,
} from '../../src/lib/trail-tools/fueling/quick-plan.mjs';
import { targets } from '../../src/lib/trail-tools/fueling/plan.mjs';

test('quick plan accepts hours and minutes separately and validates the time', () => {
  assert.equal(durationInMinutes('2', '30'), 150);
  assert.equal(durationInMinutes('', '45'), 45);
  assert.equal(durationInMinutes('3', ''), 180);
  assert.equal(durationInMinutes('2', '55.25'), 175.25);
  assert.equal(durationInMinutes(0, 0), null);
  assert.equal(durationInMinutes(2, 60), null);
  assert.equal(durationInMinutes('2.5', ''), null);
  assert.equal(durationInMinutes(-1, 10), null);
});

test('recorded minutes split cleanly for the hour and minute inputs', () => {
  assert.deepEqual(splitDuration(180), { hours: 3, minutes: 0 });
  assert.deepEqual(splitDuration(175.25), { hours: 2, minutes: 55.25 });
  assert.deepEqual(splitDuration(119.99999), { hours: 2, minutes: 0 });
});

test('suggested rates use the duration and chosen conditions', () => {
  assert.deepEqual(suggestedRates(45, 'easy', 'cool'), { carbs: 0, fluid: 400, sodium: 0 });
  assert.deepEqual(suggestedRates(60, 'easy', 'cool'), { carbs: 30, fluid: 400, sodium: 600 });
  assert.deepEqual(suggestedRates(150, 'steady', 'warm'), { carbs: 45, fluid: 650, sodium: 600 });
  assert.deepEqual(suggestedRates(151, 'hard', 'warm'), { carbs: 75, fluid: 650, sodium: 600 });
  assert.deepEqual(suggestedRates(180), { carbs: 60, fluid: 500, sodium: 600 });
  assert.equal(suggestedRates(0), null);
});

test('the recommended quantities convert to both hourly sodium and the total', () => {
  const time = durationInMinutes(1, 30);
  const hourly = suggestedRates(time, 'steady', 'warm');
  assert.deepEqual(targets(time, hourly.carbs, hourly.fluid, hourly.sodium), {
    carbs: 67.5,
    fluid: 975,
    sodium: 585,
  });
  assert.equal(targets(60, hourly.carbs, hourly.fluid, hourly.sodium).sodium, 390);
});

test('legacy custom targets migrate and a saved manual template survives automatic mode', () => {
  assert.deepEqual(restoreQuickPlan({ minutes: 180, carbs: 60, fluid: 500, sodium: 600 }), {
    minutes: 180,
    effort: 'steady',
    conditions: 'mild',
    mode: 'auto',
    referenceSources: {},
    customRates: null,
  });
  const previous = restoreQuickPlan({ minutes: 135, carbs: 48, fluid: 620, sodium: 0 });
  assert.deepEqual(previous, {
    minutes: 135,
    effort: 'steady',
    conditions: 'mild',
    mode: 'custom',
    referenceSources: {},
    customRates: { carbs: 48, fluid: 620, sodium: 0 },
  });
  assert.deepEqual(restoreQuickPlan({ ...previous, mode: 'auto', conditions: 'cool' }), {
    ...previous,
    mode: 'auto',
    conditions: 'cool',
  });
});

test('reference provenance keeps supported nutrients and falls back for legacy saved plans', () => {
  const previous = restoreQuickPlan({
    mode: 'custom',
    referenceSources: {
      carbs: '山路长课',
      sodium: null,
      unrecognized: 'irrelevant',
    },
  });
  assert.deepEqual(previous.referenceSources, { carbs: '山路长课' });
});
