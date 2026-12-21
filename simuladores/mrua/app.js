'use strict';

const $ = id => document.getElementById(id);
const C = {x:'#6ee5fb', v:'#39e9ff', a:'#ffd168', gold:'#ffc358', grid:'#334155', text:'#cbd5e1'};
const state = {x0:0, v:2, a:3, T:4, t:0, rate:1, running:false, last:null};

function calcularMRUA(x0, v0, a, t) {
  const dx = (v0 + 0.5 * a * t) * t;
  const v = v0 + a * t;
  const turningTime = a === 0 ? Infinity : -v0 / a;
  // Integrar la rapidez por tramos cuando cambia el sentido del movimiento.
  const d = turningTime > 0 && turningTime < t
    ? 0.5 * (Math.abs(v0) * turningTime + Math.abs(v) * (t - turningTime))
    : Math.abs(dx);
  return {t, x:x0 + dx, v, a, dx, d, rapidez:Math.abs(v)};
}

function measure(t) {
  return calcularMRUA(state.x0, state.v, state.a, t);
}

function extrema(key) {
  const {a, v, T} = state;
  const values = [measure(0)[key], measure(T)[key], 0];
  const turningTime = a === 0 ? Infinity : -v / a;
  if (key === 'x' && turningTime > 0 && turningTime < T) {
    values.push(measure(turningTime).x);
  }
  return [Math.min(...values), Math.max(...values)];
}
const fmt=(n,d=2)=>Number(n.toFixed(d)).toLocaleString('es-CO',{maximumFractionDigits:d});
function surface(id){const el=$(id),w=el.clientWidth,h=el.clientHeight,r=devicePixelRatio||1;if(el.width!==Math.round(w*r)||el.height!==Math.round(h*r)){el.width=Math.round(w*r);el.height=Math.round(h*r);}const c=el.getContext('2d');c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,w,h);return {c,w,h};}
function line(c,x,y,X,Y,color,width=1,dash=[]){c.beginPath();c.setLineDash(dash);c.strokeStyle=color;c.lineWidth=width;c.moveTo(x,y);c.lineTo(X,Y);c.stroke();c.setLineDash([]);}
function text(c,s,x,y,color=C.text,align='center'){c.fillStyle=color;c.font='12px system-ui';c.textAlign=align;c.fillText(s,x,y);}
function dot(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill();}
const cart = new Image();
cart.onload = () => render();
cart.src = 'assets/carrito.webp';

function vector(c, x, y, value, max, symbol, color) {
  if (value === 0) return;
  const sign = Math.sign(value);
  const end = x + sign * (14 + 49 * Math.abs(value) / max);
  line(c, x, y, end, y, color, 3);
  line(c, end, y, end - sign * 7, y - 5, color, 2);
  line(c, end, y, end - sign * 7, y + 5, color, 2);
  text(c, symbol, (x + end) / 2, y - 8, color);
}

