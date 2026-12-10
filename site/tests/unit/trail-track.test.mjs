import assert from 'node:assert/strict';
import test from 'node:test';
import { measureTrack, trackLeg } from '../../src/lib/trail-tools/track.mjs';

function point(lon, elevationM, minutes = null) {
  return { lat: 0, lon, elevationM, timeMs: minutes === null ? null : minutes * 60_000 };
}

test('measureTrack excludes gaps between segments and tracks recorded elapsed time', () => {
  const track = measureTrack([
    [point(0, 0, 0), point(0.01, 120, 20)],
    [point(0.1, 150, 40), point(0.11, 120, 60)],
  ]);
  assert.ok(Math.abs(track.distanceKm - 2.224) < 0.002);
  assert.equal(track.points[2].distanceKm, track.points[1].distanceKm);
  assert.equal(track.ascentM, 120);
  assert.equal(track.descentM, 30);
  assert.equal(track.elapsedMinutes, 60);
});

test('trackLeg splits cumulative climbing without counting changes between segments', () => {
  const track = measureTrack([
    [point(0, 0), point(0.01, 120)],
    [point(0.1, 150), point(0.11, 120)],
  ]);
  const leg = trackLeg(track, track.distanceKm / 4, track.distanceKm * 3 / 4);
  assert.ok(Math.abs(leg.distanceKm - 1.112) < 0.002);
  assert.ok(Math.abs(leg.ascentM - 60) < 0.01);
  assert.ok(Math.abs(leg.descentM - 15) < 0.01);
});

test('measureTrack keeps unknown elevation and ambiguous or distant waypoint matches visible', () => {
  const track = measureTrack(
    [[point(0, null), point(0.01, null), point(0, null)]],
    [
      { name: '折返点附近', lat: 0, lon: 0.003 },
      { name: '另一条路线', lat: 0.01, lon: 0.003 },
    ],
  );
  assert.equal(track.ascentM, null);
  assert.equal(track.descentM, null);
  assert.equal(trackLeg(track, 0, track.distanceKm).ascentM, null);
  assert.equal(track.elapsedMinutes, null);
  assert.equal(track.waypoints[0].ambiguous, true);
  assert.ok(Math.abs(track.waypoints[0].distanceKm - 0.334) < 0.002);
  assert.equal(track.waypoints[1].distanceKm, null);
});

test('missing or inverted start and finish timestamps never invent elapsed time', () => {
  const track = measureTrack([[point(0, 1, 5), point(0.01, 1, 1)]]);
  assert.equal(track.elapsedMinutes, null);
});

test('leg elevation is unavailable when even part of that leg lacks measurement', () => {
  const track = measureTrack([
    [point(0, 0), point(0.01, 100), point(0.02, null), point(0.03, 150)],
  ]);
  assert.equal(track.ascentM, null);
  assert.equal(trackLeg(track, 0, track.points[1].distanceKm).ascentM, 100);
  assert.equal(trackLeg(track, track.points[1].distanceKm, track.distanceKm).ascentM, null);
});
