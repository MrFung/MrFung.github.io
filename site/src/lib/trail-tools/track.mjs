import { child, children, finiteNumber, readXml, recordedTime, value } from './xml.mjs';

const earthRadiusKm = 6371.0088;
const radians = Math.PI / 180;
const stationRadiusKm = 0.25;

function longitudeDelta(from, to) {
  return ((to - from + 540) % 360) - 180;
}

function distanceBetween(from, to) {
  const latitudeDelta = (to.lat - from.lat) * radians;
  const longitude = longitudeDelta(from.lon, to.lon) * radians;
  const haversine = Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(from.lat * radians) * Math.cos(to.lat * radians) * Math.sin(longitude / 2) ** 2;
  return 2 * earthRadiusKm * Math.asin(Math.sqrt(Math.min(1, haversine)));
}

function project(waypoint, start, end) {
  const scaleX = earthRadiusKm * radians * Math.cos(waypoint.lat * radians);
  const scaleY = earthRadiusKm * radians;
  const x = longitudeDelta(start.lon, waypoint.lon) * scaleX;
  const y = (waypoint.lat - start.lat) * scaleY;
  const dx = longitudeDelta(start.lon, end.lon) * scaleX;
  const dy = (end.lat - start.lat) * scaleY;
  const lengthSquared = dx * dx + dy * dy;
  const fraction = lengthSquared > 0 ? Math.max(0, Math.min(1, (x * dx + y * dy) / lengthSquared)) : 0;
  return {
    distanceKm: start.distanceKm + fraction * (end.distanceKm - start.distanceKm),
    offsetKm: Math.hypot(x - fraction * dx, y - fraction * dy),
  };
}

function matchWaypoint(waypoint, points) {
  let closest = null;
  const candidates = [];
  for (let index = 1; index < points.length; index += 1) {
    const start = points[index - 1];
    const end = points[index];
    if (start.segment !== end.segment || start.distanceKm === end.distanceKm) continue;
    const candidate = project(waypoint, start, end);
    if (!closest || candidate.offsetKm < closest.offsetKm) closest = candidate;
    if (candidate.offsetKm <= stationRadiusKm) candidates.push(candidate);
  }

  const distanceKm = closest && closest.offsetKm <= stationRadiusKm ? closest.distanceKm : null;
  return {
    name: waypoint.name,
    distanceKm,
    offsetMeters: closest ? Math.round(closest.offsetKm * 1000) : null,
    ambiguous: distanceKm !== null && candidates.some((candidate) =>
      candidate.offsetKm <= closest.offsetKm + 0.03 &&
      Math.abs(candidate.distanceKm - distanceKm) >= 0.3),
  };
}

function elapsedMinutes(points) {
  const firstTime = points[0].timeMs;
  const lastTime = points.at(-1).timeMs;
  if (!Number.isFinite(firstTime) || !Number.isFinite(lastTime) || lastTime <= firstTime) return null;

  let previousTime = firstTime;
  for (const point of points) {
    if (!Number.isFinite(point.timeMs)) continue;
    if (point.timeMs < previousTime) return null;
    previousTime = point.timeMs;
  }
  return (lastTime - firstTime) / 60_000;
}