function track(m) {
  const {c, w, h} = surface('track');
  if (w < 1 || h < 1) return;
  const [min, max] = extrema('x');
  const padding = Math.max((max - min) * 0.03, 1);
  const left = min - padding;
  const right = max + padding;
  const X = x => 70 + (w - 140) * (x - left) / (right - left);
  const y = h * 0.69;

  const wall = c.createLinearGradient(0, 0, 0, h);
  wall.addColorStop(0, '#11171c');
  wall.addColorStop(0.64, '#46535a');
  wall.addColorStop(1, '#151b20');
  c.fillStyle = wall;
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#203337';
  c.fillRect(w * 0.12, h * 0.04, w * 0.74, h * 0.46);
  line(c, w * 0.12, h * 0.5, w * 0.86, h * 0.5, '#667076', 3);
  const rail = c.createLinearGradient(0, y, 0, y + 27);
  rail.addColorStop(0, '#e9edf0');
  rail.addColorStop(0.2, '#8d999e');
  rail.addColorStop(0.32, '#c4cbcd');
  rail.addColorStop(1, '#545f64');
  c.fillStyle = rail;
  c.fillRect(0, y, w, 27);
  line(c, 0, y + 3, w, y + 3, '#f4f7f8');
  const divisions = w < 500 ? 4 : 8;
  const raw = (right - left) / divisions;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].find(n => n * power >= raw) * power;
  for (let i = Math.ceil(left / step); i <= Math.floor(right / step); i++) {
    const position = i * step;
    const pixel = X(position);
    line(c, pixel, y + 7, pixel, y + 24, '#151d23', 2);
    text(c, fmt(position, 1), pixel, y + 43);
  }
  text(c, 'Posición (m)', w / 2, y + 60);
  if ($('trail').checked) {
    for (let t = 0; t <= Math.floor(m.t); t++) {
      // Las huellas de vuelta aparecen en una segunda fila.
      const sample = measure(t);
      dot(c, X(sample.x), y + (sample.v < 0 ? 20 : 13), 3, C.gold);
    }
  }
  const x = X(m.x);
  const size = Math.min(138, w * 0.33);
  c.fillStyle = '#10161b80';
  c.beginPath();
  c.ellipse(x, y + 2, size * .44, 4, 0, 0, 2 * Math.PI);
  c.fill();
  if (cart.naturalWidth) {
    const height = size * cart.naturalHeight / cart.naturalWidth;
    c.drawImage(cart, x - size / 2, y - height, size, height);
  }
  if ($('vectors').checked) {
    const [vMin, vMax] = extrema('v');
    vector(c, x, y - 84, m.v, Math.max(Math.abs(vMin), Math.abs(vMax), 1), 'v', C.v);
    vector(c, x, y - 114, m.a, 10, 'a', C.a);
  }
}
function graph(m, id = 'graph', key = 'x') {
  const {c, w, h} = surface(id);
  if (w < 1 || h < 1) return;
  const {T, t} = state;
  const color = C[key];
  const q = measure(0)[key];
  const [min, max] = extrema(key);
  const pad = Math.max(1, (max - min) * .08);
  const raw = (max - min + 2 * pad) / 5;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].find(n => n * power >= raw) * power;
  const lo = Math.floor((min - pad) / step) * step;
  const hi = Math.ceil((max + pad) / step) * step;
  const X = s => 55 + (w - 75) * s / T;
  const Y = n => 20 + (h - 60) * (hi - n) / (hi - lo);
  for (let i = 0; i <= 5; i++) {
    const s = T * i / 5;
    line(c, X(s), 20, X(s), h - 40, C.grid);
    text(c, fmt(s, 1), X(s), h - 23);
  }
  for (let i = 0; i <= Math.round((hi - lo) / step); i++) {
    const n = lo + i * step;
    line(c, 55, Y(n), w - 20, Y(n), C.grid);
    text(c, fmt(n, 2), 48, Y(n) + 4, C.text, 'right');
  }
  if (key === 'v' && t > 0) {
    c.beginPath();
    c.moveTo(X(0), Y(0));
    c.lineTo(X(0), Y(q));
    c.lineTo(X(t), Y(m.v));
    c.lineTo(X(t), Y(0));
    c.closePath();
    c.fillStyle = '#39e9ff33';
    c.fill();
  }
  line(c, 55, Y(0), w - 20, Y(0), C.text, 1, [4,4]);
  line(c, 55, 20, 55, h - 40, C.text);
  for (const [end, width, dash] of [[T, 1, [5,4]], [t, 3, []]]) {
    c.beginPath();
    c.moveTo(X(0), Y(q));
    const segments = key === 'x' ? 80 : 1;
    for (let i = 1; i <= segments; i++) {
      const s = end * i / segments;
      c.lineTo(X(s), Y(measure(s)[key]));
    }
    c.strokeStyle = color;
    c.lineWidth = width;
    c.setLineDash(dash);
    c.stroke();
    c.setLineDash([]);
  }
  if (key === 'v' && $('slope').checked && t > 0) {
    line(c, X(0), Y(q), X(t), Y(q), C.gold, 2, [4,3]);
    line(c, X(t), Y(q), X(t), Y(m.v), C.gold, 2, [4,3]);
  }
  line(c, X(t), 20, X(t), h - 40, C.text, 1, [3,5]);
  dot(c, X(0), Y(q), 4, C.gold);
  dot(c, X(t), Y(m[key]), 5, color);
  text(c, {x:'x (m)', v:'v (m/s)', a:'a (m/s²)'}[key], 8, 12, color, 'left');
  text(c, 't (s)', w - 25, h - 5);
}
const headers=['Tiempo (s)','Posición (m)','Velocidad (m/s)','Aceleración (m/s²)','Desplazamiento (m)','Distancia (m)','Rapidez (m/s)'];
const rounded=n=>Number(n.toFixed(10));
function sampleRows(){const dt=+$('sample').value,n=Math.floor((state.t+1e-9)/dt);return Array.from({length:n+1},(_,i)=>{const m=measure(rounded(i*dt));return [m.t,m.x,m.v,m.a,m.dx,m.d,m.rapidez].map(rounded);});}
let sampleKey='';
function renderSamples(){const dt=+$('sample').value,n=Math.floor((state.t+1e-9)/dt),key=[state.x0,state.v,state.a,state.T,dt,n].join('|');if(key===sampleKey)return;sampleKey=key;const rows=sampleRows();$('sampleCount').textContent=`${rows.length} muestras · Δt = ${fmt(dt)} s`;$('samples').innerHTML=rows.map(r=>'<tr>'+r.map((v,i)=>`<td class="${['','x','v','a'][i]||''}">${fmt(v,4)}</td>`).join('')+'</tr>').join('');}
function render() {
  const {x0, v, a, t, T, running} = state;
  const m = measure(t);
  const term = (n, suffix) => `${n < 0 ? '−' : '+'} ${fmt(Math.abs(n))}${suffix}`;
  $('equation').textContent = `x(t) = ${fmt(x0)} ${term(v, 't')} ${term(a / 2, 't²')}`;
  $('clock').textContent = `${fmt(t)} s`;
  $('positionNow').textContent = `${fmt(m.x)} m`;
  $('velocityNow').textContent = `${fmt(m.v)} m/s`;
  $('seek').value = t;
  $('start').disabled = running;
  $('pause').disabled = !running;
  const status = running ? 'Ensayo en curso' : t >= T ? 'Ensayo finalizado' : t === 0 ? 'Listo para iniciar' : 'Ensayo en pausa';
  if ($('status').textContent !== status) $('status').textContent = status;
  $('metrics').innerHTML = [
    ['Aceleración', m.a, 'm/s²', C.a], ['Rapidez', m.rapidez, 'm/s', C.v],
    ['Desplazamiento', m.dx, 'm', C.x], ['Distancia', m.d, 'm', C.gold]
  ].map(([name, value, unit, color]) =>
    `<div class="metric"><small>${name}</small><strong style="color:${color}">${fmt(value)} ${unit}</strong></div>`
  ).join('');
  $('analysis').textContent = `La pendiente instantánea de x(t) vale ${fmt(m.v)} m/s. Posición inicial: ${fmt(x0)} m.`;
  $('analysisV').textContent = `Pendiente: ${fmt(a)} m/s². Área algebraica: ${fmt(m.dx)} m de desplazamiento. Distancia recorrida: ${fmt(m.d)} m.`;
  $('analysisA').textContent = `Área algebraica de a(t): ${fmt(a * t)} m/s de cambio de velocidad.`;
  track(m);
  graph(m);
  graph(m, 'graphV', 'v');
  graph(m, 'graphA', 'a');
  renderSamples();
}
function pause(){state.running=false;state.last=null;cancelAnimationFrame(pending);render();}
function reset(){state.t=0;pause();}
let pending=0; // Only one animation loop may run.
function start(){if(state.running)return;if(state.t>=state.T)state.t=0;state.running=true;state.last=null;cancelAnimationFrame(pending);render();pending=requestAnimationFrame(tick);}
function tick(now){if(!state.running)return;if(state.last!==null)state.t=Math.min(state.T,state.t+(now-state.last)/1000*state.rate);state.last=now;if(state.t>=state.T){pause();return;}render();pending=requestAnimationFrame(tick);}
$('start').onclick=start;$('pause').onclick=pause;$('reset').onclick=reset;
const sliders = {};
function syncSliders() {
  for (const [key, slider] of Object.entries(sliders)) slider.value = state[key];
}
function updatePhysics() {
  for (const key of ['x0', 'v', 'a']) {
    const input = $(key);
    const value = input.valueAsNumber;
    if (Number.isFinite(value)) state[key] = Math.max(+input.min, Math.min(+input.max, value));
    input.value = state[key];
  }
  state.T = +$('duration').value;
  $('seek').max = state.T;
  syncSliders();
  reset();
}
for (const key of ['x0', 'v', 'a']) {
  const input = $(key);
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = input.min;
  slider.max = input.max;
  slider.step = input.step;
  slider.value = input.value;
  slider.setAttribute('aria-label', input.parentElement.firstChild.textContent.trim());
  const label = input.parentElement;
  const row = document.createElement('div');
  row.className = 'parameter-row';
  label.before(row);
  row.append(label, slider);
  sliders[key] = slider;
  slider.oninput = () => {
    input.value = slider.value;
    input.dispatchEvent(new Event('change'));
  };
  input.addEventListener('change', updatePhysics);
}
$('duration').addEventListener('change', updatePhysics);
$('rate').onchange=()=>{state.rate=+$('rate').value;state.last=null;};$('seek').oninput=()=>{state.t=+$('seek').value;pause();};for(const id of ['vectors','trail','slope'])$(id).onchange=render;window.addEventListener('resize',render);$('sample').onchange=renderSamples;document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});render();

