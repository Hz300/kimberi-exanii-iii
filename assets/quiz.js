// Quiz reutilizable con cronometro. Uso: renderQuiz(el, areas)
// areas = [{name, text?, questions:[{q, opts:[correcta, ...incorrectas], why}]}]; opts[0] es la correcta y se baraja al mostrar.
function renderQuiz(root, areas, title){
  title=title||'DIAGNOSTICO EXANI-III';
  const fmt=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
  const log=[]; let n=0, t0=null, tLast=null, timer=null, finished=false;
  areas.forEach(a=>n+=a.questions.length);
  root.innerHTML=`<div id="qbar" class="qbar" style="display:none">⏱ <b id="qclock">0:00</b> · respondidas <b id="qcount">0</b>/${n}</div>
  <button id="qstart" class="opt" style="text-align:center;font-weight:bold">▶ Comenzar (inicia el cronómetro)</button>
  <div id="qbody" style="display:none"></div>
  <div class="q" id="qsum" style="display:none"><h2>Resumen (se llena mientras respondes)</h2>
  <table class="result"><thead><tr><th>#</th><th>Área</th><th></th><th>Tiempo</th></tr></thead><tbody id="qrows"></tbody></table>
  <p id="qtotals"></p><pre id="qtext" class="why" style="white-space:pre-wrap"></pre>
  <button id="qcopy" class="opt" style="text-align:center;font-weight:bold">📋 Copiar resumen</button></div>`;
  const $=id=>root.querySelector('#'+id), body=$('qbody');
  $('qstart').onclick=()=>{
    t0=tLast=Date.now(); $('qstart').style.display='none'; body.style.display='';
    $('qbar').style.display=''; $('qsum').style.display='';
    timer=setInterval(()=>{if(!finished)$('qclock').textContent=fmt((Date.now()-t0)/1000)},500);
    refresh();
  };
  let num=0;
  areas.forEach(a=>{
    const h=document.createElement('h2');h.textContent=a.name;body.appendChild(h);
    if(a.text){const t=document.createElement('div');t.className='q txt';t.innerHTML=a.text;body.appendChild(t)}
    a.questions.forEach((q,i)=>{
      const id=++num, box=document.createElement('div');box.className='q';
      box.innerHTML=`<b>${i+1}.</b> ${q.q}`;
      const why=document.createElement('div');why.className='why';
      q.opts.map((o,k)=>[o,k]).sort(()=>Math.random()-.5).forEach(([o,k])=>{
        const b=document.createElement('button');b.className='opt';b.textContent=o;
        if(k===0)b.dataset.c=1;
        b.onclick=()=>{
          const now=Date.now(), secs=(now-tLast)/1000; tLast=now;
          box.querySelectorAll('button').forEach(x=>{x.disabled=true;if(x.dataset.c)x.classList.add('ok')});
          if(k!==0)b.classList.add('bad');
          why.textContent=(k===0?'Correcto. ':'Incorrecto. ')+q.why+` (${fmt(secs)})`;
          log.push({id,area:a.name,i:i+1,ok:k===0,secs,chosen:o,right:q.opts[0]});
          if(log.length===n){finished=true;clearInterval(timer);$('qclock').textContent=fmt((now-t0)/1000)}
          refresh();
        };
        box.appendChild(b);
      });
      box.appendChild(why);body.appendChild(box);
    });
  });
  function refresh(){
    $('qcount').textContent=log.length;
    $('qrows').innerHTML=log.map(r=>`<tr><td>${r.id}</td><td>${r.area} #${r.i}</td><td>${r.ok?'✅':'❌'}</td><td>${fmt(r.secs)}</td></tr>`).join('');
    const total=(Date.now()-t0)/1000, ok=log.filter(r=>r.ok).length;
    let t=`${title} (${log.length}/${n} respondidas, ${ok} correctas, tiempo total ${fmt(total)})\n`;
    areas.forEach(a=>{
      const rs=log.filter(r=>r.area===a.name);
      if(rs.length)t+=`${a.name}: ${rs.filter(r=>r.ok).length}/${a.questions.length}, ${fmt(rs.reduce((s,r)=>s+r.secs,0))} (prom ${Math.round(rs.reduce((s,r)=>s+r.secs,0)/rs.length)}s/pregunta)\n`;
    });
    log.forEach(r=>{t+=`${r.id}. ${r.area} #${r.i}: ${r.ok?'OK':'MAL'} ${Math.round(r.secs)}s`+(r.ok?'':` | elegi: ${r.chosen} | correcta: ${r.right}`)+'\n'});
    $('qtotals').innerHTML=`<b>${ok}</b> correctas de ${log.length} respondidas`;
    $('qtext').textContent=t;
  }
  $('qcopy').onclick=()=>{navigator.clipboard.writeText($('qtext').textContent).then(()=>{$('qcopy').textContent='✅ Copiado: pégalo en el chat'},()=>{const r=document.createRange();r.selectNodeContents($('qtext'));getSelection().removeAllRanges();getSelection().addRange(r);$('qcopy').textContent='Seleccionado: usa Cmd+C'})};
}
