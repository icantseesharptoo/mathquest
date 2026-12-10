/* Question types for the Year 8 make-up topic (data/makeup.js). Each one goes for a common mistake:
   the wrong options are the answers that mistake gives. Needs lib.js and g_y8.js (mc8). */
const mk4=(...a)=>{const p=mc8(...a);return p.choices.length===4?p:null};   // null = makeProblem tries again
const mkCop=(a,b)=>gcd(a,b)===1;

G.mk_types=(r,lv)=>{
  const sq=r.int(2,12),ns=pick(r,[3,6,7,10,11,14,15,19]),d=pick(r,[3,5,7,8,9]),n=r.int(1,d-1),dc=`${r.int(0,4)}.${r.int(1,9)}`,k=r.int(2,9),m=r.int(2,5);
  if(!mkCop(n,d))return null;
  const pool=[[`√${sq*sq}`,0,`√${sq*sq} = ${sq}`],[`−${k}`,1,`−${k} is a whole number below zero`],[`−√${sq*sq}`,1,`−√${sq*sq} = −${sq}`],[`${k*m}/${m}`,0,`${k*m}/${m} = ${k}`],
    [`${n}/${d}`,2,`${n}/${d} is a fraction that is not a whole number`],[dc,2,`${dc} = ${Math.round(dc*10)}/10`],[`√${ns}`,3,`√${ns} = ${String(Math.sqrt(ns)).slice(0,6)}… never ends or repeats`],['π',3,'π = 3.14159… never ends or repeats']];
  if(lv===0){const c=pick(r,[pool[6],pool[7]]);return mk4(r,'Which of these numbers is <b>irrational</b>?',c[0],r.shuffle([pool[0],pool[1],pool[2],pool[4],pool[5]]).slice(0,3).map(x=>x[0]),
    ['Work out each root first. A root that gives a whole number is rational.',`${c[2]}, so <b>${c[0]}</b> is irrational.`],{hint:'Work out the roots first.'})}
  const S=['natural numbers','integers','rational numbers','irrational numbers'];
  if(lv===1){const c=pick(r,pool);return MC(`Which is the <b>smallest</b> set that <b>${c[0]}</b> belongs to?`,S.map(cap),c[1],['Work out the number first, then try the sets in order: natural, integer, rational, irrational.',`${c[2]}.`,`Smallest set: <b>${S[c[1]]}</b>`],{hint:'Work out the number first.'})}
  const six=r.shuffle(pool).slice(0,6),q=pick(r,[1,2]),yes=six.filter(x=>x[1]<=q);
  return Qn({text:`How many of these numbers are <b>${S[q]}</b>?`,eq:six.map(x=>x[0]).join(', &nbsp;'),label:'How many =',ans:yes.length,
    steps:[q===1?'Integers are whole numbers: positive, negative or zero.':'Rational numbers can be written as a fraction. Every integer is rational too.',...six.map(x=>`${x[2]}: ${x[1]<=q?'yes ✓':'no ✗'}`),`<b>${yes.length}</b> of the 6 numbers`],hint:'Work out the roots and fractions first.'});
};

G.mk_prime=(r,lv)=>{
  const a=r.int(2,4),b=r.int(1,2),p=pick(r,[5,7,11]),N=2**a*3**b*p,I=(x,e)=>e===1?`${x}`:`${x}<sup>${e}</sup>`,ok=`${I(2,a)} × ${I(3,b)} × ${p}`;
  if(N>600||a===b)return null;
  const st=[`Divide by primes only: 2, 3, 5, 7, 11 …`,`${N} = ${[...Array(a).fill(2),...Array(b).fill(3),p].join(' × ')}`];
  if(lv===0)return mk4(r,`Which is <b>${N}</b> written as a <b>product of prime factors</b>?`,ok,r.shuffle([`4 × ${N/4}`,`1 × ${N}`,`${I(2,a-1)} × 6 × ${b>1?'3 × ':''}${p}`,`${I(2,a)} + ${I(3,b)} + ${p}`]),[...st,`= <b>${ok}</b>`],{hint:'Every number in the product must be prime.'});
  if(lv===1)return Qn({text:`<b>${N} = 2<sup>n</sup> × ${I(3,b)} × ${p}</b>. Find <b>n</b>.`,label:'n =',ans:a,steps:[...st,`There are ${a} twos: n = <b>${a}</b>`],hint:'Draw a factor tree and count the twos.'});
  const c=r.int(1,a-1),q=pick(r,[5,7,11].filter(x=>x!==p)),B=2**c*3*q;
  return Qn({text:`Use prime factors to find the <b>highest common factor</b> of <b>${N}</b> and <b>${B}</b>.`,label:'HCF =',ans:2**c*3,steps:[`${N} = ${ok}`,`${B} = ${I(2,c)} × 3 × ${q}`,`Take what they share: ${I(2,c)} × 3 = <b>${2**c*3}</b>`],hint:'Write both as products of primes and take the shared ones.'});
};