// Descargas locales. PNG incluye fondo opaco y las tres curvas comparten el mismo instante.
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function savePNG(ids,name){const out=document.createElement('canvas'),sources=ids.map($),scale=2,w=Math.max(...sources.map(c=>c.clientWidth)),heights=sources.map(c=>c.clientHeight*w/c.clientWidth+35);out.width=Math.round(w*scale);out.height=Math.round(heights.reduce((a,b)=>a+b,0)*scale);const c=out.getContext('2d');c.scale(scale,scale);c.fillStyle='#080f1c';c.fillRect(0,0,out.width/scale,out.height/scale);let y=0;const names={graph:'Posición frente al tiempo',graphV:'Velocidad frente al tiempo',graphA:'Aceleración frente al tiempo'};sources.forEach((src,i)=>{text(c,`${names[src.id]} · t = ${fmt(state.t)} s`,10,y+20,C.gold,'left');c.drawImage(src,0,y+30,w,heights[i]-35);y+=heights[i];});out.toBlob(b=>{if(b)download(b,name+'.png');},'image/png');}
for(const b of document.querySelectorAll('[data-png]'))b.onclick=()=>savePNG([b.dataset.png],'MRUA-'+b.dataset.png);
$('allPng').onclick=()=>savePNG(['graph','graphV','graphA'],'MRUA-graficas');
// XLSX auténtico: OOXML en un ZIP sin compresión. Celdas numéricas, no CSV renombrado.
const enc=new TextEncoder(),xml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main', REL='http://schemas.openxmlformats.org/officeDocument/2006/relationships', PKG='http://schemas.openxmlformats.org/package/2006/relationships';
function sheet(rows,widths){return `<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="${NS}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((r,i)=>`<row r="${i+1}">${r.map((v,j)=>{const ref=String.fromCharCode(65+j)+(i+1),style=i===0?' s="1"':'';return typeof v==='number'?`<c r="${ref}"${style}><v>${v}</v></c>`:`<c r="${ref}"${style} t="inlineStr"><is><t>${xml(v)}</t></is></c>`;}).join('')}</row>`).join('')}</sheetData></worksheet>`;}
function crc32(a){let c=-1;for(const x of a){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^-1)>>>0;}
function zipStore(files){const parts=[],central=[];let offset=0,size=0;for(const [name,content] of Object.entries(files)){const n=enc.encode(name),d=enc.encode(content),crc=crc32(d),h=new Uint8Array(30),v=new DataView(h.buffer),ch=new Uint8Array(46),cv=new DataView(ch.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(12,33,true);v.setUint32(14,crc,true);v.setUint32(18,d.length,true);v.setUint32(22,d.length,true);v.setUint16(26,n.length,true);cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(14,33,true);cv.setUint32(16,crc,true);cv.setUint32(20,d.length,true);cv.setUint32(24,d.length,true);cv.setUint16(28,n.length,true);cv.setUint32(42,offset,true);parts.push(h,n,d);central.push(ch,n);offset+=h.length+n.length+d.length;size+=ch.length+n.length;}const end=new Uint8Array(22),e=new DataView(end.buffer),count=Object.keys(files).length;e.setUint32(0,0x06054b50,true);e.setUint16(8,count,true);e.setUint16(10,count,true);e.setUint32(12,size,true);e.setUint32(16,offset,true);return new Blob([...parts,...central,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});}
function exportXLSX(){const {x0,v,a,T,t,rate}=state,m=measure(t),rows=sampleRows(),names=['Experimento','Datos','Análisis'],files={};
files['[Content_Types].xml']=`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${names.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`;
files['_rels/.rels']=`<Relationships xmlns="${PKG}"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
files['xl/workbook.xml']=`<workbook xmlns="${NS}" xmlns:r="${REL}"><sheets>${names.map((n,i)=>`<sheet name="${xml(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`;
files['xl/_rels/workbook.xml.rels']=`<Relationships xmlns="${PKG}">${names.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${REL}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId4" Type="${REL}/styles" Target="styles.xml"/></Relationships>`;
files['xl/styles.xml']=`<styleSheet xmlns="${NS}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF162238"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
files['xl/worksheets/sheet1.xml']=sheet([['Parámetro','Valor','Unidad'],['Modelo','MRUA ideal',''],['Posición inicial',x0,'m'],['Velocidad inicial',v,'m/s'],['Aceleración',a,'m/s²'],['Duración prevista',T,'s'],['Tiempo simulado alcanzado',rounded(t),'s'],['Intervalo de muestreo',+$('sample').value,'s'],['Factor de reproducción al exportar',rate,'×'],['Cantidad de muestras',rows.length,''],['Último tiempo registrado',rows.at(-1)[0],'s'],['Origen de datos','Modelo matemático; no sensor físico','']],[39,43,16]);
files['xl/worksheets/sheet2.xml']=sheet([headers,...rows],[16,18,20,24,24,18,20]);
files['xl/worksheets/sheet3.xml']=sheet([['Análisis al instante de exportación','Valor','Unidad'],['Tiempo simulado',rounded(t),'s'],['Posición',rounded(m.x),'m'],['Pendiente instantánea x(t)',rounded(m.v),'m/s'],['Pendiente v(t)',a,'m/s²'],['Área algebraica de v(t)',rounded(m.dx),'m'],['Área de |v(t)|',rounded(m.d),'m'],['Área algebraica de a(t)',rounded(a*t),'m/s']],[43,30,16]);download(zipStore(files),'MRUA-experimento.xlsx');$('exportStatus').textContent=`Exportación solicitada: ${rows.length} muestras.`;}
$('xlsx').onclick=exportXLSX;
