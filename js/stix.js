/* Stix, a stick figure in the style of stix (https://github.com/bassimeledath/stix, MIT): its figure geometry
   (hip at 0,0, head r=18, 2.4 px #2a2a2a strokes), its poses, faces and phase timing. stix itself renders GIFs with
   an AI agent; here the same figure is drawn as SVG and moved with CSS keyframes, so it is sharp on a big panel.
   1. "Stix story" slide: every topic has its own story. Stix arrives in one of 6 ways (walk, skateboard, parachute,
      jetpack, detective, cartwheel), finds a question from the topic on the board, thinks in one of 3 ways, gets the
      idea and celebrates in one of 5 ways. A poster with the topic's key word stands in the scene, and the captions
      name the topic and the word. Pause lets the class solve it first.
   2. Science stories on the title slide: Newton's apple, Archimedes' bath, Galileo's tower, young Gauss,
      Pythagoras and Eratosthenes, one after another in random order. */
const STX_POSES={
  stand:[['M 0 -37 L -18 -17 L -20 0','M 0 -37 L 18 -17 L 20 0'],['M 0 0 L -15 35 L -20 53','M 0 0 L 15 35 L 20 53']],
  walkA:[['M 0 -37 L -12 -18 L -5 -5','M 0 -37 L 15 -22 L 22 -12'],['M 0 0 L -18 28 L -22 50','M 0 0 L 12 32 L 8 53']],
  walkB:[['M 0 -37 L 12 -18 L 5 -5','M 0 -37 L -15 -22 L -22 -12'],['M 0 0 L 18 28 L 22 50','M 0 0 L -12 32 L -8 53']],
  point:[['M 0 -37 L -18 -17 L -20 0','M 0 -37 L 30 -25 L 45 -20'],['M 0 0 L -15 35 L -20 53','M 0 0 L 15 35 L 20 53']],
  think:[['M 0 -37 L -18 -17 L -20 0','M 0 -37 L 16 -22 L 8 -43'],['M 0 0 L -15 35 L -20 53','M 0 0 L 15 35 L 20 53']],
  jump:[['M 0 -37 L -24 -52 L -34 -72','M 0 -37 L 24 -52 L 34 -72'],['M 0 0 L -12 15 L -18 10','M 0 0 L 12 15 L 18 10']],
  cheer:[['M 0 -37 L -24 -52 L -34 -72','M 0 -37 L 24 -52 L 34 -72'],['M 0 0 L -15 35 L -20 53','M 0 0 L 15 35 L 20 53']],
  skate:[['M 0 -37 L -22 -30 L -40 -34','M 0 -37 L 22 -30 L 40 -26'],['M 0 0 L -12 28 L -18 53','M 0 0 L 14 26 L 16 53']],
  hang:[['M 0 -37 L -20 -58 L -30 -82','M 0 -37 L 20 -58 L 30 -82'],['M 0 0 L -8 30 L -12 53','M 0 0 L 8 30 L 12 53']],
  star:[['M 0 -37 L -30 -50 L -50 -60','M 0 -37 L 30 -50 L 50 -60'],['M 0 0 L -22 28 L -38 48','M 0 0 L 22 28 L 38 48']],
  hold:[['M 0 -37 L -18 -17 L -20 0','M 0 -37 L 22 -28 L 36 -25'],['M 0 0 L -15 35 L -20 53','M 0 0 L 15 35 L 20 53']],
  drop:[['M 0 -37 L 22 -30 L 44 -34','M 0 -37 L 24 -42 L 44 -50'],['M 0 0 L -15 35 L -20 53','M 0 0 L 15 35 L 20 53']],
  sit:[['M 0 -37 L -16 -18 L -6 -2','M 0 -37 L 16 -18 L 26 -4'],['M 0 0 L 30 -2 L 34 26','M 0 0 L 28 4 L 42 28']],
};
const STX_FACES={
  happy:'<path d="M -8 5 Q 0 15 8 5" class="stxm"/>',
  neutral:'<line x1="-5" y1="5" x2="5" y2="5" class="stxm"/>',
  determined:'<line x1="-9" y1="-6" x2="-3" y2="-7" class="stxm"/><line x1="9" y1="-6" x2="3" y2="-7" class="stxm"/><line x1="-5" y1="5" x2="5" y2="5" class="stxm" stroke-width="2.4"/>',
  surprised:'<line x1="-9" y1="-9" x2="-3" y2="-8" class="stxm"/><line x1="9" y1="-9" x2="3" y2="-8" class="stxm"/><circle cx="0" cy="7" r="4" class="stxm"/>',
  laughing:'<path d="M -10 4 Q 0 18 10 4" class="stxm"/>',
};
function stxFig(pose,face){
  const [arms,legs]=STX_POSES[pose],big=face==='surprised';
  const eyes=face==='laughing'?'<path d="M -8 -3 Q -6 -5 -4 -3" class="stxm" stroke-width="2"/><path d="M 4 -3 Q 6 -5 8 -3" class="stxm" stroke-width="2"/>'
    :`<circle cx="-6" cy="-3" r="${big?2.8:2}" class="stxe"/><circle cx="6" cy="-3" r="${big?2.8:2}" class="stxe"/>`;
  return `<line x1="0" y1="-42" x2="0" y2="0" class="stxb"/><circle cx="0" cy="-60" r="18" class="stxh"/><g transform="translate(0,-60)">${eyes}${STX_FACES[face]}</g>${[...arms,...legs].map(d=>`<path d="${d}" class="stxb"/>`).join('')}`;
}
const stxWalker=face=>`<g class="stxbob"><g class="stxwa">${stxFig('walkA',face)}</g><g class="stxwb">${stxFig('walkB',face)}</g></g>`;
const STX_BULB=`<g class="stxbulb"><circle cx="0" cy="-118" r="14" fill="#f0c040" stroke="#2a2a2a" stroke-width="2.4"/><path d="M -6 -102 L 6 -102 M -5 -97 L 5 -97" class="stxb"/>${[-50,-25,0,25,50].map(a=>`<line x1="0" y1="-140" x2="0" y2="-150" class="stxb" transform="rotate(${a} 0 -118)"/>`).join('')}</g>`;

