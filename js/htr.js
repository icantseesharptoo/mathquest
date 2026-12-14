/* ✍️ Write tab: the student solves a question on a ruled canvas, one step on each line.
   A handwriting model (Pix2Text-MFR, MIT licence, in models/mfr) runs in the browser with
   onnxruntime-web and reads each line as LaTeX; nothing is sent anywhere. Each line is then
   checked (is it true? does it follow from the line before?), the final answer is marked,
   and the lines are matched with the steps of the model solution. */

// ---------- the handwriting model ----------
const HTR={ver:'1.31.1',busy:null,enc:null,dec:null,vocab:null,MAXTOK:72,
  base(){return location.protocol==='file:'?'https://icantseesharptoo.github.io/mathquest/models/mfr/':'models/mfr/'}};
function htrScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('could not load '+src));document.head.appendChild(s)})}
async function htrFetch(url,onp){
  let c=null;
  try{if(window.caches&&window.isSecureContext){c=await caches.open('mq-htr-1');const hit=await c.match(url);if(hit)return new Uint8Array(await hit.arrayBuffer())}}catch(e){c=null}
  const r=await fetch(url);if(!r.ok)throw new Error('HTTP '+r.status);
  let buf;
  if(r.body&&r.body.getReader){const rd=r.body.getReader(),parts=[];let got=0;
    for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;onp&&onp(got)}
    buf=new Uint8Array(got);let o=0;for(const p of parts){buf.set(p,o);o+=p.length}}
  else buf=new Uint8Array(await r.arrayBuffer());
  if(c)try{await c.put(url,new Response(buf.slice()))}catch(e){}
  return buf;
}
// downloads the reader once (31 MB; the browser keeps it); onp gets 0…1
function htrLoad(onp){
  if(HTR.busy)return HTR.busy;
  HTR.busy=(async()=>{
    const cdn=`https://cdn.jsdelivr.net/npm/onnxruntime-web@${HTR.ver}/dist/`;
    if(!window.ort)await htrScript(cdn+'ort.wasm.min.js');
    ort.env.wasm.wasmPaths=cdn;ort.env.wasm.numThreads=1;
    const b=HTR.base(),got=[0,0],tell=()=>onp&&onp(Math.min(1,(got[0]+got[1])/31.6e6));
    const [e,d,v]=await Promise.all([htrFetch(b+'encoder.onnx',g=>{got[0]=g;tell()}),htrFetch(b+'decoder.onnx',g=>{got[1]=g;tell()}),fetch(b+'vocab.json').then(r=>r.json())]);
    HTR.enc=await ort.InferenceSession.create(e);HTR.dec=await ort.InferenceSession.create(d);HTR.vocab=v;
  })().catch(e=>{HTR.busy=null;throw e});
  return HTR.busy;
}
// byte-level BPE tokens → text
const HTR_U2B=(()=>{const bs=[];for(let b=33;b<127;b++)bs.push(b);for(let b=161;b<173;b++)bs.push(b);for(let b=174;b<256;b++)bs.push(b);
  const cs=bs.slice();let n=0;for(let b=0;b<256;b++)if(!bs.includes(b)){bs.push(b);cs.push(256+n);n++}
  const m={};bs.forEach((b,i)=>m[String.fromCharCode(cs[i])]=b);return m})();
const htrDecode=ids=>new TextDecoder().decode(new Uint8Array([...ids.filter(i=>i>4).map(i=>HTR.vocab[i]||'').join('')].map(c=>HTR_U2B[c]??32))).trim();
// reads a 384×384 canvas (dark writing on white) and returns LaTeX.
// letters: the letters the question uses (a Set); the reader may only write other letters inside a command (\frac) or \text{…},
// so a 5 that looks like an s is read as 5 when the question has no s.
async function htrRead(img,letters){
  const d=img.getContext('2d').getImageData(0,0,384,384).data,N=384*384,px=new Float32Array(3*N);
  for(let i=0;i<N;i++){px[i]=d[i*4]/127.5-1;px[N+i]=d[i*4+1]/127.5-1;px[2*N+i]=d[i*4+2]/127.5-1}
  const h=(await HTR.enc.run({pixel_values:new ort.Tensor('float32',px,[1,3,384,384])})).last_hidden_state,ids=[1];
  if(letters&&!HTR.tokLet)HTR.tokLet=HTR.vocab.map((t,k)=>{const s=k>4?htrDecode([k]):'';return /^[A-Za-z]+$/.test(s)?s:null});
  for(let s=0;s<HTR.MAXTOK;s++){
    const o=(await HTR.dec.run({input_ids:new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]),encoder_hidden_states:h})).logits;
    const V=o.dims[2],off=(ids.length-1)*V,L=o.data;let t=2,m=-Infinity;
    const sofar=letters?htrDecode(ids.slice(1)):'',free=!letters||/\\[A-Za-z]*$/.test(sofar)||/\\(?:text|mathrm|operatorname|mbox)\s*\{[^}]*$/.test(sofar);
    for(let k=0;k<V;k++){if(L[off+k]<=m)continue;
      const w=!free&&HTR.tokLet[k];if(w&&![...w.trim()].every(c=>letters.has(c)))continue;
      m=L[off+k];t=k}
    if(t===2)break;ids.push(t);
  }
  return htrDecode(ids.slice(1));
}
// letters that stand alone in the question (x, n, P, …): the ones a student may write
function problemLetters(p){
  const t=[p.text,p.eq,...(p.steps||[]),p.label].map(x=>stepPlain(x||'')).join(' ');
  return new Set((t.match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g)||[]));
}
// the strokes of one line → a 384×384 picture, as the model was trained on
function lineImage(strokes){
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const s of strokes)for(const [x,y] of s.pts){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
  const pad=14,w=Math.max(40,x1-x0+2*pad),h=Math.max(40,y1-y0+2*pad),W=Math.max(w,h*1.2);
  const a=document.createElement('canvas');a.width=Math.ceil(W);a.height=Math.ceil(h);
  const c=a.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,a.width,a.height);
  c.strokeStyle='#000';c.lineCap=c.lineJoin='round';c.lineWidth=3.2;
  const dx=pad-x0+(W-w)/2,dy=pad-y0;
  for(const s of strokes){c.beginPath();s.pts.forEach(([x,y],i)=>i?c.lineTo(x+dx,y+dy):c.moveTo(x+dx,y+dy));if(s.pts.length===1)c.lineTo(s.pts[0][0]+dx+.1,s.pts[0][1]+dy);c.stroke()}
  const o=document.createElement('canvas');o.width=o.height=384;const k=o.getContext('2d');
  k.imageSmoothingEnabled=true;k.imageSmoothingQuality='high';k.drawImage(a,0,0,384,384);return o;
}

