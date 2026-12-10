import test from 'node:test';
import assert from 'node:assert/strict';
import {
  measuredSweatRate,
  stationOrderIsValid,
  targets,
  segments,
  carrying,
  estimateEnergy,
} from '../../src/lib/trail-tools/fueling/plan.mjs';
import { catalog, tally, combine } from '../../src/lib/trail-tools/fueling/foods.mjs';

const goals = { carbs: 180, fluid: 1500, sodium: 900 };
test('course targets use hours and litres; blanks stay unknown', () => {
  assert.deepEqual(targets(180, 60, 500, 600), goals);
  assert.equal(targets('', 60, 500, 600), null);
});
test('only confirmed open interior stations with a known arrival split carrying', () => {
  const station = (minute, status) => ({ minute, status });
  const stations = [
    station('', 'open'),
    station(30, 'candidate'),
    station(60, 'closed'),
    station(90, 'open'),
  ];
  assert.equal(carrying(180, 500, stations).need, 750);
  stations.pop();
  assert.equal(carrying(180, 500, stations).need, 1500);
});
const run = { kind: 'trail', distanceKm: 18, ascentM: 600, caloriesKcal: 1350, elapsedMinutes: 175 };
const course = { kind: 'trail', distanceKm: 18, ascentM: 600, similarEffort: true };
test('energy comparison requires terrain, course and effort data and calories', () => {
  assert.equal(estimateEnergy(run, course, 180), (1350 * 180) / 175);
  for (const change of [{ kind: 'road' }, { caloriesKcal: null }, { distanceKm: 40 }, { ascentM: null }]) {
    assert.equal(estimateEnergy({ ...run, ...change }, course, 180), null);
  }
  assert.equal(estimateEnergy(run, { ...course, similarEffort: false }, 180), null);
});
test('example portions tally, partial labels propagate only for used items', () => {
  const foods = catalog();
  assert.deepEqual(tally(foods).amount, goals);
  const banana = foods.find((food) => food.id === 'banana');
  assert.equal(tally(foods).packing.find((row) => row.id === 'banana').carry, 2);
  banana.sodium = null;
  assert.ok(tally(foods).partial.includes('sodium'));
  banana.quantity = 0;
  assert.deepEqual(tally(foods).partial, []);
});
test('auto combination respects inclusion and indivisible portions with different targets', () => {
  const foods = catalog().map((food) => ({ ...food, selected: food.id === 'gel' }));
  const result = combine(foods, { carbs: 50, fluid: 0, sodium: 200 });
  assert.deepEqual(tally(result).amount, { carbs: 50, fluid: 0, sodium: 200 });
  assert.equal(result.find((food) => food.id === 'gel').quantity, 2);
});

test('clock basis cannot compare historical timer-only calories against a planned total duration', () => {
  const timedRun = { ...run, timeBasis: 'timer', timerMinutes: 165 };
  assert.equal(estimateEnergy(timedRun, course, 180), null);
  assert.equal(estimateEnergy(timedRun, { ...course, timeBasis: 'timer' }, 170), (1350 * 170) / 165);
});

test('routing keeps a closed checkpoint on the fuel schedule while the carry leg spans it', () => {
  const stations = [
    { name: '检查站', status: 'closed', minute: 30 },
    { name: '补水站', status: 'open', minute: 90 },
  ];
  assert.deepEqual(
    segments(180, stations).map((leg) => leg.minutes),
    [30, 60, 90],
  );
  assert.deepEqual(
    carrying(180, 500, stations).legs.map((leg) => leg.minutes),
    [90, 90],
  );
});

test('known checkpoint positions and times cannot describe an impossible sequence', () => {
  const early = { distanceKm: 5, minute: 30 };
  const late = { distanceKm: 15, minute: 150 };
  assert.equal(stationOrderIsValid(180, [late, early], 20), true);
  assert.equal(stationOrderIsValid(180, [{ ...early, minute: 160 }, late], 20), false);
  assert.equal(stationOrderIsValid(180, [early, { ...late, distanceKm: 5 }], 20), false);
  assert.equal(stationOrderIsValid(180, [early, { ...late, distanceKm: 21 }], 20), false);
  assert.equal(stationOrderIsValid(180, [early, { ...late, distanceKm: null }], 20), true);
});

test('road records can compare without ascent; impossible timer durations stay unavailable', () => {
  const road = { ...run, kind: 'road', ascentM: null };
  const roadCourse = { ...course, kind: 'road', ascentM: null };
  assert.equal(estimateEnergy(road, roadCourse, 180), (1350 * 180) / 175);
  const timer = { ...road, timerMinutes: 170, timeBasis: 'timer' };
  const timerCourse = { ...roadCourse, elapsedMinutes: 180, timeBasis: 'timer' };
  assert.equal(estimateEnergy(timer, timerCourse, 190), null);
  assert.equal(estimateEnergy({ ...timer, timerMinutes: 180 }, timerCourse, 170), null);
});

test('measured sweat rate uses body mass, fluids and measurement duration', () => {
  assert.equal(measuredSweatRate(70, 69.5, 750, 250, 120), 500);
  assert.equal(measuredSweatRate(70, 69.5, 750, '', 120), null);
  assert.equal(measuredSweatRate(70, 72, 500, 0, 120), null);
});
