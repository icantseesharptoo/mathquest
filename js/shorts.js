/* ▶ Shorts: a pane on the right that plays the YouTube Shorts from data/shorts.js, one at a time.
   Tools → ▶ Shorts shows or hides it (remembered). ◀ ▶ step through, 🔀 picks one at random, the strip below
   lists them all. Teachers can add a link with "+ Add": it is kept only in this browser. */
const shQ=(sel,r=document)=>r.querySelector(sel);   // ui.js (which has $) loads after this file
const shortId=s=>{const m=String(s).match(/(?:shorts\/|youtu\.be\/|[?&]v=|embed\/)([\w-]{11})/)||String(s).trim().match(/^([\w-]{11})$/);return m?m[1]:null};
const SH={on:localStorage.getItem('maths.shorts.on')==='1',i:+localStorage.getItem('maths.shorts.i')||0};
const shExtra=()=>{try{return JSON.parse(localStorage.getItem('maths.shorts.extra'))||[]}catch(e){return[]}};
const shList=()=>[...new Set([...(window.SHORTS||[]).map(shortId),...shExtra()].filter(Boolean))];
const shAllowed=()=>!(typeof AUTH!=='undefined'&&AUTH.on&&!AUTH.profile);   // not on the sign-in page
function shortsToggle(v){SH.on=v===undefined?!SH.on:!!v;localStorage.setItem('maths.shorts.on',SH.on?'1':'0');shortsSync()}
function shortsGo(i){const L=shList();if(!L.length)return;SH.i=(i+L.length)%L.length;localStorage.setItem('maths.shorts.i',SH.i);shortsSync(true)}
function shortsSync(play){
  let p=shQ('#shorts');const show=SH.on&&shAllowed();
  document.body.classList.toggle('shorts-on',show);
  if(!show){if(p)p.remove();return}
  const L=shList();if(SH.i>=L.length)SH.i=0;const id=L[SH.i],extra=shExtra();
  if(!p){p=document.createElement('aside');p.id='shorts';p.setAttribute('aria-label','YouTube Shorts');document.body.appendChild(p)}
  else if(p.dataset.id===id&&p.dataset.n===String(L.length))return;   // nothing changed: keep the video playing
  p.dataset.id=id||'';p.dataset.n=L.length;
  const player=!id?'<p class="note">No shorts yet. Add a link below.</p>'
    :canEmbed()?`<div class="shv"><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1${play?'&autoplay=1':''}" title="YouTube Short" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`
    :`<a class="shv shoff" href="https://www.youtube.com/shorts/${id}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt=""><span>▶</span></a><p class="note">From a file YouTube won't play inside the page: the short opens on YouTube.</p>`;
  p.innerHTML=`<div class="shbar"><b>▶ Shorts</b><span class="shn">${L.length?SH.i+1:0} / ${L.length}</span><span class="sp"></span>
      <button class="ghost" data-sh="prev" title="Previous">◀</button><button class="ghost" data-sh="next" title="Next">▶</button><button class="ghost" data-sh="rnd" title="Random">🔀</button><button class="ghost" data-sh="hide" title="Hide the pane">✕</button></div>
    ${player}
    <div class="shlist">${L.map((v,i)=>`<button class="shth${i===SH.i?' on':''}" data-i="${i}" title="Short ${i+1}"><img src="https://i.ytimg.com/vi/${v}/default.jpg" alt="" loading="lazy"><span>${i+1}</span>${extra.includes(v)&&isTeacher()?`<i data-rm="${v}" title="Remove from this browser">×</i>`:''}</button>`).join('')}</div>
    ${isTeacher()?`<form class="shadd"><input name="u" placeholder="Paste a YouTube Shorts link" aria-label="YouTube Shorts link"><button class="ghost">+ Add</button></form>`:''}
    ${id?`<a class="note" href="https://www.youtube.com/shorts/${id}" target="_blank" rel="noopener">Open on YouTube ↗</a>`:''}`;
  p.onclick=e=>{const b=e.target.closest('[data-sh],[data-i],[data-rm]');if(!b)return;
    if(b.dataset.rm){e.stopPropagation();localStorage.setItem('maths.shorts.extra',JSON.stringify(shExtra().filter(x=>x!==b.dataset.rm)));p.dataset.n='';return shortsSync()}
    const a=b.dataset.sh;if(a==='hide')return shortsToggle(false);
    if(a==='prev')shortsGo(SH.i-1);else if(a==='next')shortsGo(SH.i+1);
    else if(a==='rnd'){const n=shList().length;if(n>1)shortsGo((SH.i+1+Math.floor(Math.random()*(n-1)))%n)}
    else if(b.dataset.i)shortsGo(+b.dataset.i)};
  const f=shQ('.shadd',p);if(f)f.onsubmit=e=>{e.preventDefault();const v=shortId(f.u.value);
    if(!v){f.u.value='';f.u.placeholder='That is not a YouTube link';return}
    const ex=shExtra();if(!shList().includes(v))localStorage.setItem('maths.shorts.extra',JSON.stringify([...ex,v]));
    shortsGo(shList().indexOf(v))};
  const on=shQ('.shth.on',p),sl=shQ('.shlist',p);if(on&&sl)sl.scrollTop=on.offsetTop-sl.offsetTop-sl.clientHeight/2+on.offsetHeight/2;
}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',()=>shortsSync()):setTimeout(shortsSync);
