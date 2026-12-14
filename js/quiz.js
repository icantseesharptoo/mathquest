/* 📝 Quiz slide: a short written quiz on the whole screen. 5 questions (2 easy, 2 medium, 1 hard) from the topic,
   each with 6 answers A–F, and a ★ A* challenge (olympiad style) for those who finish early. A 10-minute timer
   (Start), then the answers are shown. Students circle the letters on the A4 answer sheet (print/quiz_answer_sheet.pdf). */
const QZ_MIN=10,QZ_LET='ABCDEF';
const QZ_GRADES=[['5','A'],['4','B'],['3','C'],['2','D'],['1','E'],['0','U']];
const qzToday=()=>new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});

// ---------- ★ A* challenge: olympiad-style questions by strand; every answer is worked out here ----------
const qzG=(a,b)=>b?qzG(b,a%b):Math.abs(a);
const qzFr=(n,d)=>{const g=qzG(n,d);return d/g===1?String(n/g):`${n/g}/${d/g}`};
const qzVal=s=>{s=String(s).replace(/−/g,'-');if(/^-?\d+\/\d+$/.test(s)){const [a,b]=s.split('/');return a/b}return parseFloat(s)};
const qzC=(n,k)=>{let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return Math.round(r)};
const QZ_STAR={
  number:[
    r=>{const n=r.int(21,99);return {text:`What is the last digit of 7<sup>${n}</sup>?`,ans:[1,7,9,3][n%4],wrong:[0,1,2,3,4,5,6,7,8,9]}},
    r=>{const [a,b]=r.pick([[3,5],[2,7],[4,9],[5,6]]),N=r.int(10,30)*10,f=x=>Math.floor(N/x),ans=f(a)+f(b)-f(a*b);
      return {text:`How many of the whole numbers from 1 to ${N} are divisible by ${a} or by ${b} (or by both)?`,ans,wrong:[f(a)+f(b),f(a)+f(b)-2*f(a*b),ans+1,ans-1,N-ans,f(a*b)]}},
    r=>{const n=r.int(26,99),ans=Math.floor(n/5)+Math.floor(n/25);
      return {text:`${n}! means 1 × 2 × 3 × … × ${n}. How many zeros are there at the end of ${n}!?`,ans,wrong:[Math.floor(n/5),Math.floor(n/10),ans+1,ans-1,Math.floor(n/5)+Math.floor(n/10),ans+2]}},
    r=>{const n=r.int(12,40),k=r.int(2,9),ans=9*(n-1)+10-k;
      return {text:`What is the sum of the digits of 10<sup>${n}</sup> − ${k}?`,ans,wrong:[9*n,9*(n-1),9*n-k,ans+9,ans-9,9*(n-1)+k]}},
    r=>{const [d,ans,w]=r.pick([[6,12,[18,20,28,32,36]],[8,24,[30,40,42,54,128]],[10,48,[80,96,112,162,512]],[12,60,[72,84,90,96,2048]]]);
      return {text:`What is the smallest whole number that has exactly ${d} factors?`,ans,wrong:w}},
  ],
  algebra:[
    r=>{const k=r.int(3,9);return {text:`If x + <span class="frac"><span>1</span><span>x</span></span> = ${k}, what is the value of x² + <span class="frac"><span>1</span><span>x²</span></span>?`,ans:k*k-2,wrong:[k*k,k*k+2,2*k,k*k-1,k*k-4]}},
    r=>{const s=r.int(6,12),p=r.int(2,Math.floor(s*s/4)),ans=s*s-2*p;
      return {text:`a + b = ${s} and ab = ${p}. What is the value of a² + b²?`,ans,wrong:[s*s-p,s*s+2*p,s*s,2*p,s*s-4*p,ans+2]}},
    r=>{const m=r.int(1500,2999);return {text:`Work out ${m}² − ${m-1}² without a calculator.`,ans:2*m-1,wrong:[1,2*m,2*m+1,m,2*m-2,4*m-1]}},
    r=>{const n=r.int(15,45);return {text:`What is 1 + 3 + 5 + 7 + … + ${2*n-1}, the sum of all the odd numbers from 1 to ${2*n-1}?`,ans:n*n,wrong:[n*(n+1),n*n-1,(n+1)*(n+1),n*(2*n-1),(2*n-1)*(2*n-1)]}},
    r=>{const m=r.int(20,80);return {text:`Five consecutive whole numbers add up to ${5*m}. What is the largest of them?`,ans:m+2,wrong:[m,m+4,m+1,m-2,m+5]}},
    r=>{const x=r.int(2,9),y=r.int(2,9);return {text:`3x + 2y = ${3*x+2*y} and 2x + 3y = ${2*x+3*y}. What is x + y?`,ans:x+y,wrong:[x*y,x+y+1,x+y-1,Math.abs(x-y)||x+y+2,(3*x+2*y)-(2*x+3*y)||x+y+3,2*(x+y)]}},
  ],
  geometry:[
    r=>{const n=r.int(7,20);return {text:`How many diagonals does a polygon with ${n} sides have?`,ans:n*(n-3)/2,wrong:[n*(n-3),n*(n-1)/2,n*(n-2)/2,n*(n-3)/2+n,n*n]}},
    r=>{const h=r.int(1,11),m=r.pick([10,20,25,35,40,50]),a=Math.abs(30*h-5.5*m),ans=Math.min(a,360-a),b=Math.abs(30*h-6*m);
      return {text:`What is the smaller angle between the hour hand and the minute hand of a clock at ${h}:${String(m).padStart(2,'0')}?`,ans,unit:'°',wrong:[Math.min(b,360-b),ans+15,ans-15,360-ans,ans+5,ans-5]}},
    r=>{const n=r.int(4,8),ans=n*(n+1)*(2*n+1)/6;return {text:`How many squares of all sizes can you find on a ${n} × ${n} grid of squares?`,ans,wrong:[n*n,n*n+(n-1)*(n-1),2*n*n,ans-1,ans-n*n,n*(n+1)/2]}},
    r=>{const n=r.int(4,10);return {text:`A ${n} × ${n} × ${n} cube is painted on the outside and cut into ${n**3} small cubes. How many small cubes have exactly two painted faces?`,ans:12*(n-2),wrong:[8,6*(n-2)**2,(n-2)**3,12*n,12*(n-1),24*(n-2)]}},
    r=>{const [a,b,c]=r.pick([[6,8,10],[9,12,15],[12,16,20],[15,20,25],[7,24,25],[18,24,30]]),ans=a*b/c;
      return {text:`A right-angled triangle has shorter sides ${a} cm and ${b} cm. How long is the height from the right angle to the longest side?`,ans,unit:' cm',wrong:[(a+b)/2,c/2,a*b/2,a,b,c-ans]}},
  ],
  ratio:[
    r=>{const [a,b,ans]=r.pick([[3,6,2],[4,12,3],[6,12,4],[10,15,6],[12,24,8],[20,30,12]]);
      return {text:`One tap fills a bath in ${a} minutes and another in ${b} minutes. How many minutes do they take together?`,ans,wrong:[(a+b)/2,a+b,b-a,ans+1,(a+b)/4,ans-1]}},
    r=>{const p=r.pick([10,20,25,30,40,50]);return {text:`A price goes up by ${p}% and then the new price goes down by ${p}%. By what percentage is the final price lower than the first price?`,ans:p*p/100,unit:'%',wrong:[0,p,p/2,2*p,p*p/50,p/10]}},
    r=>{const [u,v,ans]=r.pick([[30,60,40],[40,60,48],[20,30,24],[60,90,72],[40,120,60],[12,24,16]]);
      return {text:`A cyclist goes to a town at ${u} km/h and comes back the same way at ${v} km/h. What is the average speed for the whole trip?`,ans,unit:' km/h',wrong:[(u+v)/2,ans+5,ans-4,v-u,u*v/(u+v),ans+2]}},
    r=>{let k,t,c,d;do{k=r.int(3,8);t=r.int(2,10);const g=qzG(3*k+t,5*k+t);c=(3*k+t)/g;d=(5*k+t)/g}while(c===3&&d===5);
      return {text:`Ali's and Bea's ages are in the ratio 3 : 5. In ${t} years' time they will be in the ratio ${c} : ${d}. What is the sum of their ages now?`,ans:8*k,wrong:[8*k+2*t,8,8*k+t,c+d,8*k-t,16*k]}},
    r=>{let a,b,p,q,ans;do{a=r.pick([2,3,4,6]);b=r.pick([2,3,4,6]);p=5*r.int(1,8);q=5*r.int(1,8);ans=(a*p+b*q)/(a+b)}while(p===q||!Number.isInteger(ans));
      return {text:`${a} litres of a ${p}% juice drink are mixed with ${b} litres of a ${q}% juice drink. What percentage of the mixture is juice?`,ans,unit:'%',wrong:[(p+q)/2,p+q,ans+5,ans-5,Math.abs(p-q),ans+1]}},
  ],
  stats:[
    r=>{let s;do{s=r.int(3,11)}while(s===7);const n=6-Math.abs(7-s);
      return {text:`Two fair dice are rolled. What is the probability that the total is ${s}?`,ansStr:qzFr(n,36),wrong:[qzFr(n+1,36),qzFr(n-1,36)||'1/18',qzFr(s,36),'1/11',qzFr(1,s),qzFr(n,12)]}},
    r=>{const n=r.int(4,12),m=r.int(10,40);return {text:`The mean of ${n} numbers is ${m}. One more number is added and the mean goes up to ${m+1}. What number was added?`,ans:m+n+1,wrong:[m+1,m+n,m+n+2,m+2,(n+1)*(m+1)]}},
    r=>{const k=r.pick([2,3]);return k===2?{text:'A fair dice is rolled twice. What is the probability of getting at least one six?',ansStr:'11/36',wrong:['1/3','1/36','25/36','5/18','11/12']}
      :{text:'A fair dice is rolled three times. What is the probability of getting at least one six?',ansStr:'91/216',wrong:['1/2','125/216','1/216','5/12','3/216']}},
    r=>{let m,m2,x;do{m=r.int(10,30);m2=m+r.pick([-5,-4,-3,-2,-1,1,2,3,4,5]);x=5*m-4*m2}while(x<=0);
      return {text:`The mean of five numbers is ${m}. One number is taken away and the mean of the other four is ${m2}. Which number was taken away?`,ans:x,wrong:[m,m2,Math.abs(5*(m-m2)),x+4,x-4>0?x-4:x+8,x+5]}},
    r=>{const k=r.pick([3,4,5]),j=r.int(1,k-1);
      return {text:`${k} fair coins are thrown. What is the probability of getting exactly ${j} head${j>1?'s':''}?`,ansStr:qzFr(qzC(k,j),2**k),wrong:[qzFr(j,k),qzFr(1,2**k),'1/2',qzFr(j,2**k),qzFr(qzC(k,j),2**(k+1)),qzFr(1,k)]}},
  ],
};
// which strand a topic belongs to (most of its question types)
function qzStrand(l){
  const T=[['stats',/average|Mean|mean|quartile|boxplot|stemLeaf|pie|barRead|timeSeries|sampl|collect|prob|Prob|y8_avg|freq|hist|relFreq|sampleSpace|twoWay|tree|y8_compare/],
    ['ratio',/perc|Perc|multiplier|compound|Interest|ratio|Ratio|proportion|inverseProp|recipe|speed|milesKm|conversion|bestBuy|units|time|bounds|fillBottle|y8_scale|mapScale/],
    ['algebra',/substitute|Expr|expand|factorise|linear|inequal|ineq|rearrange|seq|func|line|Line|gradient|simult|quad(Solve|Factor|Formula)|completeSq|algFrac|linProg|region|formula|coverUp|sketch|wordE|algTerms|algRules|nth|curve|intersect|roots|mk_like|mk_bracket|mk_subject|mk_eqFrac|midpoint|indexSolve/],
    ['geometry',/angle|Angle|VO|exterior|polygon|circle|bearing|scaleDraw|area|lShape|hectares|prism|surface|solid|shape|symmetry|pythag|trig|sine|cosine|similar|congruent|construct|translate|reflect|rotate|enlarge|parallel|tri|quadProps|cuboid|net|vol|transform|sector/]];
  const n={number:0,algebra:0,geometry:0,ratio:0,stats:0};
  for(const s of l.skills){const m=T.find(([,re])=>re.test(s));n[m?m[0]:'number']++}
  const best=Math.max(...Object.values(n)),top=Object.keys(n).filter(k=>n[k]===best);
  return top[Math.floor(Math.random()*top.length)];
}
// 6 answers A–F: the right one and 5 different wrong ones
function qzSix(q,r){
  const show=v=>typeof v==='string'?v:fmtNum(Math.round(v*1000)/1000).replace(/^-/,'−');
  const right=q.ansStr||show(q.ans),rv=qzVal(right),seen=new Set([rv]),w=[];
  for(const x of r.shuffle(q.wrong||[])){const s=show(x),v=qzVal(s);if(!Number.isFinite(v)||(rv>=0&&v<0)||[...seen].some(y=>Math.abs(y-v)<1e-9))continue;seen.add(v);w.push(s);if(w.length===5)break}
  for(let j=1;w.length<5;j++){const v=Number.isInteger(rv)?rv+j*3:Math.round((rv+j*.7)*100)/100;if(![...seen].some(y=>Math.abs(y-v)<1e-9)){seen.add(v);w.push(show(v))}}
  const o=r.shuffle([right,...w]),u=q.unit||'';return {list:o.map(s=>s+u),ok:o.indexOf(right)};
}
function qzStar(l,r){const s=qzStrand(l),q=r.pick(QZ_STAR[s])(r);return Object.assign(q,{strand:s},qzSix(q,r))}

