/* Noise detector: a floating widget (teachers, Tools menu). It listens to the microphone, shows the noise level, and when
   the noise stays above the line for a moment the face gets angry and says "Shhh!" or similar. Each time counts; from the
   3rd time it goes berserk (red, shaking, steam) until the counter is reset. Drag it by its top bar; it starts in the
   bottom-right corner and remembers where it was put. The sound is only measured in the browser: nothing is recorded or sent. */
const NZ_QUOTES=['Shhh!','Quiet, please!','Too loud!','Inside voices!','Shhhhh…','Hey! Focus!','Volume down!','I can hear you!','Ssshh!','Calm down, mathematicians!'];
const NZ_BERSERK=['THAT\'S IT!!!','QUIEEEEET!!!','I SAID SHHH!!!','AAARGH!!!','SILENCE!!!','MY EARS!!!','NOOOO MORE NOISE!!!'];
const NZ_MAX=3;   // loud moments before berserk mode
const NZ={on:false,el:null,stream:null,ac:null,an:null,buf:null,raf:0,level:0,count:0,over:0,cool:0,mood:'calm',moodUntil:0,
  th:+localStorage.getItem('maths.noise.th')||60,quoteT:0};

const nzFace=mood=>{
  const C={calm:'#22c55e',warn:'#f59e0b',angry:'#ef4444',berserk:'#991b1b'}[mood];
  const brows={calm:'M38 40 Q46 35 54 39 M66 39 Q74 35 82 40',warn:'M38 40 L54 40 M66 40 L82 40',angry:'M38 34 L56 44 M64 44 L82 34',berserk:'M36 30 L58 46 M62 46 L84 30'}[mood];
  const eyes=mood==='berserk'?'<g stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M40 50 L52 60 M52 50 L40 60 M68 50 L80 60 M80 50 L68 60"/></g>'
    :`<circle cx="46" cy="54" r="${mood==='angry'?5:6}" fill="#1f2937"/><circle cx="74" cy="54" r="${mood==='angry'?5:6}" fill="#1f2937"/>`;
  const mouth={calm:'<path d="M42 76 Q60 92 78 76" fill="none" stroke="#1f2937" stroke-width="5" stroke-linecap="round"/>',
    warn:'<path d="M44 82 L76 82" stroke="#1f2937" stroke-width="5" stroke-linecap="round"/>',
    angry:'<path d="M42 88 Q60 70 78 88" fill="none" stroke="#1f2937" stroke-width="5" stroke-linecap="round"/>',
    berserk:'<path d="M38 92 Q60 66 82 92 Z" fill="#1f2937"/><path d="M44 86 L50 80 L56 86 L62 80 L68 86 L74 80" fill="none" stroke="#fff" stroke-width="3"/>'}[mood];
  const steam=mood==='berserk'?'<g class="nzsteam" fill="#cbd5e1"><circle cx="18" cy="22" r="7"/><circle cx="10" cy="10" r="5"/><circle cx="102" cy="22" r="7"/><circle cx="110" cy="10" r="5"/></g>':'';
  return `<svg viewBox="0 0 120 120" class="nzface" aria-hidden="true">${steam}<circle cx="60" cy="62" r="48" fill="${C}" stroke="#1f2937" stroke-width="3"/><path d="${brows}" fill="none" stroke="#1f2937" stroke-width="5" stroke-linecap="round"/>${eyes}${mouth}</svg>`;
};

