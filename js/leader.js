/* Class leaderboard (teachers). Each student in the seating plan has a score, kept inside their seat, so it is saved in the
   teacher's account together with the plan (see seats.js) and moves with the student:
     sc: {a: answers, c: correct, p: points, d: day of the last answer, da, dc, dp: the same counts for that day}
   Points for a correct answer: easy 1, medium 2, hard 3; a wrong answer counts as an answer and gives no points.
   Scored: the random problem wheel (first try), the exit ticket (blocks with a name) and the ✓ / ✗ buttons here. */
const LB_PTS=[1,2,3],LB_KEYS=['a','c','p'];
const LB={el:null,cid:'',undo:[],on:null,flash:'',get day(){return localStorage.getItem('maths.lb.view')!=='all'}};
const lbToday=()=>{const d=new Date(),z=v=>String(v).padStart(2,'0');return `${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`};
const lbClean=s=>{if(!s||typeof s!=='object')return null;const n=v=>Math.max(0,Math.round(+v)||0);
  return {a:n(s.a),c:n(s.c),p:n(s.p),d:/^\d{4}-\d\d-\d\d$/.test(s.d)?s.d:'',da:n(s.da),dc:n(s.dc),dp:n(s.dp)}};
// the counts to show: today's, or since the scores were last reset
const lbOf=(s,day)=>{const x=s.sc;return !x||(day&&x.d!==lbToday())?{a:0,c:0,p:0}:day?{a:x.da,c:x.dc,p:x.dp}:{a:x.a,c:x.c,p:x.p}};
const lbFind=(seats,w)=>{const i=seats.findIndex(s=>s&&s.name===w.name&&s.seed===w.seed);return i>=0?i:seats.findIndex(s=>s&&s.name===w.name)};
// one answer by a student of the seating plan; returns the points it gave
function lbScore(cid,who,ok,pts){
  if(!isTeacher()||!who)return 0;const seats=classSeats(cid),i=lbFind(seats,who);if(i<0)return 0;
  const s=seats[i],t=lbToday(),x=s.sc||lbClean({}),got=ok?pts:0;
  LB.undo.push({cid,who:{name:s.name,seed:s.seed},sc:s.sc||null});if(LB.undo.length>30)LB.undo.shift();
  const n={...x};if(n.d!==t){n.d=t;n.da=n.dc=n.dp=0}
  n.a++;n.da++;if(ok){n.c++;n.dc++;n.p+=got;n.dp+=got}
  s.sc=n;LB.flash=ok?s.name:'';seatStore(cid,seats);lbDraw();return got;
}
function lbUndo(){
  const u=LB.undo.pop();if(!u)return;const seats=classSeats(u.cid),i=lbFind(seats,u.who);if(i>=0){if(u.sc)seats[i].sc=u.sc;else delete seats[i].sc;seatStore(u.cid,seats)}lbDraw();
}
// best first: points, then correct answers, then fewer answers; equal results share a place
function lbRank(cid,day){
  const L=classSeats(cid).filter(Boolean).map(s=>({s,...lbOf(s,day)})).sort((x,y)=>y.p-x.p||y.c-x.c||(x.a&&y.a?x.a-y.a:y.a-x.a)||x.s.name.localeCompare(y.s.name));
  L.forEach((r,i)=>{const b=L[i-1];r.n=b&&LB_KEYS.every(k=>b[k]===r[k])?b.n:i+1});return L;
}
const lbMedal=n=>['🥇','🥈','🥉'][n-1]||n;
const lbCid=()=>{if(CUR&&CUR.cid)LB.cid=CUR.cid;if(!COURSE_IDS.includes(LB.cid))LB.cid=localStorage.getItem('maths.lb.cid');if(!COURSE_IDS.includes(LB.cid))LB.cid=COURSE_IDS.find(c=>classCount(c))||COURSE_IDS[0];return LB.cid};
const lbSetCid=c=>{LB.cid=c;localStorage.setItem('maths.lb.cid',c)};
const lbViewBtn=()=>`<button class="lbday" title="Change between today and all lessons">${LB.day?'Today':'All time'} ⇄</button>`;
const lbFlip=()=>{localStorage.setItem('maths.lb.view',LB.day?'all':'day');lbDraw(true)};
function lbDraw(resort){if(LB.el)lbWidgetDraw();if(LB.on)LB.on(resort)}