G.mk_square=(r,lv)=>{
  const n=r.int(2,12);
  if(lv===0){const b=r.int(1,20);return Qn({text:'Work out.',eq:`(−${n})² + ${b}`,ans:n*n+b,steps:[`(−${n})² = (−${n}) × (−${n}) = +${n*n}`,`${n*n} + ${b} = <b>${n*n+b}</b>`],hint:'negative × negative = positive'})}
  const v=pick(r,['x','a','p','t']),m=r.int(2,9),c=r.int(2,6);
  if(lv===1)return Qn({text:`<b>${v} = −${m}</b>. Work out the value of`,eq:`${v}² − ${c}`,ans:m*m-c,steps:[`Put the negative number in a bracket: (−${m})² − ${c}`,`(−${m})² = +${m*m}`,`${m*m} − ${c} = <b>${M(m*m-c)}</b>`],hint:`Write (−${m})², with the bracket.`});
  return Qn({text:`<b>${v} = −${m}</b>. Work out the value of`,eq:`2${v}² − ${c}${v}`,ans:2*m*m+c*m,steps:[`2 × (−${m})² − ${c} × (−${m})`,`Square first: 2 × ${m*m} = ${2*m*m}`,`−${c} × (−${m}) = +${c*m}`,`${2*m*m} + ${c*m} = <b>${2*m*m+c*m}</b>`],hint:'Square first. Then negative × negative = positive.'});
};

G.mk_like=(r,lv)=>{
  const a=r.int(3,9),b=r.int(2,9),c=r.int(2,a-1),d=r.int(2,9);
  if(lv===0)return mk4(r,`Simplify <b>${a}x + ${b} + ${c}x</b>.`,`${a+c}x + ${b}`,[`${a+b+c}x`,`${a+c}x² + ${b}`,`${a+b}x + ${c}`],[`Like terms: ${a}x and ${c}x. The number ${b} has no x, so it stays on its own.`,`<b>${a+c}x + ${b}</b>`],{hint:'Only join terms with the same letter.'});
  if(lv===1)return mk4(r,`Simplify <b>${a}x² + ${b}x − ${c}x²</b>.`,`${cx(a-c,'x²')} + ${b}x`,[`${cx(a+b-c,'x²')}`,`${cx(a+b-c,'x³')}`,`${a+c}x² + ${b}x`],[`x² and x are not like terms.`,`${a}x² − ${c}x² = ${cx(a-c,'x²')}`,`<b>${cx(a-c,'x²')} + ${b}x</b>`],{hint:'x² and x are different kinds of term.'});
  if(b===d)return null;
  const y=k=>`${k<0?'−':'+'} ${cx(Math.abs(k),'y')}`,X=cx(a-c,'x');
  return mk4(r,`Simplify <b>${a}x + ${b}y − ${c}x − ${d}y</b>.`,`${X} ${y(b-d)}`,[`${X} + ${b+d}y`,`${X} ${y(d-b)}`,`${a+c}x ${y(b-d)}`],[`The sign in front belongs to the term.`,`x terms: ${a}x − ${c}x = ${X}`,`y terms: ${b}y − ${d}y = ${cx(b-d,'y')}`,`<b>${X} ${y(b-d)}</b>`],{hint:'Keep the sign in front of each term with it.'});
};

G.mk_bracket=(r,lv)=>{
  const a=r.int(2,9),b=r.int(2,9);
  if(lv===0)return mk4(r,`Expand <b>−${a}(x − ${b})</b>.`,`−${a}x + ${a*b}`,[`−${a}x − ${a*b}`,`−${a}x − ${b}`,`${a}x − ${a*b}`],[`−${a} × x = −${a}x`,`−${a} × (−${b}) = +${a*b}`,`<b>−${a}x + ${a*b}</b>`],{hint:'negative × negative = positive'});
  const p=r.int(2,6),q=r.int(2,4),c=r.int(1,8),d=r.int(2,5),e=r.int(1,8),X=p*q-d,K=-p*c+d*e;
  if(X<2||K===0||d===p-1)return null;
  const ex=`${p}(${q}x − ${c}) − ${d}(x − ${e})`,st=[`First bracket: ${p*q}x − ${p*c}`,`Second bracket: −${d} × x = −${d}x and −${d} × (−${e}) = +${d*e}`,`${p*q}x − ${p*c} − ${d}x + ${d*e}`];
  if(lv===1)return mk4(r,`Expand and simplify <b>${ex}</b>.`,lin(X,K),[lin(X,-p*c-d*e),lin(p*q+d,K),lin(X,-K)],[...st,`<b>${lin(X,K)}</b>`],{hint:`−${d} multiplies both terms in its bracket.`});
  return Qn({text:`Expand and simplify <b>${ex}</b>. What is the <b>number term</b> (the term without x, with its sign)?`,label:'Number term =',ans:K,steps:[...st,`= ${lin(X,K)}, so the number term is <b>${M(K)}</b>`],hint:`−${d} multiplies both terms in its bracket.`});
};

