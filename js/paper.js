/* Paper exams: printable exam sheets (A4) and their answer keys, made from the same question generators as the site.
   Route: #/paper/<id>/<sheet|answers>/<version>. The version number picks the numbers, so a sheet and its answer key
   with the same version always match. Teachers only when accounts are on. Printed to PDF with the browser's Print. */
const PAPER_EXAMS=[
  {id:'y8-number',cid:'y8',mods:[1],title:'Number',n:20,min:45},
  {id:'y8-algebra',cid:'y8',mods:[2],title:'Algebra',n:20,min:45},
  {id:'y8-sequences',cid:'y8',mods:[3],title:'Sequences',n:16,min:40},
  {id:'y10-number-algebra',cid:'y10',mods:[1,2],title:'Number and algebra',n:28,min:60},
];
// questions written for the screen ("click", "drag") are left out, and no question appears twice.
// Hard places get the question that needs the most working out of several tries (hardness() in tools.js). Marks are the
// average (rounded down) of the level (1–3) and the number of working steps (1–3, drawing steps not counted); the
// paper goes from easy to hard.
function paperProblems(def,seed){
  const r=mkR(seed),names=moduleSkills(def.cid,def.mods),order=r.shuffle(names),out=[],seen=new Set();
  const lvs=Array.from({length:def.n},(_,i)=>i<def.n*.3?0:i<def.n*.75?1:2);
  const screen=/click|drag|tap |slider|press |button|on the screen/i;
  const shapes=new Set();
  const want=lv=>lv===2?8:lv===1?3:1;
  for(let i=0;i<def.n;i++){const cands=[];
    for(let t=0;t<60&&cands.length<want(lvs[i]);t++){let p;try{p=makeProblem(order[(i+Math.floor(t/3))%order.length],r,lvs[i])}catch(e){continue}
      const k=stripTags(p.text+' '+(p.eq||'')),sh=shapeOf(p).replace(/[+−-]/g,'±');if(seen.has(k)||screen.test(k)||cands.some(c=>c.k===k))continue;
      // the same question with other numbers only once; multiple choice needs at least 3 options
      if(t<50&&(shapes.has(sh)||(p.mc&&p.choices.length<3)))continue;p.sh=sh;
      // the same question type is used at most 3 times
      if(out.filter(q=>q.skill===p.skill).length>=3&&t<45)continue;p.k=k;p.hard=hardness(p);cands.push(p)}
    if(!cands.length)continue;const typed=cands.filter(p=>!p.mc),pool=lvs[i]&&typed.length?typed:cands,best=lvs[i]===2?pool.reduce((a,b)=>b.hard>a.hard?b:a):pool[0];seen.add(best.k);shapes.add(best.sh);out.push(best)}
  const steps=p=>p.steps.filter(x=>!/plot|draw|join|sketch|ruler|label it/i.test(stripTags(x))).length,work=p=>Math.floor((p.lv+1+Math.max(1,Math.min(3,steps(p))))/2);
  out.forEach(p=>{const w=work(p);p.w=w;
    // choosing an answer is worth less than working it out
    p.mk=Math.min(p.mc?(p.lv===2?2:1):3,w)});
  out.sort((a,b)=>a.mk-b.mk||a.lv-b.lv||steps(a)-steps(b));
  return out;
}
function paperPage(id,kind,ver){
  const def=PAPER_EXAMS.find(d=>d.id===id);setNav('exams');
  if(!def||!isTeacher()){app.innerHTML='<h1>Not found</h1>';return}
  ver=+ver||2026;kind=kind==='answers'?'answers':'sheet';
  const ps=paperProblems(def,ver),total=ps.reduce((s,p)=>s+p.mk,0),yr=course(def.cid).name;
  const mk=p=>{const m=p.mk;return `${m} mark${m>1?'s':''}`};
  const choices=p=>`<ol class="pch">${p.choices.map((c,i)=>`<li><b>${'ABCDEFGH'[i]}</b> ${c}</li>`).join('')}</ol>`;
  const line=p=>`<div class="pline"><span>${p.label&&p.label!=='Answer ='?p.label:'Answer:'}</span><i></i><span>${p.unit||''}</span></div>`;
  const head=`<div class="phead"><div class="ptop"><span>MathQuest · ${yr}</span><span>Version ${ver}</span></div><h1>${yr} · ${def.title} ${kind==='answers'?'— answers':'test'}</h1>
    <div class="pinfo">${ps.length} questions · ${total} marks · ${def.min} minutes</div>`;
  const body=kind==='sheet'?`${head}<div class="pname"><span>Name</span><i></i><span>Class</span><i class="s"></i><span>Date</span><i class="s"></i></div>
      <ul class="pins"><li>Answer <b>all</b> the questions. Show your working in the space under each question.</li><li>For multiple-choice questions, circle the letter of the right answer.</li><li>The marks for each question are shown in brackets.</li></ul></div>
      <ol class="pqs">${ps.map(p=>`<li class="pq lv${p.mk-1}"><span class="pmk">[${mk(p)}]</span><div class="qt">${p.text||''}</div>${p.eq?`<div class="eq">${p.eq}</div>`:''}${needsFig(p)?`<div class="pfig">${p.svg}</div>`:''}
        ${p.mc?choices(p):'<div class="pwork"></div>'+line(p)}</li>`).join('')}</ol><div class="pend">End of test · total ${total} marks</div>`
    :`${head}</div><table class="pkey"><thead><tr><th>Q</th><th>Answer</th><th>Marks</th><th>Working</th></tr></thead><tbody>${ps.map((p,i)=>`<tr><td>${i+1}</td><td><b>${p.mc?'ABCDEFGH'[p.ans]+' · ':''}${ansText(p)}</b></td><td>${p.mk}</td>
      <td><ol class="sol">${p.steps.map(s=>`<li>${s}</li>`).join('')}</ol></td></tr>`).join('')}</tbody></table><p class="pnote">Questions worth 2 or 3 marks: give 1 mark for correct working when the final answer is wrong.</p>`;
  document.body.classList.add('paperview');document.title=`${yr} ${def.title} ${kind==='answers'?'answers':'test'} v${ver}`;
  app.innerHTML=`<div class="pbar"><a class="btn alt" href="#/exams">← Exams</a><a class="btn alt" href="#/paper/${id}/${kind==='sheet'?'answers':'sheet'}/${ver}">${kind==='sheet'?'Answer key':'Exam sheet'}</a>
    <a class="btn alt" href="#/paper/${id}/${kind}/${Math.floor(1000+Math.random()*9000)}">New version</a><span class="sp"></span><span class="note">Version ${ver}: the sheet and the answer key with the same version match.</span><button class="btn" onclick="print()">🖨 Print or save as PDF</button></div>
    <div class="paper ${kind}">${body}</div>`;
}
