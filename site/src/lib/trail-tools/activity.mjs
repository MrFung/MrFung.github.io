import { parseGpx } from './track.mjs';
import { child, children, finiteNumber, readXml, recordedTime, value } from './xml.mjs';

const maxFileSize = 30 * 1024 * 1024;

function nonNegative(input) {
  const number = finiteNumber(input);
  return number !== null && number >= 0 ? number : null;
}

function positive(input) {
  const number = nonNegative(input);
  return number > 0 ? number : null;
}

function minutes(seconds) {
  const measured = positive(seconds);
  return measured === null ? null : measured / 60;
}

function kilometers(meters) {
  const measured = positive(meters);
  return measured === null ? null : measured / 1000;
}

function lapTotal(laps, name) {
  const values = laps.map((lap) => nonNegative(value(lap, name)));
  return values.every((amount) => amount !== null)
    ? values.reduce((total, amount) => total + amount, 0)
    : null;
}

function lapHeartRate(laps) {
  let weightedHeartRate = 0;
  let seconds = 0;
  for (const lap of laps) {
    const heartRate = positive(value(child(lap, 'AverageHeartRateBpm'), 'Value'));
    const duration = positive(value(lap, 'TotalTimeSeconds'));
    if (heartRate === null || duration === null) return null;
    weightedHeartRate += heartRate * duration;
    seconds += duration;
  }
  return seconds > 0 ? Math.round(weightedHeartRate / seconds) : null;
}

function tcxElevation(tracks) {
  let ascent = 0;
  let hasMeasuredPair = false;
  for (const track of tracks) {
    const points = children(track, 'Trackpoint');
    for (let index = 1; index < points.length; index += 1) {
      const before = finiteNumber(value(points[index - 1], 'AltitudeMeters'));
      const after = finiteNumber(value(points[index], 'AltitudeMeters'));
      if (before === null || after === null) return null;
      ascent += Math.max(0, after - before);
      hasMeasuredPair = true;
    }
  }
  return hasMeasuredPair ? Math.round(ascent) : null;
}

function parseTcx(text) {
  const root = readXml(text, 'TrainingCenterDatabase');
  const activities = children(child(root, 'Activities'), 'Activity');
  if (activities.length !== 1) throw new Error('请导入只包含一次活动记录的 TCX 文件。');
  const activity = activities[0];
  const laps = children(activity, 'Lap');
  if (!laps.length) throw new Error('TCX 中没有活动分圈数据。');

  const tracks = laps.flatMap((lap) => children(lap, 'Track'));
  const lastTrack = children(laps.at(-1), 'Track').at(-1);
  const lastPoint = children(lastTrack, 'Trackpoint').at(-1);
  const firstTime = recordedTime(laps[0].getAttribute('StartTime') ?? '') ??
    recordedTime(value(activity, 'Id'));
  const endTime = recordedTime(value(lastPoint, 'Time'));
  const timerMinutes = minutes(lapTotal(laps, 'TotalTimeSeconds'));
  const trackedElapsed = firstTime !== null && endTime !== null ? (endTime - firstTime) / 60_000 : null;
  const elapsedMinutes = trackedElapsed > 0 && (timerMinutes === null || trackedElapsed >= timerMinutes)
    ? trackedElapsed : null;
  return {
    distanceKm: kilometers(lapTotal(laps, 'DistanceMeters')),
    ascentM: tcxElevation(tracks),
    elapsedMinutes,
    timerMinutes,
    caloriesKcal: lapTotal(laps, 'Calories'),
    heartRateBpm: lapHeartRate(laps),
  };
}

async function parseFit(bytes) {
  const { default: FitParser } = await import('fit-file-parser');
  let data;
  try {
    data = await new FitParser({ force: false, strict: true }).parseAsync(bytes);
  } catch {
    throw new Error('无法读取 FIT，请使用设备或运动应用导出的原始文件。');
  }

  const sessions = data.sessions ?? [];
  if (sessions.length !== 1) throw new Error('请导入只包含一次活动记录的 FIT 文件。');
  const session = sessions[0];
  let kind = null;
  if (session.sport === 'running') {
    if (session.sub_sport === 'trail') kind = 'trail';
    if (['street', 'track'].includes(session.sub_sport)) kind = 'road';
  }
  return {
    kind,
    distanceKm: kilometers(session.total_distance),
    ascentM: nonNegative(session.total_ascent),
    elapsedMinutes: minutes(session.total_elapsed_time),
    timerMinutes: minutes(session.total_timer_time),
    caloriesKcal: nonNegative(session.total_calories),
    heartRateBpm: positive(session.avg_heart_rate),
  };
}

export async function parseActivityFile(file) {
  const match = /^(.*)\.(fit|tcx|gpx)$/i.exec(file.name);
  if (!match) throw new Error('请选择 FIT、TCX 或 GPX 运动文件。');
  if (file.size > maxFileSize) throw new Error('请选择 30 MB 以内的单次活动文件。');
  const [, title, extension] = match;
  const format = extension.toUpperCase();
  let summary;
  if (format === 'FIT') {
    summary = await parseFit(await file.arrayBuffer());
  } else if (format === 'TCX') {
    summary = parseTcx(await file.text());
  } else {
    const track = parseGpx(await file.text());
    summary = {
      title: track.name || title,
      distanceKm: track.distanceKm,
      ascentM: track.ascentM,
      elapsedMinutes: track.elapsedMinutes,
      heartRateBpm: track.heartRateBpm,
    };
  }
  return {
    format,
    title,
    kind: null,
    distanceKm: null,
    ascentM: null,
    elapsedMinutes: null,
    timerMinutes: null,
    caloriesKcal: null,
    heartRateBpm: null,
    ...summary,
    timeBasis: summary.elapsedMinutes != null ? 'elapsed' : summary.timerMinutes != null ? 'timer' : null,
    caloriesBasis: summary.caloriesKcal != null ? 'device' : null,
  };
}
