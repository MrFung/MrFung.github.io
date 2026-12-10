import {parseGpx,trackLeg} from '../track.mjs';
import {createRacePlan,parseStationTable,duration,formatTime,formatOffset} from './plan.mjs';
import {drawWallpaper,sheetPages,hasProfile,drawProfilePreview} from './draw.mjs';

function el(tag,text) {
  const node=document.createElement(tag);
  if(text!==undefined) node.textContent=text;
  return node;
}

function field(title,type,value,key) {
  const label=el('label',title), input=el('input');
  input.type=type;input.value=value??'';input.dataset.key=key;
  if(type==='number') {input.min='0';input.step=key==='distanceKm'?'any':'1';}
  if(key==='name')input.maxLength=60;
  label.append(input);return label;
}

function removeButton(label,callback) {
  const button=el('button','移除');
  button.type='button';button.setAttribute('aria-label',label);
  button.addEventListener('click',callback);return button;
}

function demoXml() {
  const path=Array.from({length:101},(_,i)=>({
    x:(29+i*.001).toFixed(5),y:(118+Math.sin(i/12)*.006).toFixed(5),
    z:Math.round(500+120*Math.sin(i/16)+70*Math.sin(i/7))
  }));
  const stops=[['松溪',30],['山口',65]].map(([name,i])=>'<wpt lat="'+path[i].x+'" lon="'+path[i].y+'"><name>'+name+'</name></wpt>').join('');
  return '<gpx version="1.1" creator="demo" xmlns="http://www.topografix.com/GPX/1/1">'+stops+'<trk><name>青岭演示赛道</name><trkseg>'+path.map(p=>'<trkpt lat="'+p.x+'" lon="'+p.y+'"><ele>'+p.z+'</ele></trkpt>').join('')+'</trkseg></trk></gpx>';
}

function safeStations(track) {
  const stations=track.waypoints.filter(w=>!w.ambiguous && Number.isFinite(w.offsetMeters) && w.offsetMeters<=100 && Number.isFinite(w.distanceKm) && w.distanceKm>0.02 && w.distanceKm<track.distanceKm-.02)
    .sort((a,b)=>a.distanceKm-b.distanceKm).filter((s,i,a)=>!i || s.distanceKm-a[i-1].distanceKm>.02)
    .map(w=>({name:w.name||'待核对站点',distanceKm:Number(w.distanceKm.toFixed(3)),stop:0,cutoff:''}));
  stations.push({name:'终点',distanceKm:track.distanceKm,stop:0,cutoff:''});
  return stations;
}

