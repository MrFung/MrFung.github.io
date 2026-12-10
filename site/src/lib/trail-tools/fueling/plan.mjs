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
  const result = { carbs: hours * values[1], fluid, sodium: fluid / 1000 * values[3] };
  return Object.values(result).every(Number.isFinite) ? result : null;
}

export function carrying(minutes, fluidRate, stations) {
  const confirmed = stations.filter(station => station.status === 'open' &&
    numeric(station.minute) > 0 && numeric(station.minute) < minutes)
    .sort((a, b) => a.minute - b.minute);
  const stops = [{name:'起跑', minute:0}, ...confirmed, {name:'终点', minute:minutes}];
  const legs = stops.slice(1).map((end, index) => ({
    from: stops[index].name, to: end.name, minutes: end.minute - stops[index].minute,
  }));
  const longest = legs.reduce((a, b) => a.minutes >= b.minutes ? a : b);
  return { legs, longest, need: longest.minutes / 60 * fluidRate };
}

export function estimateEnergy(record, current, minutes) {
  const duration = record.timeBasis === 'timer' ? record.timerMinutes : record.elapsedMinutes;
  if (!current.kind || record.kind !== current.kind || !current.similarEffort ||
    !numeric(duration) || !numeric(minutes) || numeric(record.caloriesKcal) === null) return null;
  if (!current.sameCourse) {
    const comparable = (key, floor) => {
      const past = numeric(record[key]);
      const planned = numeric(current[key]);
      return past !== null && planned !== null && Math.abs(past - planned) <= Math.max(floor, planned * 0.2);
    };
    if (!numeric(current.distanceKm) || !numeric(record.distanceKm) ||
      !comparable('distanceKm', 0) || !comparable('ascentM', 50)) return null;
  }
  return record.caloriesKcal * minutes / duration;
}
