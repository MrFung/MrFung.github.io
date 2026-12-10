import assert from 'node:assert/strict';
import test from 'node:test';
import {
  normalizeProfile,
  actualIntakeRates,
  ratesForPlan,
  bodyMassChange,
} from '../../src/lib/trail-tools/fueling/personal-fueling.mjs';

const trail = {
  kind: 'trail',
  distanceKm: 18,
  ascentM: 600,
  elapsedMinutes: 120,
  timerMinutes: 80,
  timeBasis: 'timer',
  intake: { carbsG: 100, fluidMl: 800, sodiumMg: 400 },
};
const comparable = { kind: 'trail', distanceKm: 18, ascentM: 630, similarEffort: true };

test('personal measurements are optional and retain only valid profile fields', () => {
  assert.deepEqual(normalizeProfile({ heightCm: '172', weightKg: '68.5', sex: 'male' }), {
    heightCm: 172,
    weightKg: 68.5,
    sex: 'male',
  });
  assert.deepEqual(normalizeProfile({ heightCm: '', weightKg: 0, sex: 'other' }), {
    heightCm: null,
    weightKg: null,
    sex: 'other',
  });
  assert.deepEqual(normalizeProfile(null), { heightCm: null, weightKg: null, sex: '' });
});

test('calculates actual intake on total elapsed time and retains sodium units', () => {
  assert.deepEqual(actualIntakeRates(trail), { carbs: 50, fluid: 400, sodiumHourly: 200, sodium: 500 });
  assert.deepEqual(actualIntakeRates({ ...trail, elapsedMinutes: null }), {
    carbs: null,
    fluid: null,
    sodiumHourly: null,
    sodium: 500,
  });
});

test('preserves a recorded zero, and never computes a concentration without actual fluid', () => {
  assert.deepEqual(actualIntakeRates({ ...trail, intake: { carbsG: 0, fluidMl: '', sodiumMg: 200 } }), {
    carbs: 0,
    fluid: null,
    sodiumHourly: 100,
    sodium: null,
  });
  assert.deepEqual(actualIntakeRates({ ...trail, intake: { fluidMl: 0, sodiumMg: 0 } }), {
    carbs: null,
    fluid: 0,
    sodiumHourly: 0,
    sodium: null,
  });
});

test('only references comparable activity and only includes hydration data in similar conditions', () => {
  assert.deepEqual(ratesForPlan(trail, comparable, false), { carbs: 50 });
  assert.deepEqual(ratesForPlan(trail, comparable, true), { carbs: 50, fluid: 400, sodium: 500 });
  assert.deepEqual(ratesForPlan(trail, { ...comparable, kind: 'road' }, true), {});
  assert.deepEqual(ratesForPlan(trail, { ...comparable, similarEffort: false }, true), {});
  assert.deepEqual(ratesForPlan({ ...trail, elapsedMinutes: null }, comparable, true), {});
});

test('mass change describes the measured session while usual body weight stays optional', () => {
  assert.ok(Math.abs(bodyMassChange(70, 69.3) - -1) < 1e-10);
  assert.equal(bodyMassChange(0, 69.3), null);
  assert.equal(bodyMassChange(70, ''), null);
});