export function initWallpaper(root) {
  const $=id=>root.querySelector('#tw-'+id), value=id=>$(id).value.trim();
  let track=null, profile=null, qr=null, step=0, sheet=null, page=0, demo=false, frame=0;
  let routeVersion=0, routeBusy=false;
  const imageVersion={qr:0,profile:0}, imageBusy=new Set();
  const feedback=message=>{$('feedback').textContent=message};
  function addStation(station,finish=false) {
    const row=el('div');row.className='tw-row';
    row.append(field(finish?'终点站名':'中途站名','text',station.name,'name'),
      field('累计公里','number',station.distanceKm,'distanceKm'),field('停留（分）','number',station.stop??0,'stop'),
      field('首枪关门','datetime-local',station.cutoff,'cutoff'));
    if(finish)row.querySelector('[data-key=stop]').readOnly=true;
    else row.append(removeButton('移除中途站',()=>{row.remove();refresh()}));
    const box=$('stations');
    box.insertBefore(row,finish?null:box.lastElementChild);
    return row;
  }
  function setStations(stations) {
    $('stations').replaceChildren();
    // Add the terminal first so every subsequent intermediate row is inserted before it.
    addStation(stations.at(-1),true);
    stations.slice(0,-1).forEach(s=>addStation(s));
  }
  function addWave(date='') {
    const row=el('div');row.className='tw-wave';
    row.append(field('后续枪次起跑','datetime-local',date,'wave'),removeButton('移除此枪',()=>{row.remove();refresh()}));
    $('waves').append(row);return row;
  }
  function metrics() {
    const box=$('metrics');box.replaceChildren();box.hidden=!track;
    $('track-preview').hidden=!hasProfile(track);
    if(!track)return;
    if(hasProfile(track))drawProfilePreview($('track-preview'),track,safeStations(track));
    const meters=m=>Number.isFinite(m)?Math.round(m)+' m':'缺失';
    for(const [label,num] of [['轨迹里程',track.distanceKm.toFixed(2)+' km'],['GPX 爬升',meters(track.ascentM)],['GPX 下降',meters(track.descentM)]]) {
      const pair=el('div');pair.append(el('dt',label),el('dd',num));box.append(pair);
    }
  }
  function resetRoute() {
    track=null;demo=false;
    for(const key of ['race','location','group','target','start','profile'])$(key).value='';
    imageVersion.profile++;imageBusy.delete('profile');profile=null;
    $('waves').replaceChildren();setStations([{name:'终点',stop:0}]);metrics();
  }
  function loadRoute(next,label,isDemo) {
    if(track || isDemo)resetRoute();
    track=next;demo=isDemo;
    const rows=safeStations(track);
    $('race').value=isDemo?'青岭越野赛 · 演示':(value('race')||track.name||'');
    if(isDemo) {
      $('location').value='虚构赛区';$('group').value='体验组';$('target').value='180';
      $('start').value='2026-12-12T23:00';$('zone').value='+08:00';addWave('2026-12-12T23:30');addWave('2026-12-13T00:20');
      rows.forEach((s,i)=>{s.stop=i===rows.length-1?0:5;s.cutoff=['2026-12-13T00:25','2026-12-13T01:25','2026-12-13T02:00'][i]});
    }
    setStations(rows);metrics();
    const skipped=track.waypoints.length-(rows.length-1);
    $('file-status').textContent=label+' · 已填入 '+(rows.length-1)+' 个候选中途站，请核对。'+(skipped?'另有 '+skipped+' 个端点、偏离或有歧义的标记未填入。':'')+(hasProfile(track)?'':' 轨迹缺少连续海拔，请上传赛事海拔图。');
  }
  function readSheet() {
    if(routeBusy||imageBusy.size)throw new Error('文件读取中，请稍候。');
    const race=value('race');
    if(!race)throw new Error('请在「站点和目标」填写赛事名称。');
    if(!hasProfile(track) && !profile)throw new Error('请在「导入轨迹」上传带海拔的 GPX 或赛事海拔原图。');
    const starts=[...$('waves').querySelectorAll('input')].map(input=>input.value);
    if(starts.length && !value('start'))throw new Error('多枪计划需先填写首枪日期和时间。');
    if(value('start'))starts.unshift(value('start'));
    let previous=0;
    const rows=[...$('stations').children].map((row,i,all)=>{
      const get=key=>row.querySelector('[data-key='+key+']').value.trim();
      let km=Number(get('distanceKm'));
      if(track && i===all.length-1) {
        const tolerance=Math.min(.05,track.distanceKm*.01);
        if(Math.abs(km-track.distanceKm)>tolerance)throw new Error('终点累计公里须与 GPX 里程 '+track.distanceKm.toFixed(3)+' km 一致。');
        km=track.distanceKm;
      }
      if(!get('distanceKm') || km<=previous || (track && km>track.distanceKm))throw new Error('第 '+(i+1)+' 站公里数须递增，并位于赛道内。');
      const leg=track?trackLeg(track,previous,km):{};
      previous=km;
      return {name:get('name'),distanceKm:km,stop:get('stop')===''?NaN:Number(get('stop')),cutoff:get('cutoff'),ascentM:leg.ascentM??null,descentM:leg.descentM??null};
    });
    const plan=createRacePlan({stations:rows,starts,target:Number(value('target')),zone:value('zone')});
    return {race,plan,track,profile,qr,group:value('group'),location:value('location'),signature:value('signature'),color:value('color')};
  }
  function ledger(data) {
    const {plan}=data, box=$('ledger');box.replaceChildren();
    for(const [i,wave] of (plan.waves.length?plan.waves:[null]).entries()) {
      const clock=n=>wave?formatTime(wave.start+n,plan.zone):duration(n);
      box.append(el('h3',wave?'第'+(i+1)+'枪 · '+wave.value.replace('T',' ')+' UTC'+plan.zone+(i?'（'+formatOffset(wave.offset)+'）':'（首枪基准）'):'累计用时'));
      for(const s of plan.stations) {
        const cutoff=s.cutoffMinute===null?'关门未填':(i?'推算关门 ':'录入关门 ')+clock(s.cutoffMinute)+' · 到站余 '+s.arrivalMargin+' 分'+(s.departMinute===null?'':' · 离站余 '+s.departureMargin+' 分');
        box.append(el('p',s.name+' · 到 '+clock(s.arriveMinute)+(s.departMinute===null?'':' / 离 '+clock(s.departMinute))+' · '+cutoff));
      }
    }
  }
  function refresh() {
    cancelAnimationFrame(frame);
    sheet=null;$('save').disabled=true;
    if(step!==2)return;
    frame=requestAnimationFrame(()=>{
      try {
        const data=readSheet(), pages=sheetPages(data.plan);
        page=Math.min(page,pages.length-1);
        $('page').replaceChildren(...pages.map((p,i)=>new Option((i+1)+' / '+pages.length+' · '+p.stations[0].name+' 至 '+p.stations.at(-1).name,i)));
        $('page').value=String(page);$('page-wrap').hidden=pages.length===1;
        drawWallpaper($('canvas'),data,page);
        const p=data.plan;
        $('review').textContent=(demo?'合成演示数据。':'')+'移动 '+p.moveTotal+' 分 + 停留 '+p.stopTotal+' 分 = '+duration(p.target)+'。'+(p.adjusted?'已重新分配分段用时，给中途关门留足 10 分钟，请核对各段速度。':'')+(p.stations.some(s=>s.ascentM===null || s.descentM===null)?'缺失的分段升降未计入权重。':'')+(p.stations.at(-1).departureMargin===0?'终点压关门，余量 0 分。':'');
        $('canvas').hidden=false;$('empty').hidden=true;$('save').disabled=false;sheet=data;
        $('save').textContent=pages.length>1?'下载本页 PNG':'下载 PNG';feedback('');ledger(data);
      } catch(error) {
        $('canvas').hidden=true;$('empty').hidden=false;$('empty').textContent=error.message;
        $('review').textContent='请补齐资料后核对过站计划。';$('ledger').replaceChildren();$('page-wrap').hidden=true;feedback(error.message);
      }
    });
  }
  function go(next) {
    step=next;feedback('');
    root.querySelectorAll(':scope > section').forEach((panel,i)=>panel.hidden=i!==step);
    root.querySelectorAll('nav [data-step]').forEach(btn=>{
      if(Number(btn.dataset.step)===step)btn.setAttribute('aria-current','step');else btn.removeAttribute('aria-current');
    });
    const heading=$('panel-'+step).querySelector('h2');
    heading.tabIndex=-1;heading.focus();refresh();
  }
  root.querySelectorAll('[data-step]').forEach(btn=>btn.addEventListener('click',()=>go(Number(btn.dataset.step))));
  $('add-station').onclick=()=>addStation({name:'',stop:0}).querySelector('input').focus();
  $('add-wave').onclick=()=>addWave().querySelector('input').focus();
  $('import').onclick=()=>{
    try {setStations(parseStationTable(value('paste')));feedback('已替换站表，请核对终点与累计公里。');refresh()}
    catch(error){feedback(error.message)}
  };
  $('demo').onclick=()=>{
    routeVersion++;routeBusy=false;$('gpx').value='';
    try{loadRoute(parseGpx(demoXml()),'合成演示 GPX',true);feedback('')}
    catch(error){feedback(error.message)}
  };
  $('gpx').onchange=async()=>{
    const version=++routeVersion, file=$('gpx').files[0];
    routeBusy=Boolean(file);refresh();feedback('');
    if(!file){resetRoute();$('file-status').textContent='尚未载入轨迹';return}
    $('file-status').textContent='正在读取 '+file.name;
    try {
      const source=await file.text();if(version!==routeVersion)return;
      loadRoute(parseGpx(source),file.name,false);
    } catch(error){
      if(version===routeVersion) {
        $('gpx').value='';
        $('file-status').textContent='GPX 导入失败：'+error.message+(track?' 目前仍使用此前载入的轨迹。':'');
      }
    }
    finally{if(version===routeVersion){routeBusy=false;refresh()}}
  };
  for(const id of ['profile','qr']) $(id).onchange=async()=>{
    const file=$(id).files[0],version=++imageVersion[id];
    if(id==='profile')profile=null;else qr=null;
    imageBusy.delete(id);feedback('');
    if(!file){refresh();return}
    imageBusy.add(id);refresh();
    const url=URL.createObjectURL(file),image=new Image();
    try {
      image.src=url;await image.decode();if(version!==imageVersion[id])return;
      if(id==='profile')profile=image;else qr=image;
    } catch {if(version===imageVersion[id]){ $(id).value='';feedback('图片无法读取，请选择 PNG、JPEG 或 WebP。') }}
    finally {URL.revokeObjectURL(url);if(version===imageVersion[id]){imageBusy.delete(id);refresh()}}
  };
  function palette() {
    root.querySelectorAll('[data-color]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.color===value('color'))));
  }
  root.querySelectorAll('[data-color]').forEach(btn=>btn.onclick=()=>{$('color').value=btn.dataset.color;palette();refresh()});
  root.addEventListener('input',e=>{if(e.target.id==='tw-color')palette();if(e.target.id!=='tw-page')refresh()});
  $('page').onchange=()=>{page=Number(value('page'));refresh()};
  $('save').onclick=()=>{
    if(!sheet)return;
    const filename=sheet.race+'-'+duration(sheet.plan.target).replace(':','h')+'-'+(page+1)+'.png';
    $('canvas').toBlob(blob=>{
      if(!blob){feedback('PNG 生成失败，请重试。');return}
      const a=el('a'),url=URL.createObjectURL(blob);a.href=url;a.download=filename.replace(/[\\/:*?"<>|]/g,'-');a.click();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
    },'image/png');
  };
  setStations([{name:'终点',stop:0}]);
}
