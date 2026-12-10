const sampleFields = {
  location: '虚构赛区',
  group: '体验组',
  target: '180',
  start: '2026-12-12T23:00',
};

export function prefillDemo(get, addWave, stations) {
  for (const [id, value] of Object.entries(sampleFields)) get(id).value = value;
  get('zone').value = '+08:00';
  get('waves').replaceChildren();
  const starts = ['2026-12-12T23:30', '2026-12-13T00:20'];
  stations.forEach((station, index) => {
    station.stop = index === stations.length - 1 ? 0 : 5;
    station.cutoff = ['2026-12-13T00:25', '2026-12-13T01:25', '2026-12-13T02:00'][index];
  });
  return new Map(starts.map((value) => [addWave(value), value]));
}

export function removeDemoValues(get, waves) {
  for (const [id, sample] of Object.entries(sampleFields)) {
    if (get(id).value === sample) get(id).value = '';
  }
  for (const [row, sample] of waves) {
    if (row.isConnected && row.querySelector('input').value === sample) row.remove();
  }
  waves.clear();
}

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
