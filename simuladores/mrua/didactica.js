'use strict';
const labs = [
  {x0:0, v:2, a:3, T:4, task:'Compara la separación de las huellas en los primeros y últimos segundos.'},
  {x0:0, v:6, a:-3, T:4, task:'Encuentra el instante en que se invierte el movimiento. Compara distancia y desplazamiento.'},
  {x0:-10, v:5, a:0, T:20, task:'Reproduce el ensayo anterior de MRU y comprueba la separación de las huellas.'}
];
const challenges = [
  ['Si v₀ = 2 m/s y a = 3 m/s², ¿cuál es la velocidad al cabo de 4 s?',14,'m/s','v = 2 + 3 × 4 = 14 m/s.'],
  ['Si v₀ = 6 m/s y a = −3 m/s², ¿en qué instante se invierte el movimiento?',2,'s','v = 6 − 3t se anula a los 2 s y luego cambia de signo.'],
  ['Si v₀ = 6 m/s y a = −3 m/s² durante 4 s, ¿qué distancia recorre el móvil?',12,'m','Avanza 6 m y retrocede 6 m. La distancia es 12 m.']
];
const questions = [
  ['¿Qué forma tiene x(t) si la aceleración es constante y distinta de cero?',['Recta horizontal','Parábola','Recta inclinada','Curva sinusoidal'],1,'El término ½at² hace que la posición dependa cuadráticamente del tiempo.'],
  ['El móvil tiene velocidad positiva y aceleración negativa. ¿Qué ocurre mientras la velocidad siga siendo positiva?',['Retrocede cada vez más rápido','Su rapidez se mantiene','Avanza y disminuye su rapidez','Se detiene de inmediato'],2,'La aceleración se opone a la velocidad y reduce su magnitud.'],
  ['¿Qué representa la pendiente de la gráfica v(t)?',['Aceleración','Distancia','Posición inicial','Desplazamiento'],0,'La pendiente expresa el cambio de velocidad por unidad de tiempo.'],
  ['Un carrito va 6 m hacia la derecha y vuelve 6 m. ¿Qué indican las medidas?',['Δx = 12 m y distancia = 0 m','Δx = 12 m y distancia = 12 m','Δx = 0 m y distancia = 0 m','Δx = 0 m y distancia = 12 m'],3,'El carrito vuelve al origen del ensayo. La distancia suma los dos tramos.']
];
let prediction=null, quizGraded=false;
const val=id=>$(id).value, num=id=>$(id).valueAsNumber, near=(a,b)=>Math.abs(a-b)<1e-7, msg=(id,s,ok=false)=>{$(id).textContent=s;$(id).className=ok?'good':'attention';};
function chosenLab(){return labs[+val('labChoice')];}
function labMatches(){const l=chosenLab();return l.x0===state.x0&&l.v===state.v&&l.a===state.a&&l.T===state.T;}
function showLab(){const l=chosenLab();$('labPrompt').textContent=`x₀ = ${l.x0} m; v₀ = ${l.v} m/s; a = ${l.a} m/s²; duración = ${l.T} s. ${l.task}`;}
function clearPred(){prediction=null;$('predX').value='';$('predD').value='';msg('predStatus','Registra una predicción antes de arrancar.');}
$('labChoice').onchange=()=>{showLab();clearPred();};
$('loadLab').onclick=()=>{const l=chosenLab();$('x0').value=l.x0;$('v').value=l.v;$('a').value=l.a;$('duration').value=l.T;$('duration').dispatchEvent(new Event('change'));clearPred();msg('predStatus','Ensayo preparado. Escribe tus dos predicciones.');};
$('savePred').onclick=()=>{const x=num('predX'),dx=num('predD');if(!labMatches()||state.t!==0||state.running||!Number.isFinite(x)||!Number.isFinite(dx)){msg('predStatus','Prepara el ensayo y completa los dos valores en t = 0, antes de arrancar.');return;}prediction={lab:+val('labChoice'),x,dx,checked:false};msg('predStatus','Predicción registrada. Ejecuta el ensayo hasta el final.',true);};
function checkPrediction(){if(!prediction||prediction.lab!==+val('labChoice')||!labMatches()||state.t!==state.T||state.running){msg('predStatus','Registra la predicción del ensayo seleccionado y completa su duración.');return;}const m=measure(state.T);prediction.checked=true;msg('predStatus',`Posición: ${near(prediction.x,m.x)?'correcta':'revisar'} (modelo: ${fmt(m.x)} m). Desplazamiento: ${near(prediction.dx,m.dx)?'correcto':'revisar'} (modelo: ${fmt(m.dx)} m). x = x₀ + v₀t + ½at².`,near(prediction.x,m.x)&&near(prediction.dx,m.dx));}
$('checkPred').onclick=checkPrediction;
for(const id of ['x0','v','a','duration'])$(id).addEventListener('change',()=>{if(prediction&&!labMatches())clearPred();});
for(const id of ['predX','predD'])$(id).oninput=()=>{prediction=null;msg('predStatus','Predicción editada; debe registrarse nuevamente antes del ensayo.');};
$('challenges').innerHTML=challenges.map(([q,,u],i)=>`<div class="question"><label>${q}<input id="challenge${i}" type="number" step="any" placeholder="Respuesta en ${u}"></label><button data-challenge="${i}">Comprobar</button><p id="challengeFeedback${i}" role="status"></p></div>`).join('');
function checkChallenge(i){const [,ans,,why]=challenges[i],n=num('challenge'+i);msg('challengeFeedback'+i,Number.isFinite(n)?(near(n,ans)?'Correcto. ':'Revisa tu respuesta. ')+why:'Escribe una respuesta numérica.',Number.isFinite(n)&&near(n,ans));}
for(const b of document.querySelectorAll('[data-challenge]'))b.onclick=()=>checkChallenge(+b.dataset.challenge);
$('quiz').innerHTML=questions.map(([q,opts],i)=>`<fieldset class="question"><legend>${i+1}. ${q}</legend>${opts.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}"> ${'ABCD'[j]}. ${o}</label>`).join('')}<p id="qFeedback${i}" role="status"></p></fieldset>`).join('');
const answers=()=>questions.map((_,i)=>{const e=document.querySelector(`input[name="q${i}"]:checked`);return e?+e.value:null;});
function grade(){const a=answers();if(a.includes(null)){msg('quizStatus','Responde todas las preguntas antes de calificar.');return;}let score=0;questions.forEach((q,i)=>{const ok=a[i]===q[2];score+=+ok;msg('qFeedback'+i,`${ok?'Correcto.':'Respuesta correcta: '+ 'ABCD'[q[2]]+'.'} ${q[3]}`,ok);});quizGraded=true;msg('quizStatus',`Resultado: ${score}/${questions.length} (${score/questions.length*100} %).`,true);}
$('gradeQuiz').onclick=grade;
$('quiz').onchange=()=>{quizGraded=false;questions.forEach((_,i)=>$('qFeedback'+i).textContent='');$('quizStatus').textContent='';};
function snapshot(){return {schema:'cinematica-lab-mrua',version:1,physics:{x0:state.x0,v:state.v,a:state.a,T:state.T,t:state.t,rate:state.rate,sample:+val('sample'),...Object.fromEntries(['vectors','trail','slope'].map(k=>[k,$(k).checked]))},study:{lab:+val('labChoice'),prediction,inputs:[val('predX'),val('predD')],note:val('labNote'),conclusion:val('conclusion'),challenges:challenges.map((_,i)=>val('challenge'+i)),answers:answers(),quizGraded}};}
$('saveJSON').onclick=()=>{pause();download(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}),'MRUA-practica.json');msg('practiceStatus','Descarga JSON solicitada. El ensayo queda en pausa.',true);};
function validPractice(o){const p=o?.physics,s=o?.study,finite=Number.isFinite,one=(x,a)=>a.includes(x),numericString=x=>typeof x==='string'&&x.length<=80&&(x===''||finite(Number(x))),txt=(x,n)=>typeof x==='string'&&x.length<=n,arr=(x,n,fn)=>Array.isArray(x)&&x.length===n&&x.every(fn);return o?.schema==='cinematica-lab-mrua'&&o.version===1&&p&&s&&finite(p.x0)&&Math.abs(p.x0)<=100&&finite(p.v)&&Math.abs(p.v)<=20&&finite(p.a)&&Math.abs(p.a)<=10&&one(p.T,[4,10,20,30,60])&&finite(p.t)&&p.t>=0&&p.t<=p.T&&one(p.rate,[.25,.5,1,2,4])&&one(p.sample,[.1,.25,.5,1,2,5])&&['vectors','trail','slope'].every(k=>typeof p[k]==='boolean')&&one(s.lab,[0,1,2])&&arr(s.inputs,2,numericString)&&txt(s.note,1000)&&txt(s.conclusion,1500)&&arr(s.challenges,3,numericString)&&arr(s.answers,4,x=>one(x,[null,0,1,2,3]))&&typeof s.quizGraded==='boolean'&&(!s.quizGraded||!s.answers.includes(null))&&(s.prediction===null||(s.prediction&&s.prediction.lab===s.lab&&finite(s.prediction.x)&&finite(s.prediction.dx)&&typeof s.prediction.checked==='boolean'&&Number(s.inputs[0])===s.prediction.x&&Number(s.inputs[1])===s.prediction.dx));}
function restore(o){const p=o.physics,s=o.study;pause();Object.assign(state,{x0:p.x0,v:p.v,a:p.a,T:p.T,t:p.t,rate:p.rate});for(const [id,k] of [['x0','x0'],['v','v'],['a','a'],['duration','T'],['rate','rate'],['sample','sample']]){const el=$(id);el.value=el.tagName==='SELECT'?[...el.options].find(o=>+o.value===p[k]).value:p[k];}$('seek').max=p.T;syncSliders();for(const k of ['vectors','trail','slope'])$(k).checked=p[k];$('labChoice').value=s.lab;showLab();prediction=s.prediction;$('predX').value=s.inputs[0];$('predD').value=s.inputs[1];$('labNote').value=s.note;$('conclusion').value=s.conclusion;s.challenges.forEach((v,i)=>{$('challenge'+i).value=v;$('challengeFeedback'+i).textContent='';});s.answers.forEach((v,i)=>document.querySelectorAll(`input[name="q${i}"]`).forEach(e=>e.checked=v===+e.value));$('quiz').onchange();if(s.quizGraded)grade();msg('predStatus',prediction?'Predicción recuperada.':'No hay predicción registrada.');if(prediction?.checked&&labMatches()&&state.t===state.T)checkPrediction();render();}
$('openJSON').onclick=()=>$('practiceFile').click();$('practiceFile').onchange=async()=>{const f=$('practiceFile').files[0];if(!f)return;try{if(f.size>100000)throw Error();const o=JSON.parse(await f.text());if(!validPractice(o))throw Error();restore(o);msg('practiceStatus','Práctica recuperada correctamente en pausa.',true);}catch{msg('practiceStatus','Archivo incompatible o inválido. No se ha cargado.');}finally{$('practiceFile').value='';}};
$('backSim').onclick=e=>{e.preventDefault();$('top').scrollIntoView();};
// Informe independiente: las imágenes se congelan antes de activar la impresión.
// No se usan el contenedor oculto ni las reglas @media print de la simulación.
$('reportPDF').onclick=async()=>{
  const button=$('reportPDF');
  let report=null;
  button.disabled=true;
  try{
    pause();
    const m=measure(state.t), a=answers();
    const charts=[['graph','Posición–tiempo','analysis'],['graphV','Velocidad–tiempo','analysisV'],['graphA','Aceleración–tiempo','analysisA']].map(([id,title,analysisId])=>{
      const src=$(id);
      if(!src.width||!src.height)throw new Error('Gráfica sin dimensiones: '+id);
      const out=document.createElement('canvas');
      out.width=src.width;out.height=src.height;
      const ctx=out.getContext('2d');ctx.fillStyle='#080f1c';ctx.fillRect(0,0,out.width,out.height);ctx.drawImage(src,0,0);
      const url=out.toDataURL('image/png');
      if(!url.startsWith('data:image/png;base64,'))throw new Error('Captura inválida: '+id);
      return {title,url,caption:$(analysisId).textContent};
    });
    // Abrir dentro del gesto del usuario, antes de cualquier await.
    report=window.open('','_blank');
    if(!report){msg('practiceStatus','Chrome bloqueó la ventana del informe. Permite ventanas emergentes para esta dirección local y vuelve a pulsar.');return;}
    const d=report.document;
    d.open();d.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Cinemática Lab — Informe de MRUA</title><style>
      *{box-sizing:border-box}html{color-scheme:light}body{margin:0;background:white;color:#172235;font:11pt system-ui,sans-serif;line-height:1.4}main{max-width:190mm;margin:0 auto;padding:10mm}h1{font-size:19pt;margin:0 0 4mm;color:#172235}h2{font-size:12pt;margin:4mm 0 1.5mm;break-after:avoid}p{margin:1.5mm 0;white-space:pre-wrap;overflow-wrap:anywhere}figure{margin:3mm 0;break-inside:avoid;page-break-inside:avoid}figure h2{margin-top:0}figure img{display:block;width:100%;height:auto;max-height:52mm;object-fit:contain;object-position:left center;print-color-adjust:exact;-webkit-print-color-adjust:exact}figcaption{font-size:9pt;margin-top:1mm}.pair{display:grid;grid-template-columns:1fr 1fr;gap:4mm;break-inside:avoid}.pair img{max-height:48mm}.toolbar{padding:10px;background:#162238;color:white;display:flex;gap:12px;align-items:center}.toolbar button{background:#fbbf24;border:0;border-radius:5px;padding:8px 14px;font-weight:bold;cursor:pointer}.muted{font-size:9pt;color:#475569}@page{size:letter portrait;margin:12mm}@media print{.toolbar{display:none!important}main{max-width:none;padding:0}body{margin:0}figure img{visibility:visible!important;display:block!important}}
      </style></head><body><div class="toolbar"><button id="printNow" disabled>Guardar PDF / Imprimir</button><span id="ready">Preparando gráficas…</span></div><main id="report"></main></body></html>`);d.close();
    const p=d.getElementById('report');
    const add=(tag,s,parent=p)=>{const e=d.createElement(tag);e.textContent=s;parent.append(e);return e;};
    add('h1','Cinemática Lab — Informe de MRUA');
    add('p','Laboratorio Virtual de Física 11 · Datos simulados (modelo ideal) · '+new Date().toLocaleDateString('es-CO')).className='muted';
    add('h2','Condiciones y resultados');
    add('p',`x₀ = ${fmt(state.x0)} m; v₀ = ${fmt(state.v)} m/s; a = ${fmt(state.a)} m/s²; t = ${fmt(state.t)} s; duración = ${state.T} s; muestreo = ${val('sample')} s.\nx = ${fmt(m.x)} m; Δx = ${fmt(m.dx)} m; distancia = ${fmt(m.d)} m; v = ${fmt(m.v)} m/s.`);
    const imgs=[];
    const figure=(chart,parent)=>{const f=d.createElement('figure');parent.append(f);add('h2',chart.title,f);const im=d.createElement('img');im.alt=chart.title;im.src=chart.url;f.append(im);imgs.push(im);add('figcaption',chart.caption,f);};
    figure(charts[0],p);
    const pair=d.createElement('div');pair.className='pair';p.append(pair);figure(charts[1],pair);figure(charts[2],pair);
    add('h2','Predicción y reflexión');
    add('p',prediction?`Ensayo ${'ABC'[prediction.lab]}: x prevista = ${prediction.x} m; Δx previsto = ${prediction.dx} m. ${labMatches()&&prediction.checked&&state.t===state.T?'Predicción contrastada con el ensayo actual.':'Sin contraste válido con el ensayo actual.'}`:'Sin predicción registrada.');
    add('p',val('labNote')||'Sin reflexión registrada.');
    add('h2','Evaluación');add('p',quizGraded?`${a.filter((v,i)=>v===questions[i][2]).length}/${questions.length} respuestas correctas.`:'Evaluación no calificada.');
    add('h2','Conclusiones');add('p',val('conclusion')||'Sin conclusiones registradas.');
    await Promise.all(imgs.map(im=>im.decode()));
    if(d.fonts)await d.fonts.ready;
    if(report.closed)return;
    if(imgs.some(im=>!im.complete||!im.naturalWidth||!im.naturalHeight))throw new Error('No se cargaron las tres gráficas.');
    const print=d.getElementById('printNow');print.disabled=false;
    d.getElementById('ready').textContent='3 de 3 gráficas listas. Selecciona Guardar como PDF.';
    print.onclick=()=>{report.focus();report.print();};
    msg('practiceStatus','Informe preparado con las tres gráficas.',true);
    // Dos fotogramas garantizan que el documento ya tenga su propio diseño visible.
    await new Promise(resolve=>report.requestAnimationFrame(()=>report.requestAnimationFrame(resolve)));
    if(!report.closed){report.focus();report.print();}
  }catch(e){console.error(e);if(report&&!report.closed)report.close();msg('practiceStatus','No se pudo preparar el informe completo: '+e.message);}
  finally{button.disabled=false;}
};
showLab();
