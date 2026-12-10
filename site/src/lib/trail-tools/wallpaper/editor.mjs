import { parseGpx, trackLeg } from '../track.mjs';
import { createRacePlan, parseStationTable, duration } from './plan.mjs';
import { drawWallpaper, sheetPages, hasProfile, drawProfilePreview } from './draw.mjs';

import { el, field, removeButton } from './fields.mjs';
import { bindImageInput } from './images.mjs';
import { renderLedger } from './ledger.mjs';
import { safeStations } from './route-stations.mjs';
import { demoXml, prefillDemo, removeDemoValues } from './demo.mjs';

export function initWallpaper(root) {
  const $ = (id) => root.querySelector('#tw-' + id),
    value = (id) => $(id).value.trim();
  let track = null,
    step = 0,
    sheet = null,
    page = 0,
    demo = false,
    frame = 0;
  let routeVersion = 0,
    routeBusy = false;
  let stationsEdited = false;
  let demoStationTable = false;
  let demoWaves = new Map();
  let automaticTitle = '';
  const profileInput = bindImageInput($('profile'), $('profile-status'), $('profile-clear'), refresh);
  const qrInput = bindImageInput($('qr'), $('qr-status'), $('qr-clear'), refresh);
  const authorQr = $('author-qr');
  authorQr.addEventListener('load', refresh);
  authorQr.addEventListener('error', refresh);
  const feedback = (message) => {
    $('feedback').textContent = message;
  };
  function addStation(station, finish = false) {
    const row = el('div');
    row.className = 'tw-row';
    row.append(
      field(finish ? '终点站名' : '中途站名', 'text', station.name, 'name'),
      field('累计公里', 'number', station.distanceKm, 'distanceKm'),
      field('停留（分）', 'number', station.stop ?? 0, 'stop'),
      field('首枪关门', 'datetime-local', station.cutoff, 'cutoff'),
    );
    if (finish) row.querySelector('[data-key=stop]').readOnly = true;
    else
      row.append(
        removeButton('移除中途站', () => {
          stationsEdited = true;
          row.remove();
          refresh();
        }),
      );
    const box = $('stations');
    box.insertBefore(row, finish ? null : box.lastElementChild);
    return row;
  }
  function setStations(stations) {
    $('stations').replaceChildren();
    // Add the terminal first so every subsequent intermediate row is inserted before it.
    addStation(stations.at(-1), true);
    stations.slice(0, -1).forEach((s) => addStation(s));
  }
  function addWave(date = '') {
    const row = el('div');
    row.className = 'tw-wave';
    row.append(
      field('后续枪次起跑', 'datetime-local', date, 'wave'),
      removeButton('移除此枪', () => {
        row.remove();
        refresh();
      }),
    );
    $('waves').append(row);
    return row;
  }
  function metrics() {
    const box = $('metrics');
    box.replaceChildren();
    box.hidden = !track;
    $('track-preview').hidden = !hasProfile(track);
    if (!track) return;
    if (hasProfile(track)) drawProfilePreview($('track-preview'), track, safeStations(track));
    const meters = (m) => (Number.isFinite(m) ? Math.round(m) + ' m' : '缺失');
    for (const [label, num] of [
      ['轨迹里程', track.distanceKm.toFixed(2) + ' km'],
      ['GPX 爬升', meters(track.ascentM)],
      ['GPX 下降', meters(track.descentM)],
    ]) {
      const pair = el('div');
      pair.append(el('dt', label), el('dd', num));
      box.append(pair);
    }
  }
  function loadRoute(next, label, isDemo) {
    const replacingDemo = demo && !isDemo;
    if (replacingDemo) {
      removeDemoValues($, demoWaves);
      if (demoStationTable) stationsEdited = false;
    }
    track = next;
    demo = isDemo;
    page = 0;
    const rows = safeStations(track);
    const hasManualStations = !isDemo && stationsEdited;
    const race = $('race');
    if (isDemo || !race.value || race.value === automaticTitle) {
      automaticTitle = isDemo ? '青岭越野赛 · 演示' : (track.name ?? '');
      race.value = automaticTitle;
    }

    if (isDemo) demoWaves = prefillDemo($, addWave, rows);

    if (!hasManualStations) {
      setStations(rows);
      stationsEdited = false;
      demoStationTable = isDemo;
    }

    $('use-candidates').hidden = !hasManualStations;
    metrics();
    const candidates = rows.length - 1;
    const skipped = track.waypoints.length - candidates;
    const notes = [
      label,
      hasManualStations
        ? '已保留手填站表。可选择用 GPX 候选站替换。'
        : '已填入 ' + candidates + ' 个候选中途站，请核对。',
    ];
    if (replacingDemo) notes.push('已清除未修改的演示用时和枪次。');
    if (skipped) notes.push('有 ' + skipped + ' 个端点、偏离或有歧义的标记未填入。');
    if (!hasProfile(track)) notes.push('轨迹缺少连续海拔，可补传赛事海拔图。');
    $('file-status').textContent = notes.join(' · ');
  }

  function readSheet() {
    if (routeBusy || profileInput.pending || qrInput.pending) throw new Error('文件读取中，请稍候。');
    const profile = profileInput.image;
    const qr = qrInput.image;
    const race = value('race');
    if (!race) throw new Error('请在「站点和目标」填写赛事名称。');
    if (!hasProfile(track) && !profile)
      throw new Error('请在「导入轨迹」上传带海拔的 GPX 或赛事海拔原图。');
    if (!authorQr.complete) throw new Error('正在读取小红书原码。');
    if (!authorQr.naturalWidth) throw new Error('小红书原码加载失败，请刷新页面。');
    const starts = [...$('waves').querySelectorAll('input')].map((input) => input.value);
    if (starts.length && !value('start')) throw new Error('多枪计划需先填写首枪日期和时间。');
    if (value('start')) starts.unshift(value('start'));
    const rows = Array.from($('stations').children, (row) => {
      const get = (key) => row.querySelector('[data-key=' + key + ']').value.trim();
      return {
        name: get('name'),
        distanceKm: get('distanceKm') === '' ? NaN : Number(get('distanceKm')),
        stop: get('stop') === '' ? NaN : Number(get('stop')),
        cutoff: get('cutoff'),
        ascentM: null,
        descentM: null,
      };
    });

    const finishDistance = rows.at(-1).distanceKm;
    const trackAligned =
      track && Math.abs(finishDistance - track.distanceKm) <= Math.min(0.1, track.distanceKm * 0.01);
    const profileStations = [];
    if (trackAligned) {
      const scale = track.distanceKm / finishDistance;
      let previousKm = 0;
      for (const row of rows) {
        const trackKm = row.distanceKm * scale;
        const { ascentM, descentM } = trackLeg(track, previousKm, trackKm);
        Object.assign(row, { ascentM, descentM });
        profileStations.push({ ...row, distanceKm: trackKm });
        previousKm = trackKm;
      }
    }

    const plan = createRacePlan({
      stations: rows,
      starts,
      target: Number(value('target')),
      zone: value('zone'),
    });
    return {
      race,
      plan,
      track,
      profile,
      authorQr,
      qr,
      profileStations,
      trackAligned,
      group: value('group'),
      location: value('location'),
      signature: value('signature'),
      color: value('color'),
    };
  }
  function refresh() {
    cancelAnimationFrame(frame);
    sheet = null;
    $('save').disabled = true;
    if (step !== 2) return;
    frame = requestAnimationFrame(() => {
      try {
        const data = readSheet(),
          pages = sheetPages(data.plan);
        page = Math.min(page, pages.length - 1);
        $('page').replaceChildren(
          ...pages.map(
            (p, i) =>
              new Option(
                i + 1 + ' / ' + pages.length + ' · ' + p.stations[0].name + ' 至 ' + p.stations.at(-1).name,
                i,
              ),
          ),
        );
        $('page').value = String(page);
        $('page-wrap').hidden = pages.length === 1;
        drawWallpaper($('canvas'), data, page);
        const p = data.plan;
        const notes = [];
        if (demo) notes.push('合成演示数据。');
        notes.push(
          '移动 ' + p.moveTotal + ' 分 + 停留 ' + p.stopTotal + ' 分 = ' + duration(p.target) + '。',
        );
        if (p.adjusted) notes.push('已重新分配分段用时，给中途关门留足 10 分钟，请核对各段速度。');
        if (data.track && !data.trackAligned) {
          notes.push(
            '站表 ' +
              p.stations.at(-1).distanceKm.toFixed(2) +
              ' km，GPX ' +
              data.track.distanceKm.toFixed(2) +
              ' km。按站表里程分配用时，海拔图保留 GPX 的原始距离。',
          );
        } else if (p.stations.some((station) => station.ascentM === null || station.descentM === null)) {
          notes.push('缺失的分段升降未计入权重。');
        }
        if (p.stations.at(-1).departureMargin === 0) notes.push('终点压关门，余量 0 分。');
        $('review').textContent = notes.join('');
        $('canvas').hidden = false;
        $('empty').hidden = true;
        $('save').disabled = false;
        sheet = data;
        $('save').textContent = pages.length > 1 ? '下载本页 PNG' : '下载 PNG';
        feedback('');
        renderLedger($('ledger'), p);
      } catch (error) {
        $('canvas').hidden = true;
        $('empty').hidden = false;
        $('empty').textContent = error.message;
        $('review').textContent = '请补齐资料后核对过站计划。';
        $('ledger').replaceChildren();
        $('page-wrap').hidden = true;
        feedback(error.message);
      }
    });
  }
  function go(next) {
    step = next;
    feedback('');
    root.querySelectorAll(':scope > section').forEach((panel, i) => (panel.hidden = i !== step));
    root.querySelectorAll('nav [data-step]').forEach((btn) => {
      if (Number(btn.dataset.step) === step) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    });
    const heading = $('panel-' + step).querySelector('h2');
    heading.tabIndex = -1;
    heading.focus();
    refresh();
  }
  root
    .querySelectorAll('[data-step]')
    .forEach((btn) => btn.addEventListener('click', () => go(Number(btn.dataset.step))));
  $('add-station').onclick = () => {
    stationsEdited = true;
    addStation({ name: '', stop: 0 }).querySelector('input').focus();
  };
  $('stations').addEventListener('input', () => {
    stationsEdited = true;
  });
  $('use-candidates').onclick = () => {
    if (!track) return;
    setStations(safeStations(track));
    stationsEdited = false;
    demoStationTable = demo;
    $('use-candidates').hidden = true;
    $('file-status').textContent = '已替换为 GPX 候选站，请核对赛事站名和站点距离。';
  };
  $('add-wave').onclick = () => addWave().querySelector('input').focus();
  $('import').onclick = () => {
    try {
      setStations(parseStationTable(value('paste')));
      stationsEdited = true;
      demoStationTable = false;
      $('use-candidates').hidden = !track;
      feedback('已替换站表，请核对终点与累计公里。');
      refresh();
    } catch (error) {
      feedback(error.message);
    }
  };
  $('demo').onclick = () => {
    routeVersion++;
    routeBusy = false;
    $('gpx').value = '';
    try {
      loadRoute(parseGpx(demoXml()), '合成演示 GPX', true);
      feedback('');
    } catch (error) {
      feedback(error.message);
    }
  };
  $('gpx').onchange = async () => {
    const version = ++routeVersion,
      file = $('gpx').files[0];
    routeBusy = Boolean(file);
    refresh();
    feedback('');
    if (!file) {
      $('file-status').textContent = track ? '仍使用此前载入的轨迹。' : '尚未载入轨迹';
      return;
    }
    $('file-status').textContent = '正在读取 ' + file.name;
    try {
      if (file.size > 30 * 1024 * 1024) throw new Error('请选择 30 MB 以内的 GPX。');
      const source = await file.text();
      if (version !== routeVersion) return;
      loadRoute(parseGpx(source), file.name, false);
    } catch (error) {
      if (version === routeVersion) {
        $('gpx').value = '';
        $('file-status').textContent =
          'GPX 导入失败：' + error.message + (track ? ' 目前仍使用此前载入的轨迹。' : '');
      }
    } finally {
      if (version === routeVersion) {
        routeBusy = false;
        refresh();
      }
    }
  };
  function palette() {
    root
      .querySelectorAll('[data-color]')
      .forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.color === value('color'))));
  }
  root.querySelectorAll('[data-color]').forEach(
    (btn) =>
      (btn.onclick = () => {
        $('color').value = btn.dataset.color;
        palette();
        refresh();
      }),
  );
  root.addEventListener('input', (e) => {
    if (e.target.id === 'tw-color') palette();
    if (e.target.id !== 'tw-page') refresh();
  });
  $('page').onchange = () => {
    page = Number(value('page'));
    refresh();
  };
  $('save').onclick = () => {
    if (!sheet) return;
    const filename =
      sheet.race + '-' + duration(sheet.plan.target).replace(':', 'h') + '-' + (page + 1) + '.png';
    $('canvas').toBlob((blob) => {
      if (!blob) {
        feedback('PNG 生成失败，请重试。');
        return;
      }
      const a = el('a'),
        url = URL.createObjectURL(blob);
      a.href = url;
      a.download = filename.replace(/[\\/:*?"<>|]/g, '-');
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }, 'image/png');
  };
  setStations([{ name: '终点', stop: 0 }]);
}