// ---------- the 5 questions: 2 easy, 2 medium, 1 hard, from different question types where possible ----------
function qzQuestions(cid,l,r){
  const out=[],used=new Set(),usedSk=new Set(),skills=l.skills;
  for(const lv of [0,0,1,1,2]){
    let best=null;
    for(let t=0;t<80;t++){
      const fresh=skills.filter(s=>!usedSk.has(s)),sk=t<40&&fresh.length?r.pick(fresh):r.pick(skills);let p;
      try{p=makeProblem(sk,r,lv)}catch(e){continue}
      const k=p.text+p.eq+(p.svg||"")+(p.ansStr||p.ans);if(used.has(k))continue;
      if(!p.mc||p.choices.length>=6){best=p;break}
      if(!best)best=p;                                    // only if nothing with 6 answers turns up
    }
    if(!best)continue;
    used.add(best.text+best.eq+(best.svg||"")+(best.ansStr||best.ans));usedSk.add(best.skill);
    out.push(Object.assign(best,{opts:nOptions(best,r,6)}));
  }
  return out;
}

// ---------- the slide ----------
function quizSlide(h,cid,l){
  h.innerHTML=`<div class="big">📝 Quiz: ${QZ_MIN} minutes</div>
    <p class="qzintro">5 questions on <b>${esc(l.title)}</b>: 2 easy, 2 medium and 1 hard. Each has 6 answers, <b>A to F</b>: circle one letter for each question on your answer sheet.
      Finished early? Try the <b>★ A* challenge</b>.</p>
    <table class="qzgrades"><tr><th>Correct</th>${QZ_GRADES.map(([n])=>`<td>${n}</td>`).join('')}<td>5 + ★</td></tr><tr><th>Grade</th>${QZ_GRADES.map(([,g])=>`<td><b>${g}</b></td>`).join('')}<td><b>A*</b></td></tr></table>
    <p class="row" style="gap:.6rem;justify-content:center"><button class="btn qzgo">▶ Open the quiz (full screen)</button><a class="btn alt" href="print/quiz_answer_sheet.pdf" target="_blank" rel="noopener">🖨 Answer sheet (A4, PDF)</a></p>`;
  $('.qzgo',h).onclick=()=>quizOpen(cid,l);
}

