/* "Stix story" slide: a short stick-figure story about the topic, in the style of stix
   (https://github.com/bassimeledath/stix, MIT): its figure geometry (hip at 0,0, head r=18, 2.4 px #2a2a2a strokes),
   its poses, faces and phase timing. stix itself renders GIFs with an AI agent; here the same figure is drawn as SVG
   and moved with CSS keyframes, so it is sharp on a big panel and needs no files.
   Story: Stix walks in past a prop that fits the topic, finds a question from this topic on the board, thinks
   (the class can solve it first: Pause), gets the idea, and jumps for joy when the answer appears. */
const STX_POSES={
  stand:[['M 0 -37 L -18 -17 L -20 0','M 0 -37 L 18 -17 L 20 0'],['M 0 0 L -15 35 L -20 53','M 0 0 L 15 35 L 20 53']],
  walkA:[['M 0 -37 L -12 -18 L -5 -5','M 0 -37 L 15 -22 L 22 -12'],['M 0 0 L -18 28 L -22 50','M 0 0 L 12 32 L 8 53']],
  walkB:[['M 0 -37 L 12 -18 L 5 -5','M 0 -37 L -15 -22 L -22 -12'],['M 0 0 L 18 28 L 22 50','M 0 0 L -12 32 L -8 53']],
  point:[['M 0 -37 L -18 -17 L -20 0','M 0 -37 L 30 -25 L 45 -20'],['M 0 0 L -15 35 L -20 53','M 0 0 L 15 35 L 20 53']],
  think:[['M 0 -37 L -18 -17 L -20 0','M 0 -37 L 16 -22 L 8 -43'],['M 0 0 L -15 35 L -20 53','M 0 0 L 15 35 L 20 53']],
  jump:[['M 0 -37 L -24 -52 L -34 -72','M 0 -37 L 24 -52 L 34 -72'],['M 0 0 L -12 15 L -18 10','M 0 0 L 12 15 L 18 10']],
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
// a prop on the floor that fits the topic, and the story lines
const STX_THEMES={
  stairs:{re:/sequence|nth|term|pattern/,prop:`<g transform="translate(120,355)"><path d="M -60 0 L -60 -18 L -30 -18 L -30 -36 L 0 -36 L 0 -54 L 30 -54 L 30 -72 L 60 -72 L 60 0" class="stxb"/>${[2,5,8,11].map((v,i)=>`<text x="${-45+i*30}" y="${-24-i*18}" class="stxt">${v}</text>`).join('')}<text x="75" y="-80" class="stxt">?</text></g>`,
    intro:'Stix finds a magic staircase: every step follows a rule…',end:'Solved! Stix knows exactly where the next step is.'},
  balance:{re:/equation|algebra|expression|formula|inequal|simultaneous|factoris|expand|substitut|linear|brackets|variable/,prop:`<g transform="translate(120,355)"><path d="M -12 0 L 0 -40 L 12 0 Z" class="stxb"/><line x1="-60" y1="-40" x2="60" y2="-40" class="stxb"/><path d="M -70 -40 Q -60 -28 -50 -40 M 50 -40 Q 60 -28 70 -40" class="stxb"/><rect x="-70" y="-64" width="20" height="20" class="stxb"/><text x="-60" y="-49" class="stxt">x</text><text x="60" y="-48" class="stxt">7</text></g>`,
    intro:'Stix finds a balance with a mystery box called x…',end:'Solved! The balance stays level and the mystery is gone.'},
  angle:{re:/angle|triangle|polygon|shape|area|perimeter|circle|volume|surface|transform|reflect|rotat|translat|enlarg|pythag|bearing|geometr|construct|congruen|similar|symmetr|prism/,prop:`<g transform="translate(120,355)"><line x1="-60" y1="0" x2="60" y2="0" class="stxb"/><line x1="-60" y1="0" x2="40" y2="-70" class="stxb"/><path d="M -25 0 A 35 35 0 0 0 -31 -20" class="stxb"/><text x="-5" y="-10" class="stxt">?°</text></g>`,
    intro:'Stix is building a ramp, but the plan has a gap…',end:'Solved! The ramp fits perfectly.'},
  dice:{re:/probab|data|statistic|mean|median|mode|range|chart|graph|average|frequency|survey|outcome|chance/,prop:`<g transform="translate(120,355)"><rect x="-58" y="-40" width="40" height="40" rx="6" class="stxb"/><rect x="0" y="-36" width="36" height="36" rx="6" class="stxb" transform="rotate(12 18 -18)"/>${[[-48,-30],[-28,-10],[-38,-20]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" class="stxe"/>`).join('')}${[[10,-26],[26,-10]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" class="stxe" transform="rotate(12 18 -18)"/>`).join('')}</g>`,
    intro:'Stix rolls two dice to choose tonight\'s homework…',end:'Solved! No homework tonight… just kidding.'},
  pizza:{re:/fraction|decimal|percent|ratio|proportion|number|integer|prime|factor|multiple|power|root|round|money|estimat|order of|place value|standard form|negative/,prop:`<g transform="translate(120,322)"><circle cx="0" cy="0" r="32" fill="#e8a85c" fill-opacity=".35" class="stxb"/><path d="M 0 -32 L 0 32 M -32 0 L 32 0 M -23 -23 L 23 23 M -23 23 L 23 -23" class="stxb"/>${[[-12,-18],[14,-10],[-16,12],[10,18]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5" fill="#e85c5c"/>`).join('')}</g>`,
    intro:'Stix finds a pizza in the staff room 🍕',end:'Solved! Pizza time.'},
  stars:{re:/./,prop:`<g transform="translate(120,330)"><text x="0" y="0" class="stxt" font-size="56">π</text></g>`,
    intro:'Stix wakes up inside a maths puzzle…',end:'Solved! Stix is free again.'},
};
const stxTheme=(cid,l)=>{const m=course(cid).modules[l.week-1],t=`${l.title} ${m.title}`.toLowerCase();return Object.keys(STX_THEMES).find(k=>STX_THEMES[k].re.test(t))};
// a question from the topic that fits on the board: no picture needed, not too long, typed answer preferred
function stxProblem(l,seed){
  const r=mkR(seed),skills=l.skills.filter(s=>s!=='REVIEW');let best=null;
  for(let i=0;i<40;i++){let p;try{p=makeProblem(pick(r,skills),r,1)}catch(e){continue}
    const len=stripTags(p.text+p.eq).length,sc=(needsFig(p)?-100:0)-(p.mc?20:0)-Math.max(0,len-110)+Math.min(hardness(p),8);
    if(!best||sc>best.sc)best={p,sc}}
  return best&&best.p;
}
function stixSlide(h,cid,l){
  h.classList.add('fill');const th=STX_THEMES[stxTheme(cid,l)];let seed=rndSeed();
  const draw=()=>{
    const p=stxProblem(l,seed),q=p?`<div>${String(p.text).replace(/<svg[\s\S]*?<\/svg>/g,'')}</div>${p.eq?`<div class="stxeq">${p.eq}</div>`:''}${p&&needsFig(p)?`<div class="stxfig">${p.svg}</div>`:''}${p.mc?`<ol class="stxmc">${p.choices.map(c=>`<li>${c}</li>`).join('')}</ol>`:''}`:l.title;
    h.innerHTML=`<div class="stx"><div class="stxscene">
      <svg viewBox="0 0 900 400" role="img" aria-label="Stick figure story: Stix solves a ${esc(l.title)} question">
        <rect width="900" height="400" fill="#faf9f6"/><line x1="0" y1="355" x2="900" y2="355" class="stxg"/>
        ${th.prop}
        <g transform="translate(330,295)">
          <g class="stxp1 stxwalk"><g class="stxbob"><g class="stxwa">${stxFig('walkA','happy')}</g><g class="stxwb">${stxFig('walkB','happy')}</g></g></g>
          <g class="stxp2">${stxFig('point','neutral')}</g>
          <g class="stxp3">${stxFig('think','determined')}<g class="stxq"><circle cx="30" cy="-92" r="4" class="stxb"/><circle cx="42" cy="-108" r="6" class="stxb"/><text x="40" y="-128" class="stxt" font-size="34">?</text></g></g>
          <g class="stxp4">${stxFig('stand','surprised')}<g class="stxbulb"><circle cx="0" cy="-118" r="14" fill="#f0c040" stroke="#2a2a2a" stroke-width="2.4"/><path d="M -6 -102 L 6 -102 M -5 -97 L 5 -97" class="stxb"/>${[-50,-25,0,25,50].map(a=>`<line x1="0" y1="-140" x2="0" y2="-150" class="stxb" transform="rotate(${a} 0 -118)"/>`).join('')}</g></g>
          <g class="stxp5"><g class="stxjump">${stxFig('jump','laughing')}</g></g>
        </g>
      </svg>
      <div class="stxboard"><div class="stxq1">${q}</div><div class="stxans">${p?`${/=/.test(ansText(p))?'':'= '}<b>${ansText(p)}</b>`:''}</div></div>
      <div class="stxcap"><span class="stxp1">${esc(th.intro)}</span><span class="stxp23">A note on the board: solve this! Can <b>you</b> solve it before Stix does?</span><span class="stxp4">Wait… I've got it!</span><span class="stxp5">${esc(th.end)}</span></div>
    </div><div class="row stxbar"><span class="note">Stix story · ${esc(l.title)}</span><span class="sp"></span><button class="btn alt" data-s="pause">⏸ Pause</button><button class="btn alt" data-s="replay">↻ Replay</button><button class="btn" data-s="new">New question</button></div></div>`;
    const sc=$('.stxscene',h);
    $('[data-s=pause]',h).onclick=e=>{const on=sc.classList.toggle('paused');e.target.textContent=on?'▶ Play':'⏸ Pause'};
    $('[data-s=replay]',h).onclick=draw;$('[data-s=new]',h).onclick=()=>{seed=rndSeed();draw()};
  };
  draw();
}