// ---------- reading maths: LaTeX → plain text ----------
function texToPlain(t){
  let s=' '+String(t||'')+' ';
  s=s.replace(/\\\\/g,' ').replace(/\\(?:text|mathrm|mbox|textrm|operatorname|mathit|mathbf|boldsymbol)\s*\{([^{}]*)\}/g,(m,a)=>{a=a.replace(/\s+/g,'');return /^[A-Za-z]{2,}$/.test(a)?' ⟨'+a+'⟩ ':' '+a+' '});
  s=s.replace(/\\([{}%$#&_])/g,(m,c)=>c==='{'?'(':c==='}'?')':c==='%'?'%':' ').replace(/\\[,;:! ]/g,' ');
  const sym={times:'×',cdot:'×',ast:'×',div:'÷',leq:'≤',le:'≤',leqslant:'≤',geq:'≥',ge:'≥',geqslant:'≥',neq:'≠',ne:'≠',lt:'<',gt:'>',pi:'π',
    sin:'⟨sin⟩',cos:'⟨cos⟩',tan:'⟨tan⟩',to:'→',rightarrow:'→',Rightarrow:'→',longrightarrow:'→',approx:'≈',circ:'°',degree:'°',sqrt:'√',frac:'⁄',dfrac:'⁄',tfrac:'⁄',pounds:'£',lbrace:'(',rbrace:')',colon:':'};
  s=s.replace(/\\([a-zA-Z]+)/g,(m,c)=>c in sym?' '+sym[c]+' ':' ').replace(/\s+/g,'');
  const grp=a=>/^[\w.π]+$/.test(a)?a:'('+a+')';
  for(let k=0;k<30;k++){const n=s.replace(/⁄\{([^{}]*)\}\{([^{}]*)\}/,(m,a,b)=>'⦅'+grp(a)+'/'+grp(b)+'⦆').replace(/⁄(\w)(\w)/,'⦅$1/$2⦆');if(n===s)break;s=n}
  s=s.replace(/(\d)⦅(\d+)\/(\d+)⦆/g,'($1+$2/$3)');                                  // mixed number 2½
  s=s.replace(/(^|[=<>≤≥≠+\-−(,:→])⦅([^⦅⦆]*)⦆(?=$|[=<>≤≥≠+\-−),:→])/g,'$1$2').replace(/⦅/g,'(').replace(/⦆/g,')');
  for(let k=0;k<10;k++){const n=s.replace(/√\{([^{}]*)\}/,'√($1)').replace(/\^\{([^{}]*)\}/,(m,a)=>'^'+(/^[\w.]$/.test(a)?a:'('+a+')'));if(n===s)break;s=n}
  s=s.replace(/_\{[^{}]*\}|_\w/g,'').replace(/[{}]/g,'').replace(/\^\(?°\)?/g,'°');
  return s.replace(/\^\(?-1\)?/g,'⁻¹').replace(/\^2(?![\d.])/g,'²').replace(/\^3(?![\d.])/g,'³').replace(/\*/g,'×').replace(/-/g,'−')
    .replace(/⟨(sin|cos|tan)⟩/g,' $1 ').replace(/⟨(\w+)⟩/g,' $1 ').replace(/\s*([×÷])\s*/g,' $1 ').replace(/\( /g,'(').replace(/(sin|cos|tan) (?=[\d(⁻])/g,'$1')
    .replace(/([=<>≤≥≠≈→])/g,' $1 ').replace(/(\S)([+−])/g,'$1 $2 ').replace(/\( ([+−]) /g,'($1').replace(/([=<>≤≥≠] |^)([+−]) /g,'$1$2').replace(/\s+/g,' ').trim();
}

// ---------- plain text → expressions ----------
// ASCII form for the parser: * / ^, Ⓢ is a square root, ⓢⓒⓣ are sin cos tan (in degrees), ⓟ stands for "%"
// (so 100% + 5% = 105% checks out, while "60% = 72" is only a label); units and signs that do not change the value are dropped
// a point (x, y) becomes one letter ⓠ (so its comma does not split the line)
// a unit after a number becomes a circled capital (worth 1): "50 miles = 80 km" is a conversion, not a false equation
const HW_UNITS={'km/h':'Ⓥ',mph:'Ⓥ',cm:'Ⓒ',mm:'Ⓜ',km:'Ⓚ',kg:'Ⓖ',ml:'Ⓛ',ha:'Ⓗ',min:'Ⓝ',litre:'Ⓡ',litres:'Ⓡ',mile:'Ⓘ',miles:'Ⓘ',hour:'Ⓞ',hours:'Ⓞ',day:'Ⓓ',days:'Ⓓ',year:'Ⓨ',years:'Ⓨ',week:'Ⓦ',weeks:'Ⓦ'};
const HW_UNIT_RE=/[ⓋⒸⓂⓀⒼⓁⒽⓃⓇⒾⓄⒹⓎⓌ]/g,HW_UNIT_ONE=Object.fromEntries(Object.values(HW_UNITS).map(u=>[u,1]));
const unitsOf=e=>[...new Set(e.src.match(HW_UNIT_RE)||[])].sort().join('');
const mathNorm=s=>String(s).replace(/(?<![A-Za-z])(?:or|and|so|then)(?![A-Za-z])/g,',').replace(/…|\.\.\./g,'').replace(/(\d)\s*(km\/h|mph|cm|mm|km|kg|ml|ha|min|litres?|miles?|hours?|days?|years?|weeks?)(?![A-Za-z])/g,(m,d,u)=>d+HW_UNITS[u])
  .replace(/\(([^()=,]*),([^()=,]*)\)/g,'ⓠ').replace(/[−–—]/g,'-').replace(/[×·∙✕*]/g,'*').replace(/÷/g,'/').replace(/⁻¹/g,'^-1').replace(/²/g,'^2').replace(/³/g,'^3')
  .replace(/(\d)½/g,'($1+1/2)').replace(/½/g,'(1/2)').replace(/\.(?!\d)/g,'').replace(/¼/g,'(1/4)').replace(/¾/g,'(3/4)').replace(/√|sqrt/g,'Ⓢ').replace(/sin/g,'ⓢ').replace(/cos/g,'ⓒ').replace(/tan/g,'ⓣ')
  .replace(/%/g,'ⓟ').replace(/[£$€°'\s✓]/g,'');
const MATH_SEP=/[,;:→|]/;
function mathParse(src){
  const T=[];let i=0;
  const open=(src.match(/\(/g)||[]).length-(src.match(/\)/g)||[]).length;if(open>0)src+=')'.repeat(open);
  while(i<src.length){const c=src[i];
    if(/[\d.]/.test(c)){let j=i;while(j<src.length&&/[\d.]/.test(src[j]))j++;const t=src.slice(i,j);if(!/^(\d+\.?\d*|\.\d+)$/.test(t))return null;T.push({n:+t,dec:(t.split('.')[1]||'').length});i=j}
    else if(c==='π'){T.push({n:Math.PI,dec:9});i++}
    else if('ⓢⓒⓣ'.includes(c)){T.push({o:'fn',fn:c});i++}
    else if('+-*/^()Ⓢ'.includes(c)){T.push({o:c});i++}
    else if(/[A-Za-zⓟⓠΑ-ωⓋⒸⓂⓀⒼⓁⒽⓃⓇⒾⓄⒹⓎⓌ]/.test(c)){T.push({v:c});i++}
    else return null}
  if(!T.length)return null;
  let p=0;const vars=new Set(),is=(t,o)=>t&&t.o===o,atomStart=t=>t&&(t.n!==undefined||t.v||t.o==='('||t.o==='Ⓢ'||t.o==='fn');
  const expr=()=>{let a=term();while(is(T[p],'+')||is(T[p],'-')){const o=T[p++].o,b=term(),x=a;a=o==='+'?e=>x(e)+b(e):e=>x(e)-b(e)}return a};
  const term=()=>{let a=unary();for(;;){const t=T[p];
    if(is(t,'*')||is(t,'/')){p++;const b=unary(),x=a;a=t.o==='*'?e=>x(e)*b(e):e=>x(e)/b(e)}
    else if(atomStart(t)){const b=power(),x=a;a=e=>x(e)*b(e)}else return a}};
  const unary=()=>{if(is(T[p],'-')){p++;const a=unary();return e=>-a(e)}if(is(T[p],'+')){p++;return unary()}return power()};
  const power=()=>{const a=atom();if(is(T[p],'^')){p++;const b=unary();return e=>Math.pow(a(e),b(e))}return a};
  const atom=()=>{const t=T[p++];if(!t)throw 0;
    if(t.n!==undefined)return()=>t.n;
    if(t.v){vars.add(t.v);return e=>e[t.v]}
    if(t.o==='('){const a=expr();if(!is(T[p++],')'))throw 0;return a}
    if(t.o==='Ⓢ'){const a=power();return e=>Math.sqrt(a(e))}
    if(t.o==='fn'){const D=Math.PI/180,inv=is(T[p],'^')&&is(T[p+1],'-')&&T[p+2]&&T[p+2].n===1;if(inv)p+=3;const a=power();
      const f=inv?{'ⓢ':Math.asin,'ⓒ':Math.acos,'ⓣ':Math.atan}[t.fn]:{'ⓢ':Math.sin,'ⓒ':Math.cos,'ⓣ':Math.tan}[t.fn];
      return inv?e=>f(a(e))/D:e=>f(a(e)*D)}
    throw 0};
  try{const f=expr();if(p!==T.length)return null;
    const lit=T.length===1&&T[0].n!==undefined?T[0]:T.length===2&&is(T[0],'-')&&T[1].n!==undefined?T[1]:null;
    return {f,vars,dec:lit?lit.dec:null,src}}catch(e){return null}
}
// a line → segments (split at commas, "or" …), each a chain of sides joined by = < > ≤ ≥ ≠; null if a part cannot be read
function mathSegs(plain){
  const out=[];
  const all=mathNorm(plain).split(MATH_SEP).flatMap(g=>g&&g.includes('±')?[g.replace(/±/g,'+'),g.replace(/±/g,'-')]:[g]);
  for(const seg of all){
    if(!seg)continue;
    const parts=seg.split(/([=<>≤≥≠≈])/),sides=[],ops=[];
    for(let k=0;k<parts.length;k++){if(k%2){ops.push(parts[k]);continue}
      if(parts[k]===''){if(k===0&&parts.length>1){sides.push(null);continue}return null}
      const e=mathParse(parts[k]);if(!e)return null;sides.push(e)}
    out.push({sides,ops});
  }
  return out.length?out:null;
}
const MATH_TRY=[1.37,-2.21,3.13,.59,-.83,2.47,4.11,-1.69];
const freeVars=(xs,known)=>[...new Set(xs.flatMap(x=>[...x.vars]))].filter(v=>!(v in known));
function mathEnv(vs,known,k){const e=Object.assign({},known);vs.forEach((v,j)=>e[v]=MATH_TRY[(k*3+j)%MATH_TRY.length]);return e}
function mathClose(x,y,da,db){
  if(!Number.isFinite(x)||!Number.isFinite(y))return false;
  let tol=1e-6*Math.max(1,Math.abs(x),Math.abs(y));
  for(const d of [da,db])if(d)tol=Math.max(tol,.5001*Math.pow(10,-d));   // a rounded decimal counts
  return Math.abs(x-y)<=tol;
}
// two sides are the same (for every value of the unknown letters)
function sameFn(a,b,known){const vs=freeVars([a,b],known);for(let k=0;k<(vs.length?3:1);k++){const e=mathEnv(vs,known,k);if(!mathClose(a.f(e),b.f(e),a.dec,b.dec))return false}return true}
// solutions of a = b in the letter u (linear or quadratic), or null
function mathRoots(a,b,u,known){
  const f=t=>{const e=Object.assign({},known,{[u]:t});return a.f(e)-b.f(e)},f0=f(0),f1=f(1),f2=f(2),fm=f(-7.3),fq=f(11.9);
  if(![f0,f1,f2,fm,fq].every(Number.isFinite))return null;
  const sc=1e-8*Math.max(1,Math.abs(f0),Math.abs(f1),Math.abs(f2),Math.abs(fm),Math.abs(fq)),A=(f2-2*f1+f0)/2,B=f1-f0-A;
  if(Math.abs(fm-(A*7.3*7.3-7.3*B+f0))>sc*10||Math.abs(fq-(A*11.9*11.9+11.9*B+f0))>sc*10)return null;
  if(Math.abs(A)<sc){if(Math.abs(B)<sc)return null;return [-f0/B]}
  const D=B*B-4*A*f0;if(D<-sc)return [];const r=Math.sqrt(Math.max(0,D));return [(-B-r)/(2*A),(-B+r)/(2*A)];
}
const sameRoots=(r,s)=>r&&s&&r.length===s.length&&r.every(x=>s.some(y=>Math.abs(x-y)<1e-6*Math.max(1,Math.abs(x))));
const mathShow=x=>Number.isFinite(x)?fmtNum(Math.round(x*1e6)/1e6).replace(/-/g,'−'):'?';

// ---------- the question: known letters, the unknown, the model steps ----------
const stepPlain=h=>String(h).replace(/(\d)\s*<span class="frac"><span>(\d+)<\/span><span>(\d+)<\/span><\/span>/g,'($1+$2/$3)').replace(/<span class="frac"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g,'($1)/($2)').replace(/<sup>(.*?)<\/sup>/g,'^($1)')
  .replace(/<[^>]+>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ');
function problemUnknown(p){const m=/^\s*([A-Za-z])\s*=\s*$/.exec(p.label||'');return m?m[1]:null}
function problemKnowns(p){
  const t=mathNorm(stepPlain((p.text||'')+' ; '+(p.eq||''))),u=problemUnknown(p),k=Object.assign({},HW_UNIT_ONE);
  for(const m of t.matchAll(/(?<![A-Za-z\d])([A-Za-z])=(-?\d+(?:\.\d+)?)(?![\w.(^])/g))if(m[1]!==u)k[m[1]]=+m[2];
  return k;
}
// each step of the model solution that has maths in it: its segments, with "= …" carried on from the step before
function stepKeys(p){
  // words (and short ones like "of", "cm"), but not sin/cos/tan or letters next to numbers (4ac, ½ab)
  const out=[],W=/(?<![A-Za-z])(?!(?:sin|cos|tan)(?![A-Za-z]))(?:[A-Za-z]{3,}|(?:is|of|to|by|on|in|at|be|it|as|an|up|if|no|we|cm|mm|km|kg|ml|ha)(?![A-Za-z]))/g;let last=null;
  let prevT='';
  p.steps.forEach((h,i)=>{
    let t=stepPlain(h);const same=t.replace(/\s+/g,'')===prevT;prevT=t.replace(/\s+/g,'');if(same)return;   // a step repeated as the answer (x = 1, x = 1)
    if(t.includes(':'))t=t.slice(t.lastIndexOf(':')+1);
    t=t.replace(/(?<![A-Za-z])(?:or|and|so|then)(?![A-Za-z])/g,',')
      .replace(/(^|[,;])([^=,;+*\/×÷−<>]*?[A-Za-z]{3,}[^=,;+*\/×÷−<>]*?)=/g,(m,a,lab)=>/sin|cos|tan/.test(lab)?m:a);   // a label: "1 part = …", "Mean of 8A = …"
    const wordy=/[A-Za-z]{3,}/.test(t.replace(/sin|cos|tan/g,''));                                // a sentence: only its equations count
    const segs=mathSegs(t.replace(W,' '));if(!segs)return;
    const keys=[];
    for(const g of segs){if(g.sides[0]===null){if(!last)g.sides.shift(),g.ops.shift();else g.sides[0]=last}
      if(!g.sides.length)continue;last=g.sides[g.sides.length-1];
      if(wordy&&!g.ops.length)continue;
      keys.push(g)}
    if(keys.length)out.push({i,html:h,keys});
  });
  return out;
}
// the value(s) of each letter that is solved for: the answer's letter, and letters the model solution solves for
// (1 + 4d = 11 + 2d → d = 5). A letter that means different things in different steps (P = 0.7 … P = 0.42) is left out.
const ansDecOf=p=>{const d=(String(p.ans).split('.')[1]||'').length;return d&&d<5?d:null};
const nearRoot=(x,y,dec)=>mathClose(x,y,null,dec)||(Math.abs(x*1000-Math.round(x*1000))>1e-6&&Math.abs(x-y)<=.5*Math.pow(10,-(dec||0)));
function solveSets(p,keys,known){
  const u=problemUnknown(p),dec=ansDecOf(p),lists={};
  for(const s of keys){const step={};
    for(const g of s.keys)for(let j=0;j<g.ops.length;j++){
      if(g.ops[j]!=='=')continue;const a=g.sides[j],b=g.sides[j+1],fv=freeVars([a,b],known);
      if(fv.length!==1||/[ⓟⓠ]/.test(fv[0])||sameFn(a,b,known))continue;
      const r=mathRoots(a,b,fv[0],known);if(r&&r.length)(step[fv[0]]=step[fv[0]]||[]).push(...r)}
    for(const v in step)(lists[v]=lists[v]||[]).push(step[v])}
  const S={},meets=(r,s)=>r.some(x=>s.some(y=>nearRoot(x,y,dec)||nearRoot(y,x,dec)));
  if(u){S[u]=[p.ans];for(const r of lists[u]||[])if(meets(r,[p.ans]))S[u].push(...r);
    if((lists[u]||[]).some(r=>!meets(r,S[u])))delete S[u]}
  for(const v in lists){if(v===u)continue;const L=lists[v],last=L[L.length-1];if(L.every(r=>meets(r,last)))S[v]=L.flat()}
  return S;
}

// ---------- checking the working ----------
// lines: plain text of each written line ('' = empty). Returns {lines:[{status,msg}], answer:{ok,val}, steps:[{i,html,line}], first}
function checkWork(p,lines){
  const known=problemKnowns(p),keys=stepKeys(p),sol=solveSets(p,keys,known),ansDec=ansDecOf(p);
  let lastSide=null,lastLine=-1;const prev={},rank={empty:0,info:1,ok:2,carry:3,bad:4},res=[];
  // x and y agree to the rounding of a number written with d decimals
  const near=(x,y,d)=>Math.abs(x-y)<=Math.max(1e-6*Math.max(1,Math.abs(y)),d?.5001*Math.pow(10,-d):0);
  // fn has a solution within h of y
  const fitsG=(fn,y,h)=>{const m=fn(y),l=fn(y-h),q=fn(y+h);return Math.abs(m)<1e-9||(Number.isFinite(l)&&Number.isFinite(q)&&l*q<=0)};
  lines.forEach((plain,i)=>{
    if(!String(plain||'').trim()){res.push({status:'empty',msg:''});return}
    const segs=mathSegs(plain);if(!segs){res.push({status:'unread',msg:'This could not be read as maths. Change it in the box, or write it again.'});return}
    let st='info',msg='';const up=(s,m)=>{if(rank[s]>rank[st]){st=s;msg=m||''}};
    const fromBad=lastLine>=0&&['bad','carry'].includes(res[lastLine].status);
    for(const g of segs){
      let cont=false;
      if(g.sides[0]===null){if(lastSide){g.sides[0]=lastSide;cont=true}else{g.sides.shift();g.ops.shift()}}
      // "= …" carrying on from a line with a mistake: right working, but not right
      const okay=j=>cont&&j===0&&fromBad?up('carry',`This follows from line ${lastLine+1}, but line ${lastLine+1} has a mistake.`):up('ok');
      for(let j=0;j<g.ops.length;j++){
        const a=g.sides[j],b=g.sides[j+1],op=g.ops[j],fv=freeVars([a,b],known),ua=unitsOf(a),ub=unitsOf(b);
        if(ua&&ub&&ua!==ub)continue;   // a conversion between units
        if(op==='≈'){if(!fv.length){const x=a.f(known),y=b.f(known);Math.abs(x-y)<=.5*Math.max(Math.abs(x),Math.abs(y))?up('ok'):up('bad',`${mathShow(x)} is not close to ${mathShow(y)}.`)}continue}
        if(op!=='='){
          if(!fv.length){const x=a.f(known),y=b.f(known),t={'<':x<y,'>':x>y,'≤':x<=y,'≥':x>=y,'≠':!mathClose(x,y)}[op];t?up('ok'):up('bad',`${mathShow(x)} ${op} ${mathShow(y)} is not true.`)}
          continue}
        if(!fv.length){
          const x=a.f(known),y=b.f(known);
          // a whole number given for a value that is not whole counts as rounding (595 ÷ 27 = 22)
          const rounded=(a.dec===0&&!Number.isInteger(+y.toFixed(9))&&Math.abs(x-y)<.5)||(b.dec===0&&!Number.isInteger(+x.toFixed(9))&&Math.abs(x-y)<.5);
          // after a rounded decimal, a small difference is rounding too: cos⁻¹(0.5556) = 56.3
          const relaxed=(a.dec>=1||b.dec>=1||/\d\.\d{3}/.test(a.src+b.src))&&Math.abs(x-y)<=.001*Math.max(Math.abs(x),Math.abs(y));
          mathClose(x,y,a.dec,b.dec)||rounded||relaxed?okay(j):up('bad',`${mathShow(x)} is not equal to ${mathShow(y)}.`);continue}
        if(sameFn(a,b,known)){okay(j);continue}
        if(fv.length===1&&sol[fv[0]]){
          const v=fv[0],good=sol[v],r=mathRoots(a,b,v,known),pv=prev[v],d=Math.max(a.dec||0,b.dec||0);
          const fn=t=>{const e=Object.assign({},known,{[v]:t});return a.f(e)-b.f(e)};
          // a root that is not a "nice" number was rounded in the answer (x = √170 ≈ 13);
          // not a linear or quadratic (cos x = 0.75): is there a solution within the rounding of the answer?
          const right=r?r.length&&r.some(x=>good.some(y=>nearRoot(x,y,ansDec))):good.some(y=>fitsG(fn,y,ansDec?.5001*Math.pow(10,-ansDec):.5));
          // the same solution as an earlier line with a mistake: a correct step from a wrong line
          const follows=pv&&pv.bad&&(r?r.length&&(pv.r?r.every(x=>pv.r.some(y=>near(x,y,d))):r.every(x=>fitsG(pv.fn,x,d?.5001*Math.pow(10,-d):1e-6))):pv.r&&pv.r.some(y=>fitsG(fn,y,.005)));
          if(right)okay(j);
          else if(follows)up('carry',`This follows from line ${pv.line+1}, but line ${pv.line+1} has a mistake.`);
          else up('bad',pv?'This line does not follow from the line before.':'This does not match the question. Check you copied it correctly.');
          continue}
        if(fv.length===1&&!/[ⓟⓠ]/.test(fv[0])&&a.vars.has(fv[0])&&b.vars.has(fv[0])){
          const v=fv[0],e=Object.assign({},known,{[v]:2});up('bad',`The two sides are not equal for every ${v}: when ${v} = 2, they are ${mathShow(a.f(e))} and ${mathShow(b.f(e))}.`);continue}
      }
      if(g.sides.length)lastSide=g.sides[g.sides.length-1];
    }
    if(segs.length>1)lastSide=null;   // "= …" on the next line only carries on from a single chain, not from a list
    // remember this line's solution, to tell a slip from a line that follows correctly from an earlier slip
    for(const g of segs)for(let j=0;j<g.ops.length;j++){const a=g.sides[j],b=g.sides[j+1],fv=freeVars([a,b],known),v=fv[0];
      if(g.ops[j]==='='&&fv.length===1&&sol[v]&&!sameFn(a,b,known)){const r=mathRoots(a,b,v,known);
        if(!r||r.length)prev[v]={r,fn:t=>{const e=Object.assign({},known,{[v]:t});return a.f(e)-b.f(e)},line:i,bad:st==='bad'||st==='carry'}}}
    res.push({status:st,msg,segs});lastLine=i;
  });
  // final answer: the last written line
  const li=res.map((r,i)=>r.segs?i:-1).filter(i=>i>=0).pop();let answer={ok:false,val:null,line:li};
  if(li!==undefined){
    const cands=[];
    for(const g of res[li].segs){const s=g.sides[g.sides.length-1];if(s&&!freeVars([s],known).length)cands.push([s.f(known),s.dec])}
    if(!cands.length){const m=mathNorm(lines[li]).replace(/\^-?\d+/g,'').match(/-?\d+(?:\.\d+)?(?!.*\d)/);if(m)cands.push([+m[0],(m[0].split('.')[1]||'').length])}
    const hit=cands.find(([v,d])=>mathClose(v,p.ans,d,null)||(p.tol&&Math.abs(v-p.ans)<=p.tol));
    answer={ok:!!hit,val:hit?hit[0]:cands.length?cands[cands.length-1][0]:null,line:li};
  }
  // the model solution, step by step: which line shows it (in order)
  let from=0;
  const steps=keys.map(s=>{
    for(let k=from;k<res.length;k++){const r=res[k];if(!r.segs||r.status==='bad'||r.status==='carry')continue;
      const sides=r.segs.flatMap(g=>g.sides).filter(Boolean);
      const has=x=>sides.some(y=>sameFn(x,y,known));
      if(s.keys.every(g=>has(g.sides[g.sides.length-1])&&g.sides.every(x=>!freeVars([x],known).length||has(x)))){from=k;return {i:s.i,html:s.html,line:k}}}
    return {i:s.i,html:s.html,line:-1}});
  const first=res.findIndex(r=>r.status==='bad');
  return {lines:res.map(r=>({status:r.status,msg:r.msg})),answer,steps,first};
}

// ---------- which questions can be written out ----------
const writeOK=p=>!p.mc&&Number.isFinite(p.ans)&&stepKeys(p).length>0;
function writeSkills(l){return l.skills.filter(s=>{try{return [3,7].some(k=>writeOK(makeProblem(s,mkR(k),1)))}catch(e){return false}})}

// ---------- the ruled writing pad ----------
function hwPad(host,n){
  const cv=document.createElement('canvas'),ctx=cv.getContext('2d'),LH=130,M=46;host.appendChild(cv);
  let N=n,strokes=[],tool='pen',marks=[],ghosts=[];const live=new Map();
  const W=()=>host.clientWidth||800;
  function size(){const r=window.devicePixelRatio||1;cv.width=W()*r;cv.height=N*LH*r;cv.style.width=W()+'px';cv.style.height=N*LH+'px';ctx.setTransform(r,0,0,r,0,0);draw()}
  function draw(){
    const w=W();ctx.clearRect(0,0,w,N*LH);ctx.fillStyle='#fffef8';ctx.fillRect(0,0,w,N*LH);
    for(let i=0;i<N;i++){const y=i*LH;
      ctx.strokeStyle='#c7d2fe';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(M,y+LH-20);ctx.lineTo(w-8,y+LH-20);ctx.stroke();
      if(i)ctx.strokeStyle='#e5e7eb',ctx.beginPath(),ctx.moveTo(0,y+.5),ctx.lineTo(w,y+.5),ctx.stroke();
      const mk=marks[i],col=mk==='ok'?'#16a34a':mk==='bad'?'#dc2626':mk==='carry'?'#d97706':mk==='unread'?'#7c3aed':'#94a3b8';
      ctx.fillStyle=col;ctx.beginPath();ctx.arc(22,y+LH/2,13,0,7);ctx.fill();
      ctx.fillStyle='#fff';ctx.font='bold 14px Segoe UI,Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(mk==='ok'?'✓':mk==='bad'?'✗':String(i+1),22,y+LH/2+1)}
    ctx.strokeStyle='#fca5a5';ctx.beginPath();ctx.moveTo(M-.5,0);ctx.lineTo(M-.5,N*LH);ctx.stroke();
    // a faint example on every empty line (a question of the same type with other numbers); it goes once the line is written on
    const used=new Set(strokes.map(band));ctx.textAlign='left';ctx.textBaseline='alphabetic';
    for(let i=0;i<N;i++)if(ghosts[i]&&!used.has(i)){const y=i*LH+LH-30;
      ctx.fillStyle='rgba(100,116,139,.55)';ctx.font='italic 13px Segoe UI,Arial';ctx.fillText('e.g.',M+12,y);
      ctx.fillStyle='rgba(100,116,139,.3)';ctx.font='34px "Segoe Print","Ink Free","Comic Sans MS",cursive';
      let t=ghosts[i];while(t.length>4&&ctx.measureText(t).width>w-M-120)t=t.slice(0,-2);if(t!==ghosts[i])t=t.slice(0,-1)+'…';ctx.fillText(t,M+46,y)}
    ctx.strokeStyle='#111827';ctx.lineCap=ctx.lineJoin='round';
    for(const s of strokes){ctx.lineWidth=s.w;ctx.beginPath();s.pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(s.pts.length===1)ctx.lineTo(s.pts[0][0]+.1,s.pts[0][1]);ctx.stroke()}
  }
  const pt=e=>{const r=cv.getBoundingClientRect();return [Math.round((e.clientX-r.left)*10)/10,Math.round((e.clientY-r.top)*10)/10]};
  const erase=([x,y])=>{const k=strokes.length;strokes=strokes.filter(s=>!s.pts.some(([a,b])=>Math.hypot(a-x,b-y)<14));if(strokes.length!==k){marks=[];draw();host.onchange&&host.onchange()}};
  cv.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
    const p=pt(e);if(p[0]<M)return;
    if(tool==='erase'){live.set(e.pointerId,'erase');erase(p);return}
    const s={pts:[p],w:3};strokes.push(s);live.set(e.pointerId,s);marks=[];draw();host.onchange&&host.onchange()});
  cv.addEventListener('pointermove',e=>{const s=live.get(e.pointerId);if(!s)return;
    const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
    for(const ev of (evs.length?evs:[e])){const p=pt(ev);if(s==='erase'){erase(p);continue}
      const q=s.pts[s.pts.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])<1)continue;
      s.pts.push(p);ctx.lineWidth=s.w;ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.lineTo(p[0],p[1]);ctx.stroke()}});
  const end=e=>live.delete(e.pointerId);cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  const ro=window.ResizeObserver?new ResizeObserver(()=>{if(Math.abs(parseFloat(cv.style.width)-W())>1)size()}):null;if(ro)ro.observe(host);
  function band(s){return Math.max(0,Math.min(N-1,Math.floor(s.pts.reduce((t,p)=>t+p[1],0)/s.pts.length/LH)))}
  size();
  return {cv,LH,M,
    bands(){const b=Array.from({length:N},()=>[]);strokes.forEach(s=>b[band(s)].push(s));return b},
    get n(){return N},get strokes(){return strokes},
    tool(t){tool=t},
    undo(){strokes.pop();marks=[];draw()},
    clear(){strokes=[];marks=[];draw()},
    addLine(){N++;size()},
    lines(n){N=Math.max(1,n);size()},
    ghosts(a){ghosts=a||[];draw()},get ghostList(){return ghosts},
    marks(m){marks=m||[];draw()},
    add(s){strokes.push(s);draw()}};
}

// ---------- hints ----------
// a model step as a hint: what to do, with its result hidden ("Subtract x: 2x + 5 = …")
function stepHint(h){
  const t=stepPlain(h).replace(/\((\w+)\)\/\((\w+)\)/g,'$1/$2').replace(/\^\(2\)/g,'²').replace(/\^\(3\)/g,'³').replace(/\^\((-?\w+)\)/g,'^$1').replace(/\s+/g,' ').trim(),i=t.lastIndexOf('=');
  if(i>0)return t.slice(0,i+1)+' …';
  if(t.includes(':'))return t.slice(0,t.indexOf(':')+1)+' …';
  if(/[A-Za-z]{3,}/.test(t))return t;
  const m=t.match(/\d+(?:\.\d+)?(?!.*\d)/),q=m?(t.slice(0,m.index)+'…'+t.slice(m.index+m[0].length)).trim():t;
  return /^[−-]?…\s*\S{0,3}$/.test(q)?'Work out the value from the line above.':'Next: '+q;
}
// the hint for line k: the next model step after the steps already shown above it (or the k-th step before checking)
function lineHint(p,k,res){
  const n=p.steps.length,fin=p.label&&p.label!=='Answer ='?`Last line: write the answer, ${p.label.trim()} …${p.unit?' '+p.unit.trim():''}`:'Last line: write the answer.';
  const ks=stepKeys(p);let j=k<ks.length?ks[k].i:n;   // before a check: line k is the k-th step that has maths
  if(res){
    const x=res.lines[k];
    if(x&&x.status==='carry'){const m=/line (\d+)/.exec(x.msg);return `Fix line ${m?m[1]:'above'} first: this line follows from it.`}
    const before=res.steps.filter(s=>s.line>=0&&s.line<k).pop();j=before?before.i+1:0;
    if(x&&(x.status==='ok'||x.status==='info')){const here=res.steps.find(s=>s.line===k);if(here)j=here.i+1}
    if(x&&x.status==='ok'&&k===res.answer.line&&res.answer.ok)return 'Well done: this is the answer.';
  }
  return j<n?stepHint(p.steps[j]):fin;
}

// ---------- lines and faint examples ----------
// how many lines the working needs: one for each step with maths, and one for the answer if the last step does not give it
function linesNeeded(p){
  const ks=stepKeys(p),known=problemKnowns(p),k=ks[ks.length-1];let fin=false;
  if(k){const g=k.keys[k.keys.length-1],s=g.sides[g.sides.length-1];fin=!freeVars([s],known).length&&mathClose(s.f(known),p.ans,s.dec,null)}
  return Math.max(1,ks.length+(fin?0:1));
}
const ghostText=h=>{let t=stepPlain(h).replace(/\((\w+)\)\/\((\w+)\)/g,'$1/$2').replace(/\^\(2\)/g,'²').replace(/\^\(3\)/g,'³').replace(/\^\((-?\w+)\)/g,'^$1').replace(/\s+/g,' ').trim();
  return t.replace(/^.*[A-Za-z][^:]*:\s+/,'').replace(/\s*\.$/,'').trim()};   // drop a prose label ("Brackets: 4"), not a time (5:50)
// the working of another question of the same type (other numbers), one step for each line
function exampleLines(p,n){
  for(let t=0;t<40&&p.skill&&G[p.skill];t++){let e;try{e=makeProblem(p.skill,mkR(rndSeed()),p.lv)}catch(_){continue}
    if(!writeOK(e)||e.ans===p.ans||linesNeeded(e)!==n)continue;
    const a=stepKeys(e).map(x=>ghostText(x.html));if(a.length<n)a.push(ansText(e).replace(/<[^>]+>/g,''));return a}
  return [];
}

// ---------- full screen (button, or F) ----------
document.addEventListener('keydown',e=>{
  if((e.key!=='f'&&e.key!=='F')||e.ctrlKey||e.metaKey||e.altKey||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||e.target.isContentEditable)return;
  const w=$('.wrfs');if(!w||$('#deck'))return;e.preventDefault();wrFull(w);
});
document.addEventListener('fullscreenchange',()=>{const b=$('.wrfull');if(b)b.textContent=document.fullscreenElement?'✕ Exit full screen':'⛶ Full screen'});
function wrFull(w){if(document.fullscreenElement)document.exitFullscreen();else if(w.requestFullscreen)w.requestFullscreen().catch(()=>{})}

// ---------- the ✍️ Write tab ----------
function writeTab(cid,l){
  const body=$('#tabBody'),skills=writeSkills(l);
  if(!skills.length){body.innerHTML='<p class="note">This topic has no questions to write out by hand. Try <b>Practice</b>.</p>';return}
  let skill=skills[0],lv=1,p,pad,last=null;
  const name=(s,i)=>l.makeup&&window.MAKEUP_SKILLS&&MAKEUP_SKILLS[s]?MAKEUP_SKILLS[s][0]:`Type ${l.skills.indexOf(s)+1}`;
  body.innerHTML=`<div class="wrfs"><div class="row wrbar">${skills.length>1?`<select class="wrsk" aria-label="Question type">${skills.map((s,i)=>`<option value="${s}">${name(s,i)}</option>`).join('')}</select>`:''}
      <select class="wrlv" aria-label="Level"><option value="0">Easy</option><option value="1" selected>Medium</option><option value="2">Hard</option></select>
      <button class="btn alt wrnew">New question</button><button class="btn alt wrfull" title="Full screen (F)">⛶ Full screen</button><span class="sp"></span><span class="note">Write <b>one step on each line</b> (💡 gives a hint for the line), then press <b>Check</b>.</span></div>
    <div class="q wrq"></div>
    <div class="wrtools row"><button class="wrtool on" data-t="pen">✏️ Pen</button><button class="wrtool" data-t="erase">🧽 Eraser</button><button class="btn alt wrundo">↶ Undo</button><button class="btn alt wrclear">Clear</button><button class="btn alt wradd">+ Line</button><span class="sp"></span><button class="btn wrcheck">Check my working ✔</button></div>
    <div class="wrpad"></div><div class="wrstat note" aria-live="polite"></div><div class="wrres"></div></div>`;
  pad=hwPad($('.wrpad',body),6);$('.wrpad',body).onchange=()=>{$('.wrstat',body).textContent=''};
  // a 💡 button at the end of every line; its hint shows in a bubble on that line (click again to hide)
  const hl=document.createElement('div');hl.className='wrhints';$('.wrpad',body).appendChild(hl);
  const hints=()=>{hl.innerHTML=Array.from({length:pad.n},(_,i)=>`<button class="wrhb" data-i="${i}" style="top:${i*pad.LH+pad.LH/2-17}px" title="Hint for line ${i+1}" aria-label="Hint for line ${i+1}">💡</button>`).join('');
    $$('.wrhb',hl).forEach(b=>b.onclick=()=>{const i=+b.dataset.i,old=$(`.wrbub[data-i="${i}"]`,hl);if(old){old.remove();b.classList.remove('on');return}
      hl.insertAdjacentHTML('beforeend',`<div class="wrbub" data-i="${i}" style="top:${i*pad.LH+8}px">${esc(lineHint(p,i,last&&last.r))}</div>`);b.classList.add('on')})};
  $('.wrfull',body).onclick=()=>wrFull($('.wrfs',body));
  const put=q=>{p=q;
    $('.wrq',body).innerHTML=`<div class="qh"><span class="qn">Write out the working</span><span class="lv">${p.level}</span></div><div class="qt">${p.text||''}</div>${p.eq?`<div class="eq">${p.eq}</div>`:''}${p.svg||''}<div class="note">Give the answer as ${esc(p.label&&p.label!=='Answer ='?p.label.replace(/\s*=\s*$/,' = …'):'a number')}${p.unit?` (${esc(p.unit.trim())})`:''} on the last line.</div>`;
    pad.clear();$('.wrres',body).innerHTML='';$('.wrstat',body).textContent='';last=null;
    const n=linesNeeded(p),ex=exampleLines(p,n);pad.lines(n);pad.ghosts(ex.length?ex:Array.from({length:n},(_,i)=>lineHint(p,i,null).replace(/^Last line: write the answer,?\s*/,'')||'answer'));hints();
  };
  const fresh=()=>{let q;for(let t=0;t<20;t++){q=makeProblem(skill,mkR(rndSeed()),lv);if(writeOK(q))break}put(q)};
  if($('.wrsk',body))$('.wrsk',body).onchange=e=>{skill=e.target.value;fresh()};
  $('.wrlv',body).onchange=e=>{lv=+e.target.value;fresh()};$('.wrnew',body).onclick=fresh;
  $$('.wrtool',body).forEach(b=>b.onclick=()=>{$$('.wrtool',body).forEach(x=>x.classList.toggle('on',x===b));pad.tool(b.dataset.t)});
  $('.wrundo',body).onclick=()=>pad.undo();$('.wrclear',body).onclick=()=>{pad.clear();$('.wrres',body).innerHTML=''};$('.wradd',body).onclick=()=>{pad.addLine();hints()};
  const stat=t=>{$('.wrstat',body).textContent=t};
  // the results: what was read (it can be changed), a mark for each line, the answer and the model solution
  function show(texts,warn){
    const r=checkWork(p,texts);last={texts,r};pad.marks(r.lines.map(x=>x.status));
    const icon={ok:'✓',bad:'✗',carry:'↷',info:'•',unread:'?'},used=texts.map((t,i)=>t.trim()?i:-1).filter(i=>i>=0);
    const shown=r.steps.filter(s=>s.line>=0).length;
    $('.wrres',body).innerHTML=(warn||'')+`<div class="q wrsum ${r.answer.ok&&r.first<0?'good':r.answer.ok?'mid':'badv'}">
        <div class="big">${r.answer.ok?(r.first<0?'✅ Right answer, and every line checks out.':'✅ Right answer, but a line has a mistake.'):r.first>=0?`❌ The first mistake is on line ${r.first+1}.`:'❌ The answer is not right yet.'}</div>
        <p>Answer: ${r.answer.ok?'<b>correct</b>':r.answer.val===null?'no answer found on the last line':`<b>${mathShow(r.answer.val)}</b> is not right`}. You showed <b>${shown} of ${r.steps.length}</b> steps of the model solution.</p></div>
      <div class="wrgrid"><div><h3>Your working</h3><table class="wrtab"><tbody>${used.map(i=>{const x=r.lines[i];return `<tr class="wr-${x.status}"><td class="wrn">${i+1}</td><td><input class="wrtxt" data-i="${i}" value="${esc(texts[i])}" aria-label="Line ${i+1} as read"></td><td class="wri">${icon[x.status]||''}</td><td class="wrm">${esc(x.msg||(x.status==='ok'?'Correct.':x.status==='info'?'Not checked.':''))} <button class="linkbtn wrhint" data-i="${i}">💡 Hint</button><span class="wrhtxt" hidden>${esc(lineHint(p,i,r))}</span></td></tr>`}).join('')}</tbody></table>
        <p class="note">This is what the reader saw. If it misread a line, correct it in the box and press <button class="btn alt wrre">Check again</button></p></div>
        <div><h3>Model solution</h3><ol class="wrsteps">${r.steps.map(s=>`<li class="${s.line>=0?'got':'miss'}">${s.html} <span class="wrwhere">${s.line>=0?`✓ line ${s.line+1}`:'○ not shown'}</span></li>`).join('')}<li class="final">Answer: <b>${ansText(p)}</b></li></ol>
        <p class="note">Steps you did in your head are fine; a ✓ shows where your working matches.</p></div></div>`;
    $('.wrre',body).onclick=()=>{const t=texts.slice();$$('.wrtxt',body).forEach(x=>t[+x.dataset.i]=x.value);show(t)};
    $$('.wrtxt',body).forEach(x=>x.onkeydown=e=>{if(e.key==='Enter')$('.wrre',body).click()});
    $$('.wrhint',body).forEach(b=>b.onclick=()=>{const t=b.nextElementSibling;t.hidden=!t.hidden});
    hints();   // the pad's hints now follow the checked working
  }
  $('.wrcheck',body).onclick=async()=>{
    const bands=pad.bands();if(!bands.some(b=>b.length)){stat('Write your working first: one step on each line.');return}
    const btn=$('.wrcheck',body);btn.disabled=true;
    try{
      stat('Loading the handwriting reader…');
      await htrLoad(f=>stat(`Downloading the handwriting reader: ${Math.round(f*100)}% (31 MB, only the first time)`));
      const texts=bands.map(()=>''),letters=problemLetters(p);let k=0;const todo=bands.filter(b=>b.length).length;
      for(let i=0;i<bands.length;i++)if(bands[i].length){stat(`Reading line ${i+1} (${++k} of ${todo})…`);texts[i]=texToPlain(await htrRead(lineImage(bands[i]),letters))}
      stat('');show(texts);
    }catch(e){
      stat('');typeIn(`<p class="fb no">The handwriting reader could not start (${esc(e&&e.message||e)}). It needs the internet the first time. Type your working below instead, one step in each box.</p>`);
    }finally{btn.disabled=false}
  };
  // typing instead of handwriting (if the reader cannot load)
  function typeIn(warn){
    $('.wrres',body).innerHTML=`${warn}<table class="wrtab"><tbody>${Array.from({length:pad.n},(_,i)=>`<tr><td class="wrn">${i+1}</td><td><input class="wrtxt" data-i="${i}" aria-label="Line ${i+1}"></td></tr>`).join('')}</tbody></table><p><button class="btn wrre">Check</button></p>`;
    $('.wrre',body).onclick=()=>show($$('.wrtxt',body).map(x=>x.value),warn);
  }
  window.WRITE={pad:()=>pad,problem:()=>p,show,last:()=>last,set:put};
  fresh();
}
