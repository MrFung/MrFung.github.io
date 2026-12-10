import { parseGpx, trackLeg } from '../track.mjs';
import { numeric, segments, carrying, targets, stationOrderIsValid } from './plan.mjs';
import { element, field, selectField, format } from './ui.mjs';

export function routePanel({ $, state, setTime }) {
  const stations = [];
  let track = null;
  let sequence = 0;
  const totalTime = () => state.rates.minutes;
  const readDistance = (station) => numeric(station.distanceKm);
  function roughMinute(station) {
    const km = readDistance(station);
    if (!track || !totalTime() || km === null || km > track.distanceKm || !track.distanceKm) return null;
    const leg = trackLeg(track, 0, km);
    const withGain = track.ascentM !== null;
    const distance = km + (withGain ? leg.ascentM / 100 : 0);
    return Math.round((totalTime() * distance) / (track.distanceKm + (withGain ? track.ascentM / 100 : 0)));
  }
  function renderRows() {
    const rows = $('#fuel-stations');
    rows.replaceChildren();
    stations.forEach((station, index) => {
      const row = element('div', '', 'fuel-item');
      const name = field('补水点名称', station.name, 'text');
      const km = field('距起点（km）', station.distanceKm);
      const status = selectField('供水状态', station.status, [
        ['candidate', '候选 · 待确认'],
        ['open', '已确认可补水'],
        ['closed', '关闭 / 无水'],
      ]);
      const minute = field('预计到达（分钟）', station.auto ? roughMinute(station) : station.minute);
      minute.input.dataset.arrival = String(index);
      const grid = element('div', '', 'fuel-fields');
      grid.append(name.label, km.label, status.label, minute.label);
      row.append(grid);
      if (station.note) row.append(element('p', station.note));
      name.input.oninput = () => {
        station.name = name.input.value;
        update();
      };
      km.input.oninput = () => {
        station.distanceKm = km.input.value;
        update();
      };
      minute.input.oninput = () => {
        station.auto = false;
        station.minute = minute.input.value;
        update();
      };
      status.input.onchange = () => {
        station.status = status.input.value;
        update();
      };
      const remove = element('button', '移除补水点');
      remove.onclick = () => {
        stations.splice(index, 1);
        renderRows();
        update();
      };
      row.append(remove);
      rows.append(row);
    });
  }
  function update() {
    const stops = stations.map((station, index) => {
      const minute = station.auto ? roughMinute(station) : numeric(station.minute);
      if (station.auto) $('[data-arrival="' + index + '"]').value = minute ?? '';
      return { ...station, minute };
    });
    const legs = $('#fuel-legs');
    legs.replaceChildren();
    $('#fuel-carry-legs').replaceChildren();
    const check = $('#fuel-water-check');
    if (!state.goals) {
      check.textContent = '请先补齐训练参数。';
      return;
    }
    const { minutes, carbs, fluid, sodium } = state.rates;
    const ordered = stationOrderIsValid(minutes, stops, track?.distanceKm);
    const timedStops = ordered ? stops : [];
    const result = carrying(minutes, fluid, timedStops);
    for (const leg of segments(minutes, timedStops)) {
      const line = element('div', '', 'fuel-leg');
      const amounts = targets(leg.minutes, carbs, fluid, sodium);
      line.append(
        element('strong', leg.from + ' → ' + leg.to),
        element(
          'p',
          format(leg.minutes) +
            ' 分钟 · 碳水 ' +
            format(amounts.carbs) +
            ' g · 液体 ' +
            format(amounts.fluid) +
            ' mL · 钠 ' +
            format(amounts.sodium) +
            ' mg',
        ),
      );
      legs.append(line);
    }
    const carryLegs = $('#fuel-carry-legs');
    carryLegs.replaceChildren(
      ...result.legs.map((leg) =>
        element('li', leg.from + ' → ' + leg.to + ' · ' + format((leg.minutes / 60) * fluid) + ' mL'),
      ),
    );
    const capacity = numeric($('#fuel-capacity').value);
    const difference =
      capacity === null
        ? '请填写容器容量'
        : capacity >= result.need
          ? '容量足够'
          : '还差 ' + format(result.need - capacity) + ' mL';
    const incomplete = timedStops.some((s) => s.status === 'open' && !(s.minute > 0 && s.minute < minutes));
    check.textContent =
      '最长无水段 ' +
      result.longest.from +
      ' → ' +
      result.longest.to +
      '，需携水 ' +
      format(result.need) +
      ' mL。' +
      difference +
      '。' +
      (incomplete ? '已确认站点中有到达时间缺失或超出全程的站点，已跳过。' : '') +
      (ordered ? '' : '站点里程与到达时间有冲突，暂按全程无补水计算。');
  }
  $('#fuel-add-station').onclick = () => {
    stations.push({
      name: '补水点 ' + (stations.length + 1),
      status: 'candidate',
      minute: null,
      distanceKm: null,
      auto: Boolean(track),
    });
    renderRows();
    update();
  };
  $('#fuel-capacity').oninput = update;
  $('#fuel-track-time').onclick = () => setTime(track?.elapsedMinutes);
  $('#fuel-track-file').onchange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const request = ++sequence;
    try {
      if (file.size > 30 * 1024 * 1024) throw Error('请选择 30 MB 以内的 GPX 文件。');
      const parsed = parseGpx(await file.text());
      if (request !== sequence) return;
      track = parsed;
      stations.length = 0;
      for (const point of track.waypoints) {
        stations.push({
          name: point.name,
          distanceKm: point.ambiguous ? null : point.distanceKm,
          minute: null,
          auto: true,
          status: 'candidate',
          note:
            point.ambiguous || point.distanceKm === null
              ? '航点位置待核对，请填写实际里程或到达时间。'
              : '',
        });
      }
      $('#fuel-track-info').textContent =
        (track.name || file.name) +
        ' · ' +
        format(track.distanceKm) +
        ' km · 累计爬升 ' +
        format(track.ascentM) +
        (track.ascentM === null ? '' : ' m');
      $('#fuel-track-time').hidden = !(track.elapsedMinutes > 0);
      $('#fuel-track-time').textContent = '采用记录用时（' + format(track.elapsedMinutes) + ' 分钟）';
      $('#fuel-current-distance').value = track.distanceKm.toFixed(2);
      $('#fuel-current-ascent').value = track.ascentM ?? '';
      $('#fuel-current-distance').dispatchEvent(new Event('input'));
      renderRows();
      update();
    } catch (error) {
      if (request === sequence) {
        $('#fuel-track-info').textContent = error.message + (track ? ' 当前仍使用上次路线。' : '');
      }
    } finally {
      if (request === sequence) event.target.value = '';
    }
  };
  return update;
}
