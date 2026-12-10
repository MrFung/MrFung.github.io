import { el } from './fields.mjs';
import { duration, formatTime, formatOffset } from './plan.mjs';

export function renderLedger(box, plan) {
  box.replaceChildren();
  for (const [i, wave] of (plan.waves.length ? plan.waves : [null]).entries()) {
    const clock = (n) => (wave ? formatTime(wave.start + n, plan.zone) : duration(n));
    box.append(
      el(
        'h3',
        wave
          ? '第' +
              (i + 1) +
              '枪 · ' +
              wave.value.replace('T', ' ') +
              ' UTC' +
              plan.zone +
              (i ? '（' + formatOffset(wave.offset) + '）' : '（首枪基准）')
          : '累计用时',
      ),
    );
    for (const s of plan.stations) {
      const cutoff =
        s.cutoffMinute === null
          ? '关门未填'
          : (i ? '推算关门 ' : '录入关门 ') +
            clock(s.cutoffMinute) +
            ' · 到站余 ' +
            s.arrivalMargin +
            ' 分' +
            (s.departMinute === null ? '' : ' · 离站余 ' + s.departureMargin + ' 分');
      box.append(
        el(
          'p',
          s.name +
            ' · 到 ' +
            clock(s.arriveMinute) +
            (s.departMinute === null ? '' : ' / 离 ' + clock(s.departMinute)) +
            ' · ' +
            cutoff,
        ),
      );
    }
  }
}
