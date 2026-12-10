/* 🌳 Topic map: every topic of both years as a tree. The basic topics are on the left, each topic sits to the right of
   the topics it builds on (data/graph.js), and the last column shows the careers the hardest topics lead to.
   Click a topic for one medium and one hard question: both right = mastered (saved in this browser, ST.mastered).
   Needs engine.js (makeProblem, checkAnswer), tools.js (openOverlay, qBody) and data/graph.js. */
const TM={sel:null,zoom:0,q:null};
const TM_W=178,TM_H=46,TM_CG=62,TM_RG=10,TM_JW=206,TM_JH=60;

function tmGraph(){
  const N={},order=[];
  COURSE_IDS.forEach(cid=>course(cid).modules.forEach(m=>m.lessons.forEach(l=>{if(l.review||l.makeup)return;const k=`${cid}-${l.n}`;
    N[k]={k,cid,l,m,deps:[],kids:[]};order.push(k)})));
  order.forEach(k=>{N[k].deps=(window.TOPIC_DEPS[k]||[]).filter(d=>N[d]);N[k].deps.forEach(d=>N[d].kids.push(k))});
  (window.CAREERS||[]).forEach(j=>{const k='job-'+j.id;N[k]={k,job:j,deps:j.needs.filter(d=>N[d]),kids:[]};N[k].deps.forEach(d=>N[d].kids.push(k));order.push(k)});
  // column = longest chain of topics below it; careers go in a column of their own
  const depth=(k,seen=new Set())=>{const n=N[k];if(n.d!==undefined)return n.d;if(seen.has(k))return 0;seen.add(k);return n.d=n.deps.length?1+Math.max(...n.deps.map(d=>depth(d,seen))):0};
  order.forEach(k=>{if(!N[k].job)depth(k)});
  const last=Math.max(...order.filter(k=>!N[k].job).map(k=>N[k].d));order.forEach(k=>{if(N[k].job)N[k].d=last+1});
  const cols=[];order.forEach(k=>(cols[N[k].d]=cols[N[k].d]||[]).push(k));
  // fewer crossing lines: put each topic near the average height of the topics it is joined to (a few sweeps both ways)
  const pos=()=>cols.forEach(c=>c.forEach((k,i)=>N[k].y=i-(c.length-1)/2));pos();
  const bary=(k,dir)=>{const ns=dir?N[k].deps:N[k].kids;return ns.length?ns.reduce((s,x)=>s+N[x].y,0)/ns.length:N[k].y};
  for(let it=0;it<6;it++){
    for(let c=1;c<cols.length;c++){cols[c].sort((a,b)=>bary(a,1)-bary(b,1));pos()}
    for(let c=cols.length-2;c>=0;c--){cols[c].sort((a,b)=>bary(a,0)-bary(b,0));pos()}
  }
  const hOf=k=>N[k].job?TM_JH:TM_H,colH=c=>c.reduce((s,k)=>s+hOf(k)+TM_RG,-TM_RG),H=Math.max(...cols.map(colH))+40;
  cols.forEach((c,ci)=>{let y=(H-colH(c))/2;c.forEach(k=>{const n=N[k];n.x=20+ci*(TM_W+TM_CG);n.w=n.job?TM_JW:TM_W;n.h=hOf(k);n.top=y;y+=n.h+TM_RG})});
  const W=20+(cols.length-1)*(TM_W+TM_CG)+TM_JW+20;
  return {N,order,cols,W,H};
}
// all topics a topic (or career) needs, and all that need it
const tmUp=(G,k,s=new Set())=>{G.N[k].deps.forEach(d=>{if(!s.has(d)){s.add(d);tmUp(G,d,s)}});return s};
const tmDown=(G,k,s=new Set())=>{G.N[k].kids.forEach(d=>{if(!s.has(d)){s.add(d);tmDown(G,d,s)}});return s};
const tmState=(G,k)=>{const n=G.N[k];if(n.job){const up=[...tmUp(G,k)];return up.every(isMastered)?'done':''}
  return isMastered(k)?'done':n.deps.every(isMastered)?'ready':'todo'};