G.mk_factorise=(r,lv)=>{
  const k=pick(r,[4,6,8,9,10,12]),a=r.int(2,5),b=r.int(4,9),s=k%2?3:2;
  if(!mkCop(a,b))return null;
  if(lv===0)return mk4(r,`Factorise <b>fully</b>: <b>${k*a}x + ${k*b}</b>`,`${k}(${a}x + ${b})`,[`${s}(${k/s*a}x + ${k/s*b})`,`${k}(${a}x + ${k*b})`,`${k}x(${a} + ${b})`],[`The highest common factor of ${k*a} and ${k*b} is ${k}.`,`${k*a}x ÷ ${k} = ${a}x and ${k*b} ÷ ${k} = ${b}`,`<b>${k}(${a}x + ${b})</b>. Check by expanding.`],{hint:'Use the highest common factor, not just any common factor.'});
  const st=[`Numbers: the highest common factor of ${k*a} and ${k*b} is ${k}.`,`Letters: both terms have an x. So take out ${k}x.`,`${k*a}x² ÷ ${k}x = ${a}x and ${k*b}x ÷ ${k}x = ${b}`];
  if(lv===1)return mk4(r,`Factorise <b>fully</b>: <b>${k*a}x² − ${k*b}x</b>`,`${k}x(${a}x − ${b})`,[`${k}(${a}x² − ${b}x)`,`x(${k*a}x − ${k*b})`,`${k}x(${a}x − ${k*b})`],[...st,`<b>${k}x(${a}x − ${b})</b>. Check by expanding.`],{hint:'Take out the number and the letter.'});
  return Qn({text:`Factorise <b>fully</b>: <b>${k*a}x² − ${k*b}x = px(qx − r)</b>. Find the value of <b>r</b>.`,label:'r =',ans:b,steps:[...st,`${k}x(${a}x − ${b}), so r = <b>${b}</b>`],hint:'p must be the highest common factor of the two numbers.'});
};

G.mk_subject=(r,lv)=>{
  const [y,x]=pick(r,[['y','x'],['C','n'],['T','h'],['W','d']]),a=r.int(2,9),b=r.int(2,12),eq=t=>`${x} = ${t}`,q=`Make <b>${x}</b> the subject of`;
  if(a===b)return null;
  if(lv===0)return mk4(r,`${q} <b>${y} = ${a}${x} + ${b}</b>.`,eq(fr(`${y} − ${b}`,a)),[eq(`${fr(y,a)} − ${b}`),eq(fr(`${y} + ${b}`,a)),eq(`${a}(${y} − ${b})`)],[`Subtract ${b} from both sides: ${y} − ${b} = ${a}${x}`,`Divide the <b>whole</b> side by ${a}: <b>${eq(fr(`${y} − ${b}`,a))}</b>`],{hint:`Undo + ${b} first, then × ${a}.`});
  if(lv===1)return mk4(r,`${q} <b>${y} = ${fr(x,a)} − ${b}</b>.`,eq(`${a}(${y} + ${b})`),[eq(`${a}${y} + ${b}`),eq(`${a}(${y} − ${b})`),eq(fr(`${y} + ${b}`,a))],[`Add ${b} to both sides: ${y} + ${b} = ${fr(x,a)}`,`Multiply the <b>whole</b> side by ${a}: <b>${eq(`${a}(${y} + ${b})`)}</b>`],{hint:`Undo − ${b} first, then ÷ ${a}.`});
  const z=pick(r,['k','m','g']);
  return mk4(r,`${q} <b>${y} = ${a}${x} − ${b}${z}</b>.`,eq(fr(`${y} + ${b}${z}`,a)),[eq(fr(`${y} − ${b}${z}`,a)),eq(`${fr(y,a)} + ${b}${z}`),eq(`${a}(${y} + ${b}${z})`)],[`Treat ${b}${z} like a number. Add it to both sides: ${y} + ${b}${z} = ${a}${x}`,`Divide the <b>whole</b> side by ${a}: <b>${eq(fr(`${y} + ${b}${z}`,a))}</b>`],{hint:`Move ${b}${z} first.`});
};