// a prop on the floor that fits the topic (used when the topic has no key-word picture)
const STX_THEMES={
  stairs:{re:/sequence|nth|term|pattern/,prop:`<g transform="translate(120,355)"><path d="M -60 0 L -60 -18 L -30 -18 L -30 -36 L 0 -36 L 0 -54 L 30 -54 L 30 -72 L 60 -72 L 60 0" class="stxb"/>${[2,5,8,11].map((v,i)=>`<text x="${-45+i*30}" y="${-24-i*18}" class="stxt">${v}</text>`).join('')}<text x="75" y="-80" class="stxt">?</text></g>`,
    end:'Solved! Stix knows exactly where the next step is.'},
  balance:{re:/equation|algebra|expression|formula|inequal|simultaneous|factoris|expand|substitut|linear|brackets|variable/,prop:`<g transform="translate(120,355)"><path d="M -12 0 L 0 -40 L 12 0 Z" class="stxb"/><line x1="-60" y1="-40" x2="60" y2="-40" class="stxb"/><path d="M -70 -40 Q -60 -28 -50 -40 M 50 -40 Q 60 -28 70 -40" class="stxb"/><rect x="-70" y="-64" width="20" height="20" class="stxb"/><text x="-60" y="-49" class="stxt">x</text><text x="60" y="-48" class="stxt">7</text></g>`,
    end:'Solved! The balance stays level and the mystery is gone.'},
  angle:{re:/angle|triangle|polygon|shape|area|perimeter|circle|volume|surface|transform|reflect|rotat|translat|enlarg|pythag|bearing|geometr|construct|congruen|similar|symmetr|prism/,prop:`<g transform="translate(120,355)"><line x1="-60" y1="0" x2="60" y2="0" class="stxb"/><line x1="-60" y1="0" x2="40" y2="-70" class="stxb"/><path d="M -25 0 A 35 35 0 0 0 -31 -20" class="stxb"/><text x="-5" y="-10" class="stxt">?°</text></g>`,
    end:'Solved! The ramp fits perfectly.'},
  dice:{re:/probab|data|statistic|mean|median|mode|range|chart|graph|average|frequency|survey|outcome|chance/,prop:`<g transform="translate(120,355)"><rect x="-58" y="-40" width="40" height="40" rx="6" class="stxb"/><rect x="0" y="-36" width="36" height="36" rx="6" class="stxb" transform="rotate(12 18 -18)"/>${[[-48,-30],[-28,-10],[-38,-20]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" class="stxe"/>`).join('')}${[[10,-26],[26,-10]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" class="stxe" transform="rotate(12 18 -18)"/>`).join('')}</g>`,
    end:'Solved! No homework tonight… just kidding.'},
  pizza:{re:/fraction|decimal|percent|ratio|proportion|number|integer|prime|factor|multiple|power|root|round|money|estimat|order of|place value|standard form|negative/,prop:`<g transform="translate(120,322)"><circle cx="0" cy="0" r="32" fill="#e8a85c" fill-opacity=".35" class="stxb"/><path d="M 0 -32 L 0 32 M -32 0 L 32 0 M -23 -23 L 23 23 M -23 23 L 23 -23" class="stxb"/>${[[-12,-18],[14,-10],[-16,12],[10,18]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5" fill="#e85c5c"/>`).join('')}</g>`,
    end:'Solved! Pizza time.'},
  stars:{re:/./,prop:`<g transform="translate(120,330)"><text x="0" y="0" class="stxt" font-size="56">π</text></g>`,
    end:'Solved! Stix is free again.'},
};
const stxTheme=(cid,l)=>{const m=course(cid).modules[l.week-1],t=`${l.title} ${m.title}`.toLowerCase();return Object.keys(STX_THEMES).find(k=>STX_THEMES[k].re.test(t))};

// how Stix arrives (phase 1), thinks (phase 3) and celebrates (phase 5); w = the key word, t = the topic
const STX_IN=[
  {k:'walk',fig:()=>`<g class="stxin-walk">${stxWalker('happy')}</g>`,say:(t,w,pos)=>pos?`Stix spots a poster about ${w} on the way to class…`:`Stix is on the way to the ${t} lesson…`},
  {k:'skate',fig:()=>`<g class="stxin-skate">${stxFig('skate','happy')}<path d="M -32 56 L 32 56" class="stxb" stroke-width="4"/><circle cx="-20" cy="61" r="4" class="stxb"/><circle cx="20" cy="61" r="4" class="stxb"/></g>`,say:t=>`Stix skates into the “${t}” lesson…`},
  {k:'para',fig:()=>`<g class="stxin-para">${stxFig('hang','happy')}<g class="stxchute"><path d="M -70 -150 Q 0 -230 70 -150 Q 35 -160 0 -150 Q -35 -160 -70 -150 Z" fill="#f2b84b" fill-opacity=".55" class="stxb"/><path d="M -70 -150 L -30 -82 M 0 -150 L -30 -82 M 0 -150 L 30 -82 M 70 -150 L 30 -82" class="stxb" stroke-width="1.4"/></g></g>`,say:t=>`Stix parachutes in: someone needs help with ${t}!`},
  {k:'jet',fig:()=>`<g class="stxin-jet">${stxFig('stand','happy')}<rect x="-20" y="-40" width="12" height="32" rx="4" fill="#cfd8e3" class="stxb"/><path class="stxflame" d="M -19 -6 L -14 18 L -9 -6 Z" fill="#f08a24" stroke="#d9480f" stroke-width="1.5"/></g>`,say:t=>`Jetpack Stix flies in to rescue the ${t} lesson!`},
  {k:'spy',fig:()=>`<g class="stxin-spy"><g class="stxbob">${stxFig('hold','determined')}<circle cx="47" cy="-34" r="11" fill="#bfe3ff" fill-opacity=".5" class="stxb"/><line x1="39" y1="-26" x2="34" y2="-23" class="stxb" stroke-width="3.5"/></g></g>`,say:(t,w)=>`Detective Stix is on the case of the missing ${w}…`},
  {k:'roll',fig:()=>`<g class="stxin-roll"><g class="stxspin">${stxFig('star','laughing')}</g></g>`,say:t=>`Stix cartwheels in, ready for ${t}!`},
];
const STX_THINK=[
  {k:'bubble',fig:()=>`${stxFig('think','determined')}<g class="stxq"><circle cx="30" cy="-92" r="4" class="stxb"/><circle cx="42" cy="-108" r="6" class="stxb"/><text x="40" y="-128" class="stxt" font-size="34">?</text></g>`,
    say:'A note on the board: solve this! Can <b>you</b> solve it before Stix does?',aha:"Wait… I've got it!"},
  {k:'pace',fig:()=>`<g class="stxpace">${stxWalker('determined')}</g><text x="0" y="-100" class="stxt stxhmm" font-size="20">hmm…</text>`,
    say:'Stix paces up and down… Can <b>you</b> get there first?',aha:'Aha!'},
  {k:'ops',fig:()=>`${stxFig('think','determined')}${['+','−','×','÷'].map((s,i)=>`<text x="${-45+i*30}" y="${-112-(i%2)*18}" class="stxt stxop" font-size="30" style="animation-delay:${i*.7}s">${s}</text>`).join('')}`,
    say:'Plus, minus, times or divide? Solve it before Stix does!',aha:'Eureka!'},
];
const STX_OUT=[
  {k:'jump',fig:()=>`<g class="stxjump">${stxFig('jump','laughing')}</g>`,say:(t,w,th,pos)=>pos?`Solved! Stix jumps for joy: ${t}, done.`:th.end},
  {k:'spin',fig:()=>`<g class="stxjump"><g class="stxspin5">${stxFig('star','laughing')}</g></g>`,say:(t,w)=>`Solved! A victory spin for ${w}.`},
  {k:'dance',fig:()=>`<g class="stxdance">${stxWalker('laughing')}</g><text x="40" y="-90" class="stxt stxnote" font-size="30">♪</text><text x="-50" y="-70" class="stxt stxnote" font-size="24" style="animation-delay:.4s">♫</text>`,say:t=>`Solved! Time for the ${t} dance.`},
  {k:'confetti',fig:()=>`<g class="stxjump">${stxFig('jump','laughing')}</g>`,say:()=>'Solved! Confetti for everyone who got it first!',
    scene:()=>`<g class="stxp5">${Array.from({length:26},(_,i)=>`<rect x="${20+((i*137)%860)}" y="${-20-(i*53)%60}" width="10" height="16" rx="2" fill="${TERM_COLORS[i%7]}" class="stxconf" style="animation-delay:${(i%5)*.12}s"/>`).join('')}</g>`},
  {k:'cheer',fig:()=>`${stxFig('cheer','laughing')}${[[-70,-110],[60,-130],[-40,-160],[80,-70]].map(([x,y],i)=>`<text x="${x}" y="${y}" class="stxt stxtw" font-size="28" fill="#f0a020" style="animation-delay:${i*.2}s">★</text>`).join('')}`,say:(t,w)=>`Solved! ${w[0].toUpperCase()+w.slice(1)}: mastered.`},
];
// the topic's number in its course, so neighbouring topics never get the same story
const stxIdx=(cid,l)=>Math.max(0,allLessons(cid).findIndex(x=>x.n===l.n))+(cid==='y10'?7:0);
function stxPlan(cid,l){const n=stxIdx(cid,l);return {i:STX_IN[n%6],t:STX_THINK[Math.floor(n/30)%3],o:STX_OUT[n%5]}}
// the key word of the topic with a picture, shown on a poster
function stxWord(cid,l){
  const ts=typeof termsFor==='function'?termsFor(cid,l):[],t=ts.find(([k,d])=>d[4]&&d[4][0]==='@'&&TVIS[d[4].slice(1)])||ts[0];
  return t?{w:t[1][0],pic:t[1][4]}:{w:l.title.toLowerCase(),pic:null};
}
function stxPoster(kw){
  if(!kw.pic)return '';
  const pic=kw.pic[0]==='@'?termVis(kw.pic).replace('class="tvis"','x="12" y="10" width="206" height="112"')
    :`<text x="115" y="72" class="stxt" font-size="22">${esc(kw.pic.replace(/[[\]]/g,'')).slice(0,22)}</text>`;
  return `<g transform="translate(18,142)" class="stxposter"><path d="M 40 150 L 25 213 M 190 150 L 205 213 M 115 150 L 115 213" class="stxb"/><rect x="0" y="0" width="230" height="152" rx="8" fill="#fff" class="stxb"/>${pic}<text x="115" y="140" class="stxt" font-size="17" fill="#1c7ed6">${esc(kw.w)}</text></g>`;
}
// a question from the topic that fits on the board: no picture needed, not too long, typed answer preferred
function stxProblem(l,seed){
  const r=mkR(seed),skills=l.skills.filter(s=>s!=='REVIEW');let best=null;
  for(let i=0;i<40;i++){let p;try{p=makeProblem(pick(r,skills),r,1)}catch(e){continue}
    const len=stripTags(p.text+p.eq).length,sc=(needsFig(p)?-100:0)-(p.mc?20:0)-Math.max(0,len-110)+Math.min(hardness(p),8);
    if(!best||sc>best.sc)best={p,sc}}
  return best&&best.p;
}
function stixSlide(h,cid,l){
  h.classList.add('fill');const th=STX_THEMES[stxTheme(cid,l)],P=stxPlan(cid,l),kw=stxWord(cid,l),poster=stxPoster(kw);let seed=rndSeed();
  const draw=()=>{
    const p=stxProblem(l,seed),q=p?`<div>${String(p.text).replace(/<svg[\s\S]*?<\/svg>/g,'')}</div>${p.eq?`<div class="stxeq">${p.eq}</div>`:''}${p&&needsFig(p)?`<div class="stxfig">${p.svg}</div>`:''}${p.mc?`<ol class="stxmc">${p.choices.map(c=>`<li>${c}</li>`).join('')}</ol>`:''}`:l.title;
    h.innerHTML=`<div class="stx" data-plan="${P.i.k} ${P.t.k} ${P.o.k}"><div class="stxscene">
      <svg viewBox="0 0 900 400" role="img" aria-label="Stick figure story: Stix solves a ${esc(l.title)} question">
        <rect width="900" height="400" fill="#faf9f6"/><line x1="0" y1="355" x2="900" y2="355" class="stxg"/>
        ${poster||th.prop}
        <g transform="translate(330,295)">
          <g class="stxp1">${P.i.fig()}</g>
          <g class="stxp2">${stxFig('point','neutral')}</g>
          <g class="stxp3">${P.t.fig()}</g>
          <g class="stxp4">${stxFig('stand','surprised')}${STX_BULB}</g>
          <g class="stxp5">${P.o.fig()}</g>
        </g>${P.o.scene?P.o.scene():''}
      </svg>
      <div class="stxboard"><div class="stxq1">${q}</div><div class="stxans">${p?`${/=/.test(ansText(p))?'':'= '}<b>${ansText(p)}</b>`:''}</div></div>
      <div class="stxcap"><span class="stxp1">${esc(P.i.say(l.title,kw.w,!!poster))}</span><span class="stxp23">${P.t.say}</span><span class="stxp4">${P.t.aha}</span><span class="stxp5">${esc(P.o.say(l.title,kw.w,th,!!poster))}</span></div>
    </div><div class="row stxbar"><span class="note">Stix story · ${esc(l.title)}</span><span class="sp"></span><button class="btn alt" data-s="pause">⏸ Pause</button><button class="btn alt" data-s="replay">↻ Replay</button><button class="btn" data-s="new">New question</button></div></div>`;
    const sc=$('.stxscene',h);
    $('[data-s=pause]',h).onclick=e=>{const on=sc.classList.toggle('paused');e.target.textContent=on?'▶ Play':'⏸ Pause'};
    $('[data-s=replay]',h).onclick=draw;$('[data-s=new]',h).onclick=()=>{seed=rndSeed();draw()};
  };
  draw();
}

// ===================== science stories (title slide) =====================
// Each story is about 12 s: three captions, and parts that appear (--at), disappear (--to) or move (sciMove).
const sA=(at,to)=>`data-sci="${to?'off':'on'}" style="--at:${at}s${to?`;--to:${to}s`:''}"`;
const sMove=(at,dur,tx,ty,ease)=>`data-mv style="--at:${at}s;--dur:${dur}s;--tx:${tx}px;--ty:${ty}px${ease?`;--ease:${ease}`:''}"`;
const SCI_STORIES=[
  {k:'newton',name:'Newton and the apple',cap:['1666: Isaac Newton is resting under an apple tree…','Bonk! Why does the apple fall down, and not sideways?','Gravity! The Earth pulls everything towards its centre.'],
    svg:()=>`<rect x="566" y="110" width="22" height="158" fill="#a47148" class="stxb"/><circle cx="590" cy="92" r="78" fill="#7fbf6a" fill-opacity=".55" class="stxb"/><circle cx="522" cy="118" r="46" fill="#7fbf6a" fill-opacity=".55" class="stxb"/>
      ${[[580,60],[640,70],[620,130],[540,140]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8" fill="#e03131"/>`).join('')}
      <g transform="translate(500,240)"><g ${sA(0,4)}>${stxFig('sit','happy')}</g><g ${sA(4)}>${stxFig('sit','surprised')}<g ${sA(4.6)}>${STX_BULB}</g></g></g>
      <g ${sMove(2.2,.7,0,53,'cubic-bezier(.5,0,1,.6)')}><g ${sMove(2.9,1,-90,106,'cubic-bezier(.2,.6,.5,1)')}><circle cx="502" cy="100" r="9" fill="#e03131"/><path d="M 502 91 L 505 84" class="stxb" stroke-width="2"/></g></g>
      <text x="430" y="150" class="stxt" font-size="22" ${sA(2.9,4)}>BONK!</text>
      <g ${sA(8)}><text x="230" y="130" class="stxt" font-size="40" fill="#1c7ed6">gravity ↓</text><text x="230" y="175" class="stxt" font-size="22">9.8 m/s² on Earth</text></g>`},
  {k:'archimedes',name:'Archimedes in the bath',cap:["Archimedes must find out if the king's crown is pure gold…",'He gets into a full bath… and the water spills over!','Eureka! The water pushed out = the volume of his body.'],
    svg:()=>`<rect x="430" y="236" width="200" height="26" fill="#7cc4f0" fill-opacity=".6" ${sA(0,4.2)}/><rect x="430" y="214" width="200" height="48" fill="#7cc4f0" fill-opacity=".6" ${sA(4.2)}/>
      <g transform="translate(120,212)"><g ${sMove(0,3,360,0,'linear')}><g ${sA(0,3)}>${stxWalker('happy')}</g></g></g>
      <g transform="translate(510,250)"><g ${sA(3,4.2)}>${stxFig('sit','happy')}</g><g ${sA(4.2,7.5)}>${stxFig('sit','surprised')}</g></g>
      <path d="M 420 236 L 430 236 L 430 262 Q 530 274 630 262 L 630 236 L 640 236 L 640 270 Q 530 284 420 270 Z" fill="#fff" class="stxb"/><rect x="430" y="262" width="200" height="20" fill="#fff"/><path d="M 420 236 L 420 266 Q 530 290 640 266 L 640 236" class="stxb"/>
      ${[0,1,2,3].map(i=>`<g ${sMove(4.3+i*.25,.8,i%2?30:-30,46,'ease-in')}><circle cx="${i%2?636:424}" cy="222" r="5" fill="#7cc4f0" ${sA(4.3+i*.25,5.4+i*.25)}/></g>`).join('')}
      <g transform="translate(760,212)" ${sA(7.5)}><g class="stxjump2">${stxFig('cheer','laughing')}</g></g>
      <text x="760" y="90" class="stxt" font-size="44" fill="#d9480f" ${sA(7.6)}>EUREKA!</text>`},
  {k:'galileo',name:"Galileo's tower",cap:['Galileo climbs the Leaning Tower of Pisa with a heavy ball and a light ball…','He lets go of both at the same moment…','They land together! Heavy things do not fall faster.'],
    svg:()=>`<g transform="rotate(5 300 268)"><rect x="250" y="110" width="100" height="158" fill="#f4ecd8" class="stxb"/>${[150,190,230].map(y=>`<line x1="250" y1="${y}" x2="350" y2="${y}" class="stxb" stroke-width="1.4"/>`).join('')}${[0,1,2,3].map(i=>`<line x1="${262+i*25}" y1="110" x2="${262+i*25}" y2="268" class="stxb" stroke-width="1" stroke-dasharray="3 5"/>`).join('')}<rect x="244" y="102" width="112" height="10" fill="#f4ecd8" class="stxb"/></g>
      <g transform="translate(340,70) scale(.6)">${stxFig('drop','determined')}</g>
      <g ${sMove(4,1.1,0,196,'cubic-bezier(.45,0,1,.55)')}><circle cx="382" cy="58" r="14" fill="#555" class="stxb"/></g>
      <g ${sMove(4,1.1,0,228,'cubic-bezier(.45,0,1,.55)')}><circle cx="380" cy="34" r="6" fill="#bbb" class="stxb"/></g>
      <g transform="translate(640,212)"><g ${sA(0,5.2)}><g transform="scale(-1,1)">${stxFig('point','neutral')}</g></g><g ${sA(5.2)}>${stxFig('cheer','surprised')}</g></g>
      <text x="420" y="240" class="stxt" font-size="22" ${sA(5.1)}>thud! thud!</text>
      <text x="660" y="90" class="stxt" font-size="30" fill="#1c7ed6" ${sA(7.5)}>same time!</text>`},
  {k:'gauss',name:'Young Gauss',cap:['Carl Gauss, age 9. The teacher says: “Add all the numbers from 1 to 100.”','Gauss pairs them: 1 + 100, 2 + 99, 3 + 98… every pair makes 101.','50 pairs × 101 = 5050. Done in seconds!'],
    svg:()=>`<rect x="330" y="20" width="540" height="200" rx="8" fill="#2f4f3f" stroke="#2a2a2a" stroke-width="3"/>
      <text x="600" y="66" class="stxt sci-chalk" font-size="30">1 + 2 + 3 + … + 100 = ?</text>
      ${['1 + 100 = 101','2 + 99 = 101','3 + 98 = 101'].map((t,i)=>`<text x="600" y="${108+i*32}" class="stxt sci-chalk" font-size="24" ${sA(4+i*.8)}>${t}</text>`).join('')}
      <text x="600" y="204" class="stxt" font-size="32" fill="#ffe066" ${sA(8)}>50 × 101 = 5050</text>
      <g transform="translate(200,212)"><g ${sA(0,4)}>${stxFig('think','determined')}</g><g ${sA(4,8)}>${stxFig('point','neutral')}</g><g ${sA(8)}><g class="stxjump2">${stxFig('jump','laughing')}</g></g></g>`},
  {k:'pythagoras',name:'Pythagoras',cap:['Pythagoras draws a right-angled triangle with short sides 3 and 4…','He draws squares on the short sides: 3² = 9 and 4² = 16.','The square on the longest side: 9 + 16 = 25 = 5²!'],
    svg:()=>{const u=24,A=[560,180],sq=(x,y,n,c)=>Array.from({length:n*n},(_,i)=>`<rect x="${x+(i%n)*u}" y="${y+Math.floor(i/n)*u}" width="${u}" height="${u}" fill="${c}" fill-opacity=".45" stroke="#fff"/>`).join('');
      return `<g ${sA(3.5)}>${sq(A[0]-3*u,A[1]-3*u,3,'#1c7ed6')}<text x="${A[0]-1.5*u}" y="${A[1]-1.5*u+8}" class="stxt" font-size="26">9</text></g>
      <g ${sA(5)}>${sq(A[0],A[1],4,'#2f9e44')}<text x="${A[0]+2*u}" y="${A[1]+2*u+8}" class="stxt" font-size="26">16</text></g>
      <g ${sA(8)}><polygon points="${A[0]},${A[1]-3*u} ${A[0]+4*u},${A[1]} ${A[0]+7*u},${A[1]-4*u} ${A[0]+3*u},${A[1]-7*u}" fill="#e8590c" fill-opacity=".45" class="stxb"/><text x="${A[0]+3.5*u}" y="${A[1]-3.5*u+8}" class="stxt" font-size="30">25</text></g>
      <polygon points="${A[0]},${A[1]} ${A[0]+4*u},${A[1]} ${A[0]},${A[1]-3*u}" fill="#fff" class="stxb" stroke-width="3"/><path d="M ${A[0]} ${A[1]-12} L ${A[0]+12} ${A[1]-12} L ${A[0]+12} ${A[1]}" class="stxb" stroke-width="1.6"/>
      <text x="${A[0]-12}" y="${A[1]-1.5*u+6}" class="stxt" font-size="18" text-anchor="end" ${sA(0,3.5)}>3</text><text x="${A[0]+2*u}" y="${A[1]+22}" class="stxt" font-size="18" ${sA(0,5)}>4</text>
      <text x="200" y="80" class="stxt" font-size="30" fill="#d9480f" ${sA(8.6)}>a² + b² = c²</text>
      <g transform="translate(250,212)"><g ${sA(0,8)}>${stxFig('point','neutral')}</g><g ${sA(8)}><g class="stxjump2">${stxFig('jump','laughing')}</g></g></g>`}},
  {k:'eratosthenes',name:'Eratosthenes measures the Earth',cap:['240 BC: at noon in Syene, a stick makes no shadow at all…','800 km north, in Alexandria, the shadow makes an angle of 7.2°.','7.2° is 1/50 of a full turn, so the Earth is about 50 × 800 km = 40 000 km round!'],
    svg:()=>{const C=[560,760],R=520,pt=(d,r=R)=>{const t=d*Math.PI/180;return [C[0]+r*Math.sin(t),C[1]-r*Math.cos(t)].map(v=>+v.toFixed(1))};
      const [sx,sy]=pt(0),[sx2,sy2]=pt(0,R+56),[ax,ay]=pt(-14),[ax2,ay2]=pt(-14,R+56);
      return `<circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="#d3f0c4" class="stxb"/><circle cx="820" cy="40" r="26" fill="#ffd43b" class="stxb"/>
      ${[380,420,500,560,620,660,700].map(x=>`<line x1="${x}" y1="20" x2="${x}" y2="${x<460?ay2-4:180}" stroke="#f2b84b" stroke-width="2" stroke-dasharray="8 7" ${sA(.5)}/>`).join('')}
      <line x1="${sx}" y1="${sy}" x2="${sx2}" y2="${sy2}" class="stxb" stroke-width="4"/><text x="${sx2+40}" y="${sy2-6}" class="stxt" font-size="18">Syene</text>
      <line x1="${ax}" y1="${ay}" x2="${ax2}" y2="${ay2}" class="stxb" stroke-width="4"/><text x="${ax2-6}" y="${ay2-16}" class="stxt" font-size="18">Alexandria</text>
      <g ${sA(4)}><line x1="${ax2}" y1="${ay2}" x2="${ax2}" y2="${ay+2}" stroke="#d9480f" stroke-width="2" stroke-dasharray="4 4"/><line x1="${ax}" y1="${ay}" x2="${ax2}" y2="${ay+1}" stroke="#555" stroke-width="7" stroke-linecap="round"/>
        <path d="M ${ax2} ${ay2+26} A 26 26 0 0 1 ${(ax2+26*Math.sin(14*Math.PI/180)).toFixed(1)} ${(ay2+26*Math.cos(14*Math.PI/180)).toFixed(1)}" class="stxb" stroke="#d9480f" stroke-width="2"/><text x="${ax2+46}" y="${ay2+38}" class="stxt" font-size="20" fill="#d9480f">7.2°</text></g>
      <text x="${(sx+ax)/2+10}" y="${sy+44}" class="stxt" font-size="18" ${sA(4.6)}>← 800 km →</text>
      <text x="200" y="70" class="stxt" font-size="28" fill="#1c7ed6" ${sA(8.4)}>50 × 800 = 40 000 km</text>
      <g transform="translate(150,212)"><g ${sA(0,8)}>${stxFig('think','determined')}</g><g ${sA(8)}><g class="stxjump2">${stxFig('cheer','laughing')}</g></g></g>`}},
];
const SCI_LEN=12;   // seconds per story
// the stage under the title: a random story, then another, while the slide is shown
function sciStage(box){
  if(REDUCED())return;
  const stage=document.createElement('div');stage.className='sci';box.appendChild(stage);
  let last=-1,timer=0,hidden=localStorage.getItem('maths.tstix')==='0';
  const play=k=>{
    clearTimeout(timer);if(!stage.isConnected)return;
    if(hidden){stage.innerHTML='<button class="sci-show" title="Show Stix science stories">Stix ▸</button>';$('.sci-show',stage).onclick=()=>{hidden=false;localStorage.setItem('maths.tstix','1');play()};return}
    let i=k===undefined?Math.floor(Math.random()*SCI_STORIES.length):k;if(i===last&&k===undefined)i=(i+1)%SCI_STORIES.length;last=i;const s=SCI_STORIES[i];
    stage.innerHTML=`<div class="sciscene" data-k="${s.k}"><svg viewBox="0 0 900 300" role="img" aria-label="Stix acts out: ${esc(s.name)}"><line x1="0" y1="268" x2="900" y2="268" class="stxg"/>${s.svg()}</svg>
      <div class="scicap">${s.cap.map((c,j)=>`<span class="scip${j+1}">${esc(c)}</span>`).join('')}</div>
      <div class="scibar"><b>${esc(s.name)}</b><button class="ghost" data-sci="next" title="Another story">↻</button><button class="ghost" data-sci="hide" title="Hide Stix">✕</button></div></div>`;
    $('[data-sci=next]',stage).onclick=()=>play();
    $('[data-sci=hide]',stage).onclick=()=>{hidden=true;localStorage.setItem('maths.tstix','0');play()};
    timer=setTimeout(()=>{if(stage.isConnected)play()},(SCI_LEN+1.5)*1000);
  };
  stage.play=play;play();return stage;
}