const tmName=n=>n.job?n.job.name:n.l.title;
const tmTag=n=>n.job?'Career':`${course(n.cid).name.replace('Year ','Y')} · ${n.l.n}`;
function tmWrap(t,max){const w=t.split(' '),out=[''];for(const x of w){const c=out[out.length-1];if((c+' '+x).trim().length>max&&c)out.push(x);else out[out.length-1]=(c+' '+x).trim()}
  if(out.length>2){out.length=2;out[1]=out[1].replace(/\s*\S*$/,'')+'…'}return out}

function topicMap(){
  const G=tmGraph();TM.G=G;
  const o=openOverlay('tmap',`<div class="ovbar"><b>🌳 Topic map</b><span class="xtsub">basic topics → harder topics → careers · click a topic to check it</span><span class="sp"></span>
    <span class="tmleg"><i class="st-done"></i>Mastered <i class="st-ready"></i>Ready to learn <i class="st-todo"></i>Learn the topics before it first</span><span class="tmcount"></span>
    <button class="btn alt" data-z="-1" aria-label="Zoom out">−</button><button class="btn alt" data-z="0">Fit</button><button class="btn alt" data-z="1" aria-label="Zoom in">+</button><button class="btn" data-close>Close ✕</button></div>
    <div class="tmbody"><div class="tmwrap"><svg class="tmsvg" viewBox="0 0 ${G.W} ${G.H}"></svg></div><aside class="tmside" hidden></aside></div>`);
  const svg=$('.tmsvg',o),wrap=$('.tmwrap',o),side=$('.tmside',o);
  const draw=()=>{
    const hl=TM.sel?new Set([TM.sel,...tmUp(G,TM.sel),...tmDown(G,TM.sel)]):null,up=TM.sel?tmUp(G,TM.sel):new Set();
    let e='',nodes='';
    G.order.forEach(k=>{const n=G.N[k];n.deps.forEach(d=>{const p=G.N[d],x1=p.x+p.w,y1=p.top+p.h/2,x2=n.x,y2=n.top+n.h/2,cx=Math.min(TM_CG*1.2,(x2-x1)/2);
      e+=`<path class="tme${hl&&hl.has(k)&&hl.has(d)?' hl':''}${isMastered(d)?' ok':''}" d="M${x1} ${y1}C${x1+cx} ${y1} ${x2-cx} ${y2} ${x2} ${y2}"/>`})});
    G.order.forEach(k=>{const n=G.N[k],st=tmState(G,k),lines=tmWrap(tmName(n),n.job?22:24),col=n.job?'#0f766e':n.m.color;
      let extra='';
      if(n.job){const u=[...tmUp(G,k)],m=u.filter(isMastered).length;extra=`<rect class="tmbar" x="${n.x+44}" y="${n.top+n.h-11}" width="${n.w-54}" height="5" rx="2.5"/><rect class="tmbarf" x="${n.x+44}" y="${n.top+n.h-11}" width="${(n.w-54)*m/u.length}" height="5" rx="2.5"/>`}
      nodes+=`<g class="tmn st-${st||'todo'}${n.job?' job':''}${TM.sel===k?' sel':''}${hl&&!hl.has(k)?' dim':''}${up.has(k)?' anc':''}" data-k="${k}" style="--mc:${col}" tabindex="0" role="button">
        <title>${esc(tmName(n))}${n.job?'':' ('+course(n.cid).name+', topic '+n.l.n+')'}</title>
        <rect class="tmr" x="${n.x}" y="${n.top}" width="${n.w}" height="${n.h}" rx="9"/><rect class="tms" x="${n.x}" y="${n.top}" width="6" height="${n.h}" rx="3"/>
        ${n.job?`<text class="tmi" x="${n.x+24}" y="${n.top+n.h/2+8}" text-anchor="middle">${n.job.icon}</text>`:`<text class="tmt" x="${n.x+13}" y="${n.top+12}">${tmTag(n)}${isLearned(n.cid,n.l.n)?' · 📘':''}</text>`}
        ${lines.map((t,i)=>`<text class="tml" x="${n.x+(n.job?44:13)}" y="${n.top+(n.job?(lines.length>1?22:30):26)+i*14}">${esc(t)}</text>`).join('')}
        ${st==='done'?`<text class="tmok" x="${n.x+n.w-8}" y="${n.top+15}" text-anchor="end">✓</text>`:''}${extra}</g>`});
    svg.innerHTML=`<g class="tmes">${e}</g>${nodes}`;svg.classList.toggle('focus',!!TM.sel);
    const tot=G.order.filter(k=>!G.N[k].job),m=tot.filter(isMastered).length;$('.tmcount',o).textContent=`${m} / ${tot.length} mastered`;
  };
  const zoom=z=>{const fit=Math.max(.45,Math.min(1.25,(wrap.clientHeight-8)/G.H));TM.zoom=z===0?fit:Math.max(.35,Math.min(2.2,z));svg.style.width=G.W*TM.zoom+'px';svg.style.height=G.H*TM.zoom+'px'};
  $$('[data-z]',o).forEach(b=>b.onclick=()=>{const d=+b.dataset.z,cx=(wrap.scrollLeft+wrap.clientWidth/2)/TM.zoom,cy=(wrap.scrollTop+wrap.clientHeight/2)/TM.zoom;
    zoom(d?TM.zoom*(d>0?1.2:1/1.2):0);wrap.scrollLeft=cx*TM.zoom-wrap.clientWidth/2;wrap.scrollTop=cy*TM.zoom-wrap.clientHeight/2});
  wrap.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();const b=wrap.getBoundingClientRect(),px=(wrap.scrollLeft+e.clientX-b.left)/TM.zoom,py=(wrap.scrollTop+e.clientY-b.top)/TM.zoom;
    zoom(TM.zoom*(e.deltaY<0?1.1:1/1.1));wrap.scrollLeft=px*TM.zoom-(e.clientX-b.left);wrap.scrollTop=py*TM.zoom-(e.clientY-b.top)},{passive:false});
  // drag the empty space to move around with a mouse (touch screens scroll by themselves)
  let drag=null;wrap.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.target.closest('.tmn'))return;drag={x:e.clientX,y:e.clientY,l:wrap.scrollLeft,t:wrap.scrollTop};wrap.classList.add('drag')});
  const mv=e=>{if(drag){wrap.scrollLeft=drag.l-(e.clientX-drag.x);wrap.scrollTop=drag.t-(e.clientY-drag.y)}},upH=()=>{drag=null;wrap.classList.remove('drag')};
  addEventListener('pointermove',mv);addEventListener('pointerup',upH);
  const show=k=>{const n=G.N[k];if(!n)return;
    const r=n.x*TM.zoom,t=n.top*TM.zoom;if(r<wrap.scrollLeft||r+n.w*TM.zoom>wrap.scrollLeft+wrap.clientWidth)wrap.scrollLeft=r-wrap.clientWidth/3;if(t<wrap.scrollTop||t+n.h*TM.zoom>wrap.scrollTop+wrap.clientHeight)wrap.scrollTop=t-wrap.clientHeight/2};
  const select=k=>{TM.sel=k;draw();side.hidden=!k;if(k){panel(k);show(k)}};
  svg.addEventListener('click',e=>{const g=e.target.closest('.tmn');select(g?g.dataset.k:null)});
  svg.addEventListener('keydown',e=>{const g=e.target.closest('.tmn');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(g.dataset.k)}});
  const chip=k=>{const n=G.N[k];return `<button class="tmchip st-${tmState(G,k)||'todo'}" data-go="${k}" style="--mc:${n.job?'#0f766e':n.m.color}">${n.job?n.job.icon+' ':`<small>${tmTag(n)}</small> `}${esc(tmName(n))}${tmState(G,k)==='done'?' ✓':''}</button>`};
  side.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)select(b.dataset.go)});
  side.addEventListener('focusin',e=>{if(e.target.matches('.tmqs input'))TM.cur=e.target});
  // the keypad buttons must not take the focus away from the answer box
  side.addEventListener('pointerdown',e=>{if(e.target.closest('.tmpad'))e.preventDefault()});

  function panel(k){
    const n=G.N[k];
    if(!n.job&&!canSee(n.cid)){side.innerHTML=`<button class="tmx" aria-label="Close">✕</button><div class="tmtag" style="--mc:${n.m.color}">${course(n.cid).name} · topic ${n.l.n}</div><h3>${esc(n.l.title)}</h3><p class="note">This topic is in ${course(n.cid).name}. You can see where it fits, but its questions are for ${course(n.cid).name} students.</p>`;$('.tmx',side).onclick=()=>select(null);return}
    if(n.job){const up=[...tmUp(G,k)].sort((a,b)=>G.N[a].d-G.N[b].d),m=up.filter(isMastered),next=up.filter(x=>tmState(G,x)==='ready');
      side.innerHTML=`<button class="tmx" aria-label="Close">✕</button><div class="tmjob">${n.job.icon}</div><h3>${esc(n.job.name)}</h3><p>${esc(n.job.text)}</p>
        <div class="lrnbar"><b>${m.length} / ${up.length}</b> topics mastered<div class="progress"><i style="width:${m.length/up.length*100}%"></i></div></div>
        ${next.length?`<h4>Learn next</h4><div class="tmchips">${next.slice(0,6).map(chip).join('')}</div>`:''}
        <h4>The maths for this job</h4><div class="tmchips">${up.map(chip).join('')}</div>`;
      $('.tmx',side).onclick=()=>select(null);return}
    const done=isMastered(k);
    side.innerHTML=`<button class="tmx" aria-label="Close">✕</button><div class="tmtag" style="--mc:${n.m.color}">${course(n.cid).name} · ${esc(n.m.title)} · topic ${n.l.n}</div><h3>${esc(n.l.title)}</h3>
      <div class="tmstat">${done?`<b class="ok">✓ Mastered</b> on ${ST.mastered[k]} · <button class="linkbtn" data-unm>remove</button>`:tmState(G,k)==='ready'?'<b>Ready to learn</b>: the topics before it are mastered.':'<b>Learn the topics before it first</b> (or try anyway).'}</div>
      ${n.deps.length?`<h4>Builds on</h4><div class="tmchips">${n.deps.map(chip).join('')}</div>`:'<p class="note">A starting topic: it needs no other topic.</p>'}
      ${n.kids.length?`<h4>Leads to</h4><div class="tmchips">${n.kids.map(chip).join('')}</div>`:''}
      <h4>Check: one medium and one hard question</h4><div class="tmqs"></div>
      <div class="tmpad">${['7','8','9','−','⌫','4','5','6','/','C','1','2','3','0','.'].map(x=>`<button data-k="${x}">${x}</button>`).join('')}</div>
      <div class="row tmact"><button class="btn" data-chk>Check ✔</button><button class="btn alt" data-new>New questions</button><span class="sp"></span><a class="btn alt" href="#/${n.cid}/l/${n.l.n}/slides" data-open>Open topic →</a></div><div class="tmres"></div>`;
    $('.tmx',side).onclick=()=>select(null);
    const unm=$('[data-unm]',side);if(unm)unm.onclick=()=>{setMastered(k,false);draw();panel(k)};
    $('[data-open]',side).onclick=()=>closeOverlay();
    $('[data-new]',side).onclick=()=>{TM.q=null;questions(k)};
    $('[data-chk]',side).onclick=()=>check(k);
    TM.cur=null;
    $$('.tmpad button',side).forEach(b=>b.onclick=()=>{const i=(TM.cur&&TM.cur.isConnected?TM.cur:null)||$('.tmqs input:not([disabled])',side);if(!i||i.disabled)return;const v=i.value,x=b.dataset.k;
      i.value=x==='⌫'?v.slice(0,-1):x==='C'?'':x==='−'?(v.startsWith('−')?v.slice(1):'−'+v):v+x;i.focus()});
    questions(k);
  }
  // one medium and one hard question, from two different question types of the topic when it has more than one
  function questions(k){
    const n=G.N[k],r=mkR(rndSeed()),sk=r.shuffle(n.l.skills.slice());
    if(!TM.q||TM.q.k!==k){const qs=[];for(const [lv,s] of [[1,sk[0]],[2,sk[1]||sk[0]]]){let p=null;for(let t=0;t<6&&!p;t++){try{p=makeProblem(t<3?s:pick(r,sk),r,lv)}catch(e){}}qs.push(p||makeProblem('intOps',r,lv))}TM.q={k,qs,sel:{}}}
    const box=$('.tmqs',side);
    box.innerHTML=TM.q.qs.map((p,i)=>`<div class="tmq" data-q="${i}"><div class="tmlv ${i?'hard':'med'}">${i?'Hard':'Medium'}</div>${qBody(p)}
      ${p.mc?`<div class="tmopts">${p.choices.map((c,j)=>`<button data-o="${j}">${c}</button>`).join('')}</div>`
        :`<label class="tmin"><span>${p.label&&p.label!=='Answer ='?p.label:'Answer'}</span><input inputmode="none" autocomplete="off" spellcheck="false" aria-label="Answer"><span>${p.unit||''}</span></label>`}<div class="tmsol"></div></div>`).join('');
    $$('.tmq',box).forEach(q=>$$('[data-o]',q).forEach(b=>b.onclick=()=>{if(q.classList.contains('checked'))return;TM.q.sel[q.dataset.q]=+b.dataset.o;$$('[data-o]',q).forEach(x=>x.classList.toggle('on',x===b))}));
    $$('input',box).forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')check(k)});
    $('.tmres',side).innerHTML='';$('[data-chk]',side).disabled=false;
    const f=$('input',box);if(f&&matchMedia('(pointer:fine)').matches)f.focus();
  }
  function check(k){
    const box=$('.tmqs',side),res=TM.q.qs.map((p,i)=>{const q=$(`.tmq[data-q="${i}"]`,box);
      const ok=p.mc?TM.q.sel[i]===p.ans:checkAnswer(p,($('input',q).value||'').replace(/−/g,'-'));
      q.classList.add('checked',ok?'ok':'no');$$('input',q).forEach(x=>x.disabled=true);if(p.mc)$$('[data-o]',q)[p.ans].classList.add('right');
      $('.tmsol',q).innerHTML=ok?'<b class="ok">✓ Correct</b>':`<b class="no">✗ Answer: ${ansText(p)}</b><ol class="sol">${p.steps.map(s=>`<li>${s}</li>`).join('')}</ol>`;return ok});
    $('[data-chk]',side).disabled=true;
    const all=res.every(Boolean);countSolved(k,res.filter(Boolean).length);
    if(all&&!isMastered(k)){setMastered(k,true);draw()}
    $('.tmres',side).innerHTML=all?`<div class="tmwin">🎉 Mastered! ${G.N[k].kids.filter(x=>tmState(G,x)==='ready').length?'New topics are ready to learn.':''}</div>`
      :`<div class="tmno">${res.filter(Boolean).length} of 2 correct. Look at the solution, then try <b>New questions</b>.</div>`;
    if(all)panelStat(k);
  }
  const panelStat=k=>{const s=$('.tmstat',side);if(s)s.innerHTML=`<b class="ok">✓ Mastered</b> on ${ST.mastered[k]}`};
  o.cleanup=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',upH)};
  o.select=select;o.G=G;
  draw();zoom(0);wrap.scrollLeft=0;
  if(TM.sel&&G.N[TM.sel])select(TM.sel);
}
