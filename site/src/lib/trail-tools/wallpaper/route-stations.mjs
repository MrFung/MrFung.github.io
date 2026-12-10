export function demoXml() {
  const path = Array.from({ length: 101 }, (_, i) => ({
    x: (29 + i * 0.001).toFixed(5),
    y: (118 + Math.sin(i / 12) * 0.006).toFixed(5),
    z: Math.round(500 + 120 * Math.sin(i / 16) + 70 * Math.sin(i / 7)),
  }));
  const stops = [
    ['松溪', 30],
    ['山口', 65],
  ]
    .map(
      ([name, i]) => '<wpt lat="' + path[i].x + '" lon="' + path[i].y + '"><name>' + name + '</name></wpt>',
    )
    .join('');
  return (
    '<gpx version="1.1" creator="demo" xmlns="http://www.topografix.com/GPX/1/1">' +
    stops +
    '<trk><name>青岭演示赛道</name><trkseg>' +
    path.map((p) => '<trkpt lat="' + p.x + '" lon="' + p.y + '"><ele>' + p.z + '</ele></trkpt>').join('') +
    '</trkseg></trk></gpx>'
  );
}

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