// ---------- the quiz on the whole screen ----------
function quizOpen(cid,l){
  let r,qs,star,left=QZ_MIN*60*1000,end=0,tick=null,shown=false;
  const o=openOverlay('qzov',`<div class="ovbar qzbar"><b>📝 Quiz: ${esc(l.title)}</b><span class="qzdate">${qzToday()}</span><span class="sp"></span>
      <span class="qztime" aria-live="off">${QZ_MIN}:00</span><button class="btn qzstart">▶ Start</button><button class="btn alt qzshow">Show answers</button><button class="btn alt qznew">New quiz</button><button class="btn alt" data-close>Close ✕</button></div>
    <div class="qzbody"></div><div class="qzkey" hidden></div>`);
  const fmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
  const tBox=$('.qztime',o),sBtn=$('.qzstart',o);
  const showTime=()=>{const ms=end?end-Date.now():left;tBox.textContent=fmt(ms);tBox.classList.toggle('low',ms<=60000);if(end&&ms<=0){stop();left=0;tBox.textContent='0:00';try{ltEndSound()}catch(e){}reveal()}};
  const stop=()=>{if(tick){clearInterval(tick);tick=null}if(end){left=Math.max(0,end-Date.now());end=0}sBtn.textContent=left>0?'▶ Start':'▶ Start';};
  sBtn.onclick=()=>{if(end){stop();sBtn.textContent='▶ Go on';return}if(left<=0)return;end=Date.now()+left;sBtn.textContent='⏸ Pause';tick=setInterval(showTime,250);showTime()};
  const card=(p,i,opts,extra)=>`<div class="qzq${extra?' star':''}"><div class="qzh"><b>${extra?'★':i+1}</b><span class="lv">${extra?'A* challenge':p.level}</span></div>
      <div class="qzt">${extra?`<div class="qt">${p.text}</div>`:qBody(p)}</div>
      <ol class="qzo">${opts.list.map((c,k)=>`<li data-k="${k}"><b>${QZ_LET[k]}</b><span>${c}</span></li>`).join('')}</ol></div>`;
  function build(){
    stop();left=QZ_MIN*60*1000;shown=false;showTime();sBtn.disabled=false;sBtn.textContent='▶ Start';
    r=mkR(rndSeed());qs=qzQuestions(cid,l,r);star=qzStar(l,r);
    $('.qzbody',o).innerHTML=qs.map((p,i)=>card(p,i,p.opts)).join('')+card(star,0,star,true);
    $('.qzkey',o).hidden=true;
  }
  function reveal(){
    if(shown)return;shown=true;stop();sBtn.disabled=true;
    $$('.qzq',o).forEach((c,i)=>{const ok=i<qs.length?qs[i].opts.ok:star.ok,li=$$('.qzo li',c)[ok];if(li)li.classList.add('right')});
    const k=$('.qzkey',o);k.hidden=false;
    k.innerHTML=`<b>Answers:</b> ${qs.map((p,i)=>`<span>${i+1}&nbsp;${QZ_LET[p.opts.ok]}</span>`).join('')}<span class="st">★&nbsp;${QZ_LET[star.ok]}</span>
      <span class="sp"></span><b>Grades:</b> ${QZ_GRADES.map(([n,g])=>`<span>${n}&nbsp;→&nbsp;${g}</span>`).join('')}<span class="st">5&nbsp;+&nbsp;★&nbsp;→&nbsp;A*</span>`;
  }
  $('.qzshow',o).onclick=()=>{if(end&&!confirm('The timer is still running. Show the answers now?'))return;reveal()};
  $('.qznew',o).onclick=build;
  o.cleanup=()=>{stop();if(document.fullscreenElement===o)document.exitFullscreen().catch(()=>{})};
  build();
  if(!document.fullscreenElement&&o.requestFullscreen)o.requestFullscreen().catch(()=>{});
  window.QUIZ={o,qs:()=>qs,star:()=>star,reveal,build,time:()=>tBox.textContent};
  return o;
}