function noiseDetector(){
  if(NZ.el){NZ.el.classList.add('nzhi');setTimeout(()=>NZ.el&&NZ.el.classList.remove('nzhi'),600);return}
  const w=document.createElement('div');w.className='nzw';w.id='noisew';NZ.el=w;
  w.innerHTML=`<div class="nzbar" title="Drag to move"><b>🔊 Noise detector</b><span class="sp"></span><button class="nzmin" title="Smaller / bigger">–</button><button class="nzx" title="Close">✕</button></div>
    <div class="nzbody"><div class="nzfacebox"><div class="nzfacewrap"></div><div class="nzsay" hidden></div></div>
      <div class="nzmeter" title="Noise level: the line is the limit"><i class="nzlvl"></i><span class="nzth"></span></div>
      <div class="nzinfo"><span class="nzcount" title="Times the noise went over the limit">0 / ${NZ_MAX}</span><span class="nzmsg note">Press Start</span></div>
      <label class="nzsl">Limit <input type="range" min="20" max="95" value="${NZ.th}" class="nzrange"></label>
      <div class="nzbtns"><button class="btn nzgo">▶ Start</button><button class="btn alt nzreset" title="Counter back to 0 and calm down">↺ Reset</button></div></div>`;
  nzMount();nzPlace();nzDraw(true);
  $('.nzx',w).onclick=noiseClose;
  $('.nzmin',w).onclick=()=>{w.classList.toggle('nzsmall');localStorage.setItem('maths.noise.small',w.classList.contains('nzsmall')?'1':'');nzPlace()};
  if(localStorage.getItem('maths.noise.small'))w.classList.add('nzsmall');
  $('.nzgo',w).onclick=()=>NZ.on?nzStop():nzStart();
  $('.nzreset',w).onclick=()=>{NZ.count=0;NZ.mood='calm';NZ.moodUntil=0;nzSay('');nzDraw(true)};
  $('.nzrange',w).oninput=e=>{NZ.th=+e.target.value;localStorage.setItem('maths.noise.th',NZ.th);nzDraw()};
  floatDrag(w,'maths.noise.pos',nzPlace);
}
// in full screen only the full-screen element is shown, so the widget moves into it
const floatMount=w=>(document.fullscreenElement||document.body).appendChild(w);
function nzMount(){if(NZ.el)floatMount(NZ.el)}
document.addEventListener('fullscreenchange',()=>{if(NZ.el){nzMount();nzPlace()}});
addEventListener('resize',()=>NZ.el&&nzPlace());
// the page's own width and height, without scroll bars (what position:fixed measures from)
const nzVW=()=>document.documentElement.clientWidth||innerWidth,nzVH=()=>document.documentElement.clientHeight||innerHeight;
const nzPlace=()=>floatPlace(NZ.el,'maths.noise.pos',{r:16,b:16});
// floating windows (noise detector, top 5): key = where the place is saved, def = the place at first
function floatPlace(w,key,def){
  const p=JSON.parse(localStorage.getItem(key)||'null')||def,W=w.offsetWidth,H=w.offsetHeight;
  // saved as the distance from the right and bottom edges, so it stays in its corner when the window changes size
  const r=Math.max(4,Math.min(nzVW()-W-4,p.r)),b=Math.max(4,Math.min(nzVH()-H-4,p.b));
  w.style.right=r+'px';w.style.bottom=b+'px';
}
function floatDrag(w,key,place){
  const bar=$('.nzbar',w);let s=null;
  bar.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const R=w.getBoundingClientRect();s={x:e.clientX,y:e.clientY,r:nzVW()-R.right,b:nzVH()-R.bottom};bar.setPointerCapture(e.pointerId);w.classList.add('nzdrag');e.preventDefault()});
  bar.addEventListener('pointermove',e=>{if(!s)return;localStorage.setItem(key,JSON.stringify({r:s.r-(e.clientX-s.x),b:s.b-(e.clientY-s.y)}));place()});
  const end=()=>{s=null;w.classList.remove('nzdrag')};bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end);
}
async function nzStart(){
  const msg=$('.nzmsg',NZ.el);
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){msg.textContent='This browser cannot use the microphone here.';return}
  try{
    msg.textContent='Allow the microphone…';
    NZ.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    NZ.ac=new (window.AudioContext||window.webkitAudioContext)();const src=NZ.ac.createMediaStreamSource(NZ.stream);
    NZ.an=NZ.ac.createAnalyser();NZ.an.fftSize=2048;NZ.buf=new Float32Array(NZ.an.fftSize);src.connect(NZ.an);
    NZ.on=true;msg.textContent='Listening';$('.nzgo',NZ.el).textContent='⏸ Stop';nzLoop();
  }catch(e){msg.textContent=e.name==='NotAllowedError'?'Microphone blocked: allow it in the address bar.':'No microphone found.';nzStop()}
}
function nzStop(){
  NZ.on=false;cancelAnimationFrame(NZ.raf);if(NZ.stream)NZ.stream.getTracks().forEach(t=>t.stop());if(NZ.ac)NZ.ac.close().catch(()=>{});
  NZ.stream=NZ.ac=NZ.an=null;NZ.level=0;if(NZ.el){$('.nzgo',NZ.el).textContent='▶ Start';const m=$('.nzmsg',NZ.el);if(/Listening/.test(m.textContent))m.textContent='Stopped';nzDraw()}
}
function noiseClose(){nzStop();if(NZ.el)NZ.el.remove();NZ.el=null}
function nzLoop(){
  if(!NZ.on||!NZ.an)return;NZ.an.getFloatTimeDomainData(NZ.buf);
  let s=0;for(const v of NZ.buf)s+=v*v;const db=20*Math.log10(Math.sqrt(s/NZ.buf.length)+1e-9);   // dBFS: −∞ … 0
  noiseTick(Math.max(0,Math.min(100,(db+70)/60*100)),performance.now());   // −70 dB → 0, −10 dB → 100
  NZ.raf=requestAnimationFrame(nzLoop);
}
// one reading (0–100) at time t (ms): loud for 0.4 s counts once, then 3 s before it can count again
function noiseTick(raw,t){
  NZ.level=NZ.level*.7+raw*.3;
  if(NZ.level>NZ.th){if(!NZ.over)NZ.over=t;if(t-NZ.over>=400&&t>=NZ.cool){NZ.count++;NZ.cool=t+3000;nzLoud(t)}}else NZ.over=0;
  if(NZ.mood!=='berserk'&&t>NZ.moodUntil)NZ.mood=NZ.level>NZ.th*.8?'warn':'calm';
  nzDraw();
}
function nzLoud(t){
  const b=NZ.count>=NZ_MAX;NZ.mood=b?'berserk':'angry';NZ.moodUntil=t+2500;
  nzSay(pick({f:Math.random},b?NZ_BERSERK:NZ_QUOTES));nzDraw(true);
  if(NZ.el){NZ.el.classList.remove('nzshake');void NZ.el.offsetWidth;NZ.el.classList.add('nzshake')}
}
function nzSay(q){if(!NZ.el)return;const s=$('.nzsay',NZ.el);clearTimeout(NZ.quoteT);s.textContent=q;s.hidden=!q;if(q)NZ.quoteT=setTimeout(()=>{if(NZ.mood!=='berserk')s.hidden=true},2600)}
function nzDraw(face){
  const w=NZ.el;if(!w)return;
  w.classList.toggle('nzberserk',NZ.mood==='berserk');
  if(face||w.dataset.mood!==NZ.mood){w.dataset.mood=NZ.mood;$('.nzfacewrap',w).innerHTML=nzFace(NZ.mood)}
  const l=$('.nzlvl',w);l.style.width=NZ.level.toFixed(1)+'%';l.className='nzlvl'+(NZ.level>NZ.th?' hi':NZ.level>NZ.th*.8?' mid':'');
  $('.nzth',w).style.left=NZ.th+'%';
  const c=$('.nzcount',w);c.textContent=NZ.count>=NZ_MAX?`${NZ.count} · BERSERK`:`${NZ.count} / ${NZ_MAX}`;c.classList.toggle('hot',NZ.count>0);
}
