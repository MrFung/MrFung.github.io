export function safeStations(track) {
  const stations = track.waypoints
    .filter(
      (w) =>
        !w.ambiguous &&
        Number.isFinite(w.offsetMeters) &&
        w.offsetMeters <= 100 &&
        Number.isFinite(w.distanceKm) &&
        w.distanceKm > 0.02 &&
        w.distanceKm < track.distanceKm - 0.02,
    )
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .filter((s, i, a) => !i || s.distanceKm - a[i - 1].distanceKm > 0.02)
    .map((w) => ({
      name: w.name || '待核对站点',
      distanceKm: Number(w.distanceKm.toFixed(3)),
      stop: 0,
      cutoff: '',
    }));
  stations.push({ name: '终点', distanceKm: track.distanceKm, stop: 0, cutoff: '' });
  return stations;
}
