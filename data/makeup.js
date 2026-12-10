/* Make-up topic for Year 8: number and algebra. It is not in the Edupage plan, so it is kept out of data/y8.js
   (which tools/build_plans.py writes). It is added as the LAST chapter, because saved progress uses the topic number.
   makeup:true keeps it out of the final exam, the mixed review and the topic map. Its module test is the follow-up quiz. */
(()=>{
  const y8=window.PLANS.y8,all=y8.chapters.flatMap(c=>c.topics);
  // question type -> [name, the Year 8 topic to go back to]
  window.MAKEUP_SKILLS={
    mk_types:['Types of numbers','Types of numbers'],
    mk_factorise:['Factorising','Factorising linear expressions'],
    mk_subject:['Changing the subject','Formulae and changing the subject'],
    mk_eqFrac:['Equations with fractions','Solving equations and forming them from word problems'],
    mk_ineq:['Inequalities','Inequalities'],
    mk_square:['Squaring a negative number','Substitution'],
    mk_bracket:['A minus in front of a bracket','Expressions and expanding brackets'],
    mk_like:['Like terms','Algebra basic rules'],
    mk_prime:['Prime factors','Factors and prime factors'],
    y8_sigfig:['Significant figures','Significant figures'],
  };
  const first=t=>{const x=all.find(a=>a.title===t);return x&&x.videos?[x.videos[0]]:[]};
  const seen=new Set(),videos=Object.values(MAKEUP_SKILLS).flatMap(s=>first(s[1])).filter(v=>!seen.has(v[0])&&seen.add(v[0]));
  y8.chapters.push({title:'Make-up',makeup:true,goals:[],topics:[{title:'Make-up: number and algebra',plan:'MAKE-UP NUMBER ALGEBRA CATCH UP QUIZ',lessons:'',nLessons:1,skills:Object.keys(MAKEUP_SKILLS),...(videos.length?{videos}:{})}]});
  const fr=(n,d)=>`<span class="frac"><span>${n}</span><span>${d}</span></span>`;
  // "Spot the mistake" slides: [name, wrong working, why it is wrong, right working]
  window.MAKEUP_FIXES=[
    ['Number',[
      ['Types of numbers','√36 is irrational, because it has a root.','Work out the root first.','√36 = 6, so it is natural, an integer and rational.<br>√13 = 3.6055… never ends: irrational.'],
      ['Prime factors','60 = 6 × 10','6 and 10 are factors, but they are not prime. Keep going.','60 = 2 × 3 × 2 × 5 = 2² × 3 × 5'],
      ['Significant figures','0.00518 to 2 s.f. = 0.01','Zeros at the front do not count. Start at the first digit that is not 0.','0.00<b>51</b>8 ≈ 0.0052'],
    ]],
    ['Expressions',[
      ['Squaring a negative number','(−7)² = −49','It means (−7) × (−7). Negative × negative = positive.','(−7)² = 49'],
      ['A minus in front of a bracket','−5(x − 3) = −5x − 15','The −5 multiplies the −3 too: −5 × (−3) = +15.','−5(x − 3) = −5x + 15'],
      ['Like terms','4x + 9 = 13x','4x has an x and 9 does not. They cannot be joined.','4x + 9 stays as it is.<br>4x + 9 + 2x = 6x + 9'],
      ['Factorising','20x² + 30x = 10(2x² + 3x)','Both terms still have an x. Take it out too.','20x² + 30x = 10x(2x + 3)<br>Check: expand it again.'],
    ]],
    ['Equations, formulae and inequalities',[
      ['Changing the subject',`y = 6x + 11<br>x = ${fr('y',6)} − 11`,'Undo + 11 first. Then divide the whole side by 6.',`y − 11 = 6x<br>x = ${fr('y − 11',6)}`],
      ['Equations with fractions',`${fr('x',4)} + 3 = 8<br>x + 3 = 32`,'× 4 must reach every term, the 3 too. It is easier to undo + 3 first.',`${fr('x',4)} = 5<br>x = 20`],
      ['Inequalities','−2x &lt; 10<br>x &lt; −5','Dividing by a negative number turns the sign round. Never change the sign to =.','−2x &lt; 10<br>x &gt; −5'],
    ]],
  ];
  if(window.EXTRAS)EXTRAS['Make-up: number and algebra']={
    fact:'In 1999 NASA lost the Mars Climate Orbiter because one team used metric units and the other did not. Nobody found the mistake in time.',
    use:'Programmers, engineers and pharmacists all check their work for mistakes. Finding your own mistake and fixing it is a real job skill.',videos:[]};
  if(window.KEYWORDS)KEYWORDS.T['Make-up: number and algebra']=['irrational','pfact','liketerms','factorise','subject','inequality'];
})();