G.mk_eqFrac=(r,lv)=>{
  const a=r.int(2,7),b=r.int(1,12),t=nz(r,-5,9);
  if(lv===0)return Qn({text:'Solve the equation.',eq:`${fr('x',a)} + ${b} = ${M(t+b)}`,label:'x =',ans:a*t,steps:[`Subtract ${b} from both sides: ${fr('x',a)} = ${M(t)}`,`Multiply both sides by ${a}: x = <b>${M(a*t)}</b>`],hint:`Undo + ${b} first.`});
  const x=nz(r,-6,9),p=r.int(2,5),v=nz(r,-4,6),q=a*v-p*x;
  if(q===0||Math.abs(q)>15)return null;
  if(lv===1)return Qn({text:'Solve the equation.',eq:`${fr(lin(p,q),a)} = ${M(v)}`,label:'x =',ans:x,steps:[`Multiply both sides by ${a}: ${lin(p,q)} = ${M(a*v)}`,`${p}x = ${M(a*v-q)}`,`x = <b>${M(x)}</b>`],hint:'Remove the fraction first.'});
  const c=r.int(2,7),m=r.int(2,5),s=c*v-m*x,A=c*p-a*m,B=a*s-c*q;
  if(a===c||s===0||Math.abs(s)>15||A===0)return null;
  return Qn({text:'Solve the equation.',eq:`${fr(lin(p,q),a)} = ${fr(lin(m,s),c)}`,label:'x =',ans:x,steps:[`Multiply both sides by ${a} and by ${c}. Use brackets: ${c}(${lin(p,q)}) = ${a}(${lin(m,s)})`,`Expand: ${lin(c*p,c*q)} = ${lin(a*m,a*s)}`,`Collect: ${cx(A,'x')} = ${M(B)}`,`x = <b>${M(x)}</b>`],hint:'Multiply each top by the other bottom, with brackets.'});
};

G.mk_ineq=(r,lv)=>{
  const S=['&lt;','&gt;','≤','≥'],F={'&lt;':'&gt;','&gt;':'&lt;','≤':'≥','≥':'≤'},s=pick(r,S),f=F[s],a=r.int(2,8),k=nz(r,-5,9),b=r.int(5,15);
  if(lv===0)return mk4(r,`Solve <b>${a}x + ${b} ${s} ${M(a*k+b)}</b>.`,`x ${s} ${M(k)}`,[`x = ${M(k)}`,`x ${f} ${M(k)}`,`x ${s} ${M(a*k)}`],[`Subtract ${b}: ${a}x ${s} ${M(a*k)}`,`Divide by ${a} (positive, so the sign stays): <b>x ${s} ${M(k)}</b>`],{hint:'Solve it like an equation, but keep the inequality sign in every line.'});
  if(lv===1)return mk4(r,`Solve <b>${b} − ${a}x ${s} ${M(b-a*k)}</b>.`,`x ${f} ${M(k)}`,[`x ${s} ${M(k)}`,`x = ${M(k)}`,`x ${f} ${M(-k)}`],[`Subtract ${b}: −${a}x ${s} ${M(-a*k)}`,`Divide by −${a}. Dividing by a negative <b>turns the sign round</b>: <b>x ${f} ${M(k)}</b>`],{hint:'Dividing by a negative number turns the sign round.'});
  const K=r.int(2,8),p=r.int(2,5),g=r.int(1,3),q=r.int(1,6),d=p*q-g*K,eqs=r.chance(.5),sg1=eqs?'≥':'&gt;',sg2=eqs?'≤':'&lt;',n=eqs?K:K-1;
  if(d===0)return null;
  return Qn({text:`How many <b>positive integers</b> satisfy <b>${p}(x + ${q}) ${sg1} ${lin(p+g,d)}</b>?`,label:'How many =',ans:n,steps:[`Expand: ${p}x + ${p*q} ${sg1} ${lin(p+g,d)}`,`Subtract ${p}x ${d<0?'and add':'and subtract'} ${Math.abs(d)}: ${g*K} ${sg1} ${cx(g,'x')}`,`So x ${sg2} ${K}`,`Positive integers: ${Array.from({length:n},(_,i)=>i+1).join(', ')}. That is <b>${n}</b>.`],hint:'Solve it first, then list 1, 2, 3 …'});
};