export function measureTrack(segments, waypoints = [], name = '') {
  const points = [];
  let distanceKm = 0;
  let ascentM = 0;
  let descentM = 0;
  let unknownElevationKm = 0;
  let heartRateTotal = 0;
  let heartRateSamples = 0;

  segments.forEach((segment, number) => {
    let previous = null;
    for (const point of segment) {
      if (previous) {
        const length = distanceBetween(previous, point);
        distanceKm += length;
        if (length > 0 && Number.isFinite(previous.elevationM) && Number.isFinite(point.elevationM)) {
          const difference = point.elevationM - previous.elevationM;
          ascentM += Math.max(0, difference);
          descentM += Math.max(0, -difference);
        } else {
          unknownElevationKm += length;
        }
      }
      if (Number.isFinite(point.heartRateBpm) && point.heartRateBpm > 0) {
        heartRateTotal += point.heartRateBpm;
        heartRateSamples += 1;
      }
      const { lat, lon, elevationM, timeMs } = point;
      points.push({ lat, lon, elevationM, timeMs, segment: number, distanceKm, ascentM, descentM, unknownElevationKm });
      previous = point;
    }
  });

  if (!(distanceKm > 0)) throw new Error('轨迹需要至少两个不同位置的连续轨迹点。');
  return {
    name,
    points,
    waypoints: waypoints.map((waypoint) => matchWaypoint(waypoint, points)),
    distanceKm,
    ascentM: unknownElevationKm > 0 ? null : ascentM,
    descentM: unknownElevationKm > 0 ? null : descentM,
    elapsedMinutes: elapsedMinutes(points),
    heartRateBpm: heartRateSamples ? Math.round(heartRateTotal / heartRateSamples) : null,
  };
}

function parseCoordinates(element) {
  const lat = finiteNumber(element.getAttribute('lat'));
  const lon = finiteNumber(element.getAttribute('lon'));
  if (lat === null || lon === null || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    throw new Error('GPX 有无法读取的经纬度，请检查导出的轨迹。');
  }
  return { lat, lon };
}

function parseTrackPoint(element) {
  const coordinate = parseCoordinates(element);
  const extension = child(element, 'extensions');
  const heartRate = extension?.getElementsByTagNameNS('*', 'hr')[0]?.textContent;
  return {
    ...coordinate,
    elevationM: finiteNumber(value(element, 'ele')),
    timeMs: recordedTime(value(element, 'time')),
    heartRateBpm: finiteNumber(heartRate),
  };
}

export function parseGpx(text) {
  const root = readXml(text, 'gpx');
  const tracks = children(root, 'trk').filter((track) => children(track, 'trkseg').length);
  const routes = children(root, 'rte').filter((route) => children(route, 'rtept').length);
  if (tracks.length > 1 || (!tracks.length && routes.length > 1)) {
    throw new Error('此 GPX 包含多条轨迹，请单独导出要使用的一条。');
  }

  const source = tracks[0] ?? routes[0];
  const segments = tracks.length
    ? children(source, 'trkseg').map((segment) => children(segment, 'trkpt'))
    : [children(source, 'rtept')];
  const waypoints = children(root, 'wpt').map((element) => ({
    ...parseCoordinates(element),
    name: value(element, 'name') || '未命名航点',
  }));
  return measureTrack(
    segments.map((segment) => segment.map(parseTrackPoint)),
    waypoints,
    value(source, 'name') || value(child(root, 'metadata'), 'name'),
  );
}

function cumulativeAt(track, distanceKm, key) {
  const points = track.points;
  if (distanceKm <= 0) return 0;
  if (distanceKm >= track.distanceKm) return points.at(-1)[key];
  let left = 0;
  let right = points.length - 1;
  while (right - left > 1) {
    const middle = Math.floor((left + right) / 2);
    if (points[middle].distanceKm <= distanceKm) left = middle;
    else right = middle;
  }

  const start = points[left];
  const end = points[right];
  const fraction = (distanceKm - start.distanceKm) / (end.distanceKm - start.distanceKm);
  return start[key] + fraction * (end[key] - start[key]);
}

export function trackLeg(track, startKm, endKm) {
  const start = Math.max(0, Math.min(startKm, track.distanceKm));
  const end = Math.max(start, Math.min(endKm, track.distanceKm));
  const difference = (key) => cumulativeAt(track, end, key) - cumulativeAt(track, start, key);
  const knownElevation = difference('unknownElevationKm') < 1e-8;
  return {
    distanceKm: end - start,
    ascentM: knownElevation ? difference('ascentM') : null,
    descentM: knownElevation ? difference('descentM') : null,
  };
}
