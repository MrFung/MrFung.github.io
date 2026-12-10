export function numeric(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  if (String(value).trim() === '') return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

export function targets(minutes, carbsRate, fluidRate, concentration) {
  const values = [minutes, carbsRate, fluidRate, concentration].map(numeric);
  if (values.includes(null) || !values[0]) return null;
  const hours = values[0] / 60;
  const fluid = hours * values[2];
  const result = { carbs: hours * values[1], fluid, sodium: (fluid / 1000) * values[3] };
  return Object.values(result).every(Number.isFinite) ? result : null;
}

export function stationOrderIsValid(minutes, stations, courseDistance) {
  const measured = stations
    .map(({ distanceKm, minute }) => ({ km: numeric(distanceKm), minute: numeric(minute) }))
    .filter(({ km, minute }) => km !== null && minute > 0 && minute < minutes)
    .sort((first, second) => first.km - second.km);

  return measured.every(({ km, minute }, index) => {
    if (km <= 0 || (courseDistance > 0 && km >= courseDistance)) return false;
    const previous = measured[index - 1];
    if (!previous) return true;
    return km === previous.km ? minute === previous.minute : minute >= previous.minute;
  });
}

export function segments(minutes, stations) {
  const timedStops = stations
    .map((station) => ({ name: station.name, minute: numeric(station.minute) }))
    .filter((station) => station.minute > 0 && station.minute < minutes)
    .sort((first, second) => first.minute - second.minute);

  const stops = [{ name: '起跑', minute: 0 }, ...timedStops, { name: '终点', minute: minutes }];
  return stops.slice(1).flatMap((end, index) => {
    const start = stops[index];
    if (start.minute === end.minute) return [];
    return [{ from: start.name, to: end.name, minutes: end.minute - start.minute }];
  });
}

export function carrying(minutes, fluidRate, stations) {
  const legs = segments(
    minutes,
    stations.filter((station) => station.status === 'open'),
  );
  const longest = legs.reduce((first, second) => (first.minutes >= second.minutes ? first : second));
  return { legs, longest, need: (longest.minutes / 60) * fluidRate };
}

function closeEnough(recorded, planned, floor) {
  const past = numeric(recorded);
  const current = numeric(planned);
  return past !== null && current !== null && Math.abs(past - current) <= Math.max(floor, current * 0.2);
}

export function isComparableActivity(record, current) {
  if (!current.kind || record.kind !== current.kind || !current.similarEffort) return false;
  if (current.sameCourse) return true;
  if (!numeric(record.distanceKm) || !numeric(current.distanceKm)) return false;
  if (!closeEnough(record.distanceKm, current.distanceKm, 0)) return false;
  return current.kind !== 'trail' || closeEnough(record.ascentM, current.ascentM, 50);
}

export function estimateEnergy(record, current, minutes) {
  const basis = record.timeBasis ?? 'elapsed';
  const duration = basis === 'timer' ? record.timerMinutes : record.elapsedMinutes;
  if (basis !== (current.timeBasis ?? 'elapsed')) return null;
  if (
    basis === 'timer' &&
    ((record.elapsedMinutes > 0 && duration > record.elapsedMinutes) ||
      (current.elapsedMinutes > 0 && minutes > current.elapsedMinutes))
  )
    return null;
  if (
    !isComparableActivity(record, current) ||
    !numeric(duration) ||
    !numeric(minutes) ||
    numeric(record.caloriesKcal) === null
  )
    return null;
  const estimate = (record.caloriesKcal / duration) * minutes;
  return Number.isFinite(estimate) ? estimate : null;
}

export function measuredSweatRate(beforeKg, afterKg, drinksMl, urineMl, minutes) {
  const values = [beforeKg, afterKg, drinksMl, urineMl, minutes].map(numeric);
  if (values.includes(null)) return null;
  const [before, after, drinks, urine, duration] = values;
  if (!before || !after || !duration) return null;
  const lossMl = (before - after) * 1000 + drinks - urine;
  const rate = lossMl / (duration / 60);
  return Number.isFinite(rate) && rate >= 0 ? rate : null;
}