// ---------- floating top 5 ----------
function leaderWidget(){
  if(LB.el){LB.el.classList.add('nzhi');setTimeout(()=>LB.el&&LB.el.classList.remove('nzhi'),600);return}
  const w=document.createElement('div');w.className='nzw lbw';w.id='leadw';LB.el=w;
  w.innerHTML=`<div class="nzbar" title="Drag to move"><b>🏆 Top 5</b><span class="lbyear"></span><span class="sp"></span><button class="nzmin" title="Smaller / bigger">–</button><button class="nzx" title="Close">✕</button></div>
    <ol class="lbtop"></ol><div class="lbfoot"><span class="lbv"></span><button class="lball">Whole class</button></div>`;
  floatMount(w);w.classList.toggle('nzsmall',!!localStorage.getItem('maths.lb.small'));lbWidgetDraw();lbPlace();floatDrag(w,'maths.lb.pos',lbPlace);
  $('.nzx',w).onclick=leaderClose;$('.lball',w).onclick=()=>leaderboard();
  $('.nzmin',w).onclick=()=>{w.classList.toggle('nzsmall');localStorage.setItem('maths.lb.small',w.classList.contains('nzsmall')?'1':'');lbPlace()};
}
function leaderClose(){if(LB.el)LB.el.remove();LB.el=null}
// starts in the bottom-right corner, above the Next button
const lbPlace=()=>{if(LB.el)floatPlace(LB.el,'maths.lb.pos',{r:24,b:90})};
function lbWidgetDraw(){
  const w=LB.el;if(!isTeacher())return leaderClose();const cid=lbCid(),top=lbRank(cid,LB.day).filter(r=>r.a).slice(0,5),n=classCount(cid);
  $('.lbyear',w).textContent=course(cid).name;$('.lbv',w).innerHTML=lbViewBtn();$('.lbday',w).onclick=lbFlip;
  $('.lbtop',w).innerHTML=top.length?top.map(r=>`<li class="${r.s.name===LB.flash?'lbnew':''}"><span class="lbn">${lbMedal(r.n)}</span>${avHTML(r.s)}<span class="lbname">${esc(r.s.name)}<small>${r.c} / ${r.a} correct</small></span><b class="lbp" title="Points">${r.p}</b></li>`).join('')
    :`<li class="lbnone">${n?`No answers ${LB.day?'today':'yet'}. Spin the wheel or start the exit ticket.`:`Add the class in the 🪑 seating plan first.`}</li>`;
  LB.flash='';lbPlace();
}
// another topic or year was opened, or the window changed
addEventListener('hashchange',()=>setTimeout(()=>LB.el&&lbWidgetDraw(),30));
addEventListener('resize',lbPlace);
document.addEventListener('fullscreenchange',()=>{if(LB.el){floatMount(LB.el);lbPlace()}});

// ---------- whole class ----------
function leaderboard(cid=lbCid()){
  const o=openOverlay('lbov',`<div class="ovbar"><b>🏆 Leaderboard</b><select class="lbsel" aria-label="Year">${COURSE_IDS.map(c=>`<option value="${c}">${course(c).name}</option>`).join('')}</select><span class="lbv"></span><span class="sp"></span><button class="btn alt" data-k="undo">↶ Undo</button><button class="btn alt" data-k="reset">Reset scores</button><button class="btn" data-close>Close ✕</button></div>
    <div class="lbwrap"><table class="lbtab"><thead><tr><th></th><th>Student</th><th>Answers</th><th>Correct</th><th>%</th><th>Points</th><th>Spoken answer</th></tr></thead><tbody></tbody></table>
    <p class="note">A correct answer gives 1 point (easy), 2 (medium) or 3 (hard). The wheel (first try) and the exit ticket add answers by themselves. Use ✓ and ✗ for an answer given aloud: ✓ gives 1 point.</p></div>`);
  let order=null;$('.lbsel',o).value=cid;
  const draw=resort=>{
    const L=lbRank(cid,LB.day);if(resort||!order)order=L.map(r=>r.s.name+r.s.seed);
    // the rows keep their places while answers are added, so the buttons do not move under the finger
    const at=r=>{const i=order.indexOf(r.s.name+r.s.seed);return i<0?99:i};L.sort((a,b)=>at(a)-at(b));
    $('.lbv',o).innerHTML=lbViewBtn();$('.lbday',o).onclick=lbFlip;$('[data-k=undo]',o).disabled=!LB.undo.length;
    $('tbody',o).innerHTML=L.length?L.map((r,i)=>`<tr><td class="lbn">${r.a?lbMedal(r.n):'–'}</td><td><span class="lbst">${avHTML(r.s)}${esc(r.s.name)}</span></td><td>${r.a}</td><td>${r.c}</td><td>${r.a?Math.round(r.c/r.a*100)+'%':'–'}</td><td><b>${r.p}</b></td>
      <td><button class="lbok" data-i="${i}" data-ok="1" aria-label="Correct: ${esc(r.s.name)}">✓</button><button class="lbno" data-i="${i}" aria-label="Wrong: ${esc(r.s.name)}">✗</button></td></tr>`).join(''):`<tr><td colspan="7">No students yet. <button class="linkbtn" data-tool="seat" data-cid="${cid}">🪑 Add the class</button></td></tr>`;
    $$('tbody button[data-i]',o).forEach(b=>b.onclick=()=>lbScore(cid,L[+b.dataset.i].s,!!b.dataset.ok,1));
  };
  $('.lbsel',o).onchange=e=>{cid=e.target.value;lbSetCid(cid);draw(true);if(LB.el)lbWidgetDraw()};
  $('[data-k=undo]',o).onclick=lbUndo;
  $('[data-k=reset]',o).onclick=()=>{if(!confirm(`Set all ${course(cid).name} scores to 0, for today and all time?`))return;const seats=classSeats(cid);seats.forEach(s=>{if(s)delete s.sc});LB.undo=[];seatStore(cid,seats);lbDraw(true)};
  LB.on=draw;o.cleanup=()=>{LB.on=null};draw(true);
}
