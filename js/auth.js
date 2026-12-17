/* Accounts with Firebase (only when js/firebase-config.js has a config; otherwise the site is open to everyone).
   - Students register with a username, their name and Year 8 or Year 10 (and a password). They see only their year.
   - Teachers register with an e-mail address that is on the list in Firestore (config/teachers). They see everything
     and get the 👩‍🏫 Students page.
   Firestore keeps one small document per user, users/<uid>:
     {role, name, username (students), year (students), solved: total correct answers, t: {y8_5: correct answers in
      that topic, …}, m: {y8_5: date the topic was passed on the topic map, …}, x: {y8_m1: best result in that test, …},
      last: time of the last update}
   A teacher's seating plans, with the students' leaderboard scores, are in seatplans/<uid>, which only that teacher can read (see seats.js).
   Nothing else is sent: no answers, no questions. Correct answers are added up in the browser and
   sent at most every 15 seconds (and when the page is closed). */
const FB_SDK='https://www.gstatic.com/firebasejs/10.12.2';
const AUTH={on:!!(window.FIREBASE_CONFIG&&window.FIREBASE_CONFIG.apiKey),ready:false,user:null,profile:null,db:null,err:'',busy:false,pending:{n:0,t:{}},pendingX:{},timer:0};
const isTeacher=()=>!AUTH.on||!!(AUTH.profile&&AUTH.profile.role==='teacher');
const isStudent=()=>AUTH.on&&!!(AUTH.profile&&AUTH.profile.role==='student');
const allowedCourses=()=>isTeacher()?COURSE_IDS:AUTH.profile&&COURSE_IDS.includes(AUTH.profile.year)?[AUTH.profile.year]:[];
const canSee=cid=>allowedCourses().includes(cid);
const studentEmail=u=>`${u}@${window.STUDENT_EMAIL_DOMAIN||'students.mathquest.local'}`;
// teachers made in the Firebase console can sign in with a username too: <username>@teachers.mathquest.local
const teacherEmail=u=>`${u}@${window.TEACHER_EMAIL_DOMAIN||'teachers.mathquest.local'}`;
const USERNAME_RE=/^[a-z0-9_.]{3,20}$/;

function fbScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('could not load '+src.split('/').pop()));document.head.appendChild(s)})}
async function authInit(){
  try{
    for(const m of ['app','auth','firestore'])await fbScript(`${FB_SDK}/firebase-${m}-compat.js`);
    firebase.initializeApp(window.FIREBASE_CONFIG);AUTH.db=firebase.firestore();
    firebase.auth().onAuthStateChanged(async u=>{
      AUTH.user=u;if(AUTH.busy)return;   // registration writes the profile itself
      AUTH.profile=null;
      if(u){try{const d=await AUTH.db.collection('users').doc(u.uid).get();
        if(d.exists){AUTH.profile=d.data();AUTH.err='';
          // a student's mastered topics come from their account, so on a shared computer nobody gets someone else's
          if(AUTH.profile.role==='student'){ST.mastered={...(AUTH.profile.m||{})};saveState()}}
        // a teacher account made in the Firebase console (for example the main teacher) gets its profile at the first
        // sign-in; the rules allow it only for e-mail addresses on the teacher list
        else if(!String(u.email).endsWith('@'+(window.STUDENT_EMAIL_DOMAIN||'students.mathquest.local'))){
          const prof={role:'teacher',name:u.displayName||(u.email===teacherEmail('teacher')?'Main teacher':String(u.email).split('@')[0]),solved:0,t:{}};
          try{await AUTH.db.collection('users').doc(u.uid).set({...prof,last:firebase.firestore.FieldValue.serverTimestamp()});AUTH.profile=prof;AUTH.err=''}
          catch(e){AUTH.err=authMsg(e);await firebase.auth().signOut();return}}
        else{AUTH.err='This account has no profile: it may have been removed by a teacher.';await firebase.auth().signOut();return}}
        catch(e){AUTH.err='Could not load your account: '+e.message}}
      AUTH.ready=true;authUI();route();if(typeof seatSync==='function')seatSync();
    });
  }catch(e){AUTH.err=`Could not reach the sign-in service (${e.message}). Check the internet connection, then reload the page.`;AUTH.ready=true;authUI();route()}
}

// ---------- counting correct answers ----------
// key: a topic ('y8-5'), an exam id ('y8-m1') or null; n: how many correct answers
function countSolved(key,n=1){
  if(!isStudent()||!(n>0))return;
  const P=AUTH.pending;P.n+=n;if(key){const k=String(key).replace(/-/g,'_');P.t[k]=(P.t[k]||0)+n}
  AUTH.profile.solved=(AUTH.profile.solved||0)+n;authUI();
  if(!AUTH.timer)AUTH.timer=setTimeout(flushSolved,15000);
}
function flushSolved(){
  clearTimeout(AUTH.timer);AUTH.timer=0;const P=AUTH.pending;
  if(!P.n||!AUTH.db||!AUTH.user)return;
  const inc=firebase.firestore.FieldValue.increment,upd={solved:inc(P.n),last:firebase.firestore.FieldValue.serverTimestamp()};
  for(const [k,v] of Object.entries(P.t))upd['t.'+k]=inc(v);
  AUTH.pending={n:0,t:{}};
  AUTH.db.collection('users').doc(AUTH.user.uid).update(upd).catch(()=>{   // try again later, nothing is lost
    const Q=AUTH.pending;Q.n+=P.n;for(const [k,v] of Object.entries(P.t))Q.t[k]=(Q.t[k]||0)+v;if(!AUTH.timer)AUTH.timer=setTimeout(flushSolved,30000)});
}
// a topic passed (or un-marked) on the topic map: m.<key> = the date, so the teacher sees it on the Students page
function syncMastered(key,date){
  if(!isStudent()||!AUTH.db||!AUTH.user)return;const k=String(key).replace(/-/g,'_'),F=firebase.firestore.FieldValue;
  AUTH.profile.m=AUTH.profile.m||{};if(date)AUTH.profile.m[k]=date;else delete AUTH.profile.m[k];
  AUTH.db.collection('users').doc(AUTH.user.uid).update({['m.'+k]:date||F.delete(),last:F.serverTimestamp()}).catch(()=>{});
}
// a test submitted online: x.<id> = {b: best %, s and n: the score and number of questions of that best try,
// a: attempts, l: last %, d: date of the last try}. The teacher sees these on the Students page (Test results).
const resultPct=(s,n)=>n?Math.round(s/n*100):0;
function recordExam(id,score,total){
  if(!isStudent())return;const k=String(id).replace(/-/g,'_'),P=AUTH.profile;P.x=P.x||{};
  const o=P.x[k]||{},p=resultPct(score,total),better=p>=(o.b||0);
  const e={b:Math.max(o.b||0,p),s:better?score:o.s,n:better?total:o.n,a:(o.a||0)+1,l:p,d:new Date().toISOString().slice(0,10)};
  P.x[k]=e;AUTH.pendingX[k]=e;flushResults();
}
function flushResults(){
  const X=AUTH.pendingX,ks=Object.keys(X);if(!ks.length||!AUTH.db||!AUTH.user)return;
  const upd={last:firebase.firestore.FieldValue.serverTimestamp()};ks.forEach(k=>{upd['x.'+k]=X[k];delete X[k]});
  AUTH.db.collection('users').doc(AUTH.user.uid).update(upd).catch(()=>{   // try again later; a newer result wins
    ks.forEach(k=>{if(!AUTH.pendingX[k])AUTH.pendingX[k]=upd['x.'+k]});setTimeout(flushResults,30000)});
}
// anyone signed in may change the name shown for them
async function renameMe(){
  const P=AUTH.profile;if(!P||!AUTH.db)return;const n=prompt('Your name',P.name);if(n==null)return;const name=n.trim().slice(0,40);
  if(!name||name===P.name)return;
  try{await AUTH.db.collection('users').doc(AUTH.user.uid).update({name,last:firebase.firestore.FieldValue.serverTimestamp()});P.name=name;authUI()}
  catch(e){alert('Could not change the name: '+e.message)}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){flushSolved();flushResults()}});

// ---------- header: who is signed in ----------
function authUI(){
  const h=$('header.top');if(!h)return;let w=$('#who');
  if(!w){w=document.createElement('span');w.id='who';h.insertBefore(w,$('#themeBtn')||null)}
  const P=AUTH.profile;
  w.innerHTML=!AUTH.on||!P?'':`<button class="whoname linkbtn" id="rename" title="Change your name">${P.role==='teacher'?'👩‍🏫':'🎓'} ${esc(P.name)}</button><small>${P.role==='teacher'?'Teacher':course(P.year).name+' · ✔ '+(P.solved||0)+' solved'}</small><button class="ghost" id="signout">Sign out</button>`;
  const rn=$('#rename');if(rn)rn.onclick=renameMe;
  const so=$('#signout');if(so)so.onclick=async()=>{flushSolved();await firebase.auth().signOut();location.hash='#/'};
  const tm=$('header details.tools');if(tm)tm.hidden=AUTH.on&&!P;
  $$('header nav a[data-nav]').forEach(a=>{const c=a.dataset.nav;a.hidden=AUTH.on&&(!P||(COURSE_IDS.includes(c)&&!canSee(c)))});
  let st=$('header nav a[data-nav=students]');
  if(AUTH.on&&P&&P.role==='teacher'&&!st){st=document.createElement('a');st.href='#/students';st.dataset.nav='students';st.textContent='Students';$('header nav').appendChild(st)}
  if(st&&!(AUTH.on&&P&&P.role==='teacher'))st.remove();
  if(typeof refreshTools==='function')refreshTools();
  if(typeof shortsSync==='function')shortsSync();
  if(typeof lbDraw==='function')lbDraw();
}

// ---------- sign in and registration ----------
const AUTH_ERR={'auth/invalid-credential':'Wrong username, e-mail or password.','auth/wrong-password':'Wrong password.','auth/user-not-found':'There is no account with that username or e-mail.',
  'auth/email-already-in-use':'That username or e-mail is already taken.','auth/weak-password':'The password needs at least 6 characters.','auth/invalid-email':'That e-mail address is not valid.',
  'auth/too-many-requests':'Too many tries. Wait a minute, then try again.','auth/network-request-failed':'No internet connection.','permission-denied':'This e-mail address is not on the teacher list. Ask the person who runs the site to add it.'};
const authMsg=e=>AUTH_ERR[e&&e.code]||(e&&e.message)||String(e);
function authPage(mode){
  setNav('');mode=['student','teacher'].includes(mode)?mode:'login';
  const tab=(m,t)=>`<a href="#/register/${m}" class="${mode===m?'on':''}">${t}</a>`;
  app.innerHTML=`<div class="authbox"><h1>MathQuest</h1>
    <div class="tabs authtabs"><a href="#/login" class="${mode==='login'?'on':''}">Sign in</a>${tab('student','New student')}${tab('teacher','New teacher')}</div>
    ${AUTH.err?`<p class="fb no autherr">${esc(AUTH.err)}</p>`:''}
    ${mode==='login'?`<form class="authform" data-f="login"><label>Username or e-mail<input name="id" autocomplete="username" required></label>
      <label>Password<input name="pw" type="password" autocomplete="current-password" required></label><button class="btn">Sign in</button></form>`
    :mode==='student'?`<form class="authform" data-f="student"><label>Username<input name="u" autocomplete="username" required minlength="3" maxlength="20" pattern="[A-Za-z0-9_.]{3,20}" placeholder="e.g. tiger_7"><small>3–20 letters, digits, _ or . — you sign in with it</small></label>
      <label>Name<input name="name" required maxlength="40" autocomplete="name"></label>
      <fieldset class="yearpick"><legend>Year</legend>${COURSE_IDS.map((c,i)=>`<label><input type="radio" name="year" value="${c}" ${i?'':'checked'}> ${course(c).name}</label>`).join('')}</fieldset>
      <label>Password<input name="pw" type="password" autocomplete="new-password" required minlength="6"><small>at least 6 characters</small></label>
      <p class="note">Only your username, name, year and how many problems you solve are saved.</p><button class="btn">Create student account</button></form>`
    :`<form class="authform" data-f="teacher"><label>Name<input name="name" required maxlength="40" autocomplete="name"></label>
      <label>E-mail<input name="email" type="email" required autocomplete="email"></label>
      <label>Password<input name="pw" type="password" autocomplete="new-password" required minlength="6"></label>
      <p class="note">Your e-mail must be on the teacher list in Firestore (config/teachers).</p><button class="btn">Create teacher account</button></form>`}</div>`;
  const f=$('.authform'),btn=$('button',f);
  const fail=e=>{AUTH.busy=false;AUTH.err=authMsg(e);btn.disabled=false;authPage(mode)};
  f.onsubmit=async e=>{e.preventDefault();if(!window.firebase){AUTH.err='The sign-in service is not loaded yet.';return authPage(mode)}
    btn.disabled=true;AUTH.err='';const A=firebase.auth();
    try{
      if(mode==='login'){const id=f.id.value.trim().toLowerCase();
        if(id.includes('@'))await A.signInWithEmailAndPassword(id,f.pw.value);
        // a username: a student first, then a teacher made in the console (such as the main teacher "teacher")
        else try{await A.signInWithEmailAndPassword(studentEmail(id),f.pw.value)}
          catch(err){if(!/invalid-credential|user-not-found|wrong-password|invalid-login/.test(err.code||''))throw err;await A.signInWithEmailAndPassword(teacherEmail(id),f.pw.value)}
        return}
      let prof,email;
      if(mode==='student'){const u=f.u.value.trim().toLowerCase();if(!USERNAME_RE.test(u))throw new Error('The username can only have letters, digits, _ and . (3–20 of them).');
        if(/^(teacher|admin)/.test(u))throw new Error('That username is kept for teachers. Choose another one.');
        prof={role:'student',username:u,name:f.name.value.trim(),year:f.year.value,solved:0,t:{}};email=studentEmail(u)}
      else{prof={role:'teacher',name:f.name.value.trim(),solved:0,t:{}};email=f.email.value.trim().toLowerCase()}
      if(!prof.name)throw new Error('Enter your name.');
      AUTH.busy=true;const cred=await A.createUserWithEmailAndPassword(email,f.pw.value);
      try{await AUTH.db.collection('users').doc(cred.user.uid).set({...prof,last:firebase.firestore.FieldValue.serverTimestamp()})}
      catch(err){await cred.user.delete().catch(()=>A.signOut());throw err}   // not allowed: remove the half-made account
      AUTH.busy=false;AUTH.user=cred.user;AUTH.profile=prof;AUTH.ready=true;authUI();location.hash='#/';route();
    }catch(err){fail(err)}};
}

// ---------- teachers: the students and how many problems they solved ----------
async function studentsPage(){
  setNav('students');
  if(!AUTH.on){app.innerHTML=`<h1>Students</h1><p>Accounts are turned off. Add a Firebase config in <code>js/firebase-config.js</code> to use them (see README).</p>`;return}
  if(!isTeacher()){location.hash='#/';return}
  app.innerHTML='<h1>Students</h1><p class="note">Loading…</p>';
  let list=[];
  try{const q=await AUTH.db.collection('users').where('role','==','student').get();list=q.docs.map(d=>({id:d.id,...d.data()}))}
  catch(e){app.innerHTML=`<h1>Students</h1><p class="fb no">Could not load the students: ${esc(e.message)}</p>`;return}
  if(location.hash!=='#/students')return;   // the teacher went elsewhere while it loaded
  let year=localStorage.getItem('maths.syear')||'all',sort='solved',view=['grid','results'].includes(localStorage.getItem('maths.sview'))?localStorage.getItem('maths.sview'):'list';
  const label=k=>{const m=k.match(/^(y\d+)_(\d+)$/);if(m&&lessonN(m[1],+m[2]))return `${course(m[1]).name.replace('Year ','Y')} · ${lessonN(m[1],+m[2]).title}`;
    const x=k.replace(/_/g,'-'),d=COURSE_IDS.flatMap(examDefs).find(e=>e.id===x);return d?d.title:k};
  const when=t=>t&&t.toDate?t.toDate().toLocaleDateString(undefined,{day:'numeric',month:'short'}):'–';
  const nm=s=>Object.keys(s.m||{}).length;
  const sorted=rows=>rows.sort((a,b)=>sort==='name'?String(a.name).localeCompare(b.name):(b.solved||0)-(a.solved||0));
  // the grid shows one year: one column per topic, then the tests
  const gridCols=cid=>({mods:course(cid).modules,les:allLessons(cid).map(l=>({k:`${cid}_${l.n}`,head:l.sec,title:`${l.sec} ${l.title}`,color:course(cid).modules[l.week-1].color})),
    ex:examDefs(cid).map(d=>({k:d.id.replace(/-/g,'_'),head:d.kind==='final'?'Final':d.makeup?'↻ quiz':'M'+d.weeks[0],title:d.title}))});
  const heat=c=>!c?'':c<5?'h1':c<15?'h2':'h3';
  // best result in a test: green from 70 %, amber from 50 %, red below
  const pc=c=>c>=70?'pg':c>=50?'pa':'pr';
  const res=(s,k)=>(s.x||{})[k];
  const resTip=(s,c,r)=>`${esc(s.name)} · ${esc(c.title)}: ${r?`best ${r.b}% (${r.s}/${r.n}), ${r.a} attempt${r.a>1?'s':''}, last ${r.l}% on ${r.d}`:'not taken online yet'}`;
  const resCell=(s,c)=>{const r=res(s,c.k);return `<td class="${r?pc(r.b):''}" title="${resTip(s,c,r)}">${r?r.b+'%':''}</td>`};
  const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null;
  const csv=(cid,rows)=>{const G=gridCols(cid),q=v=>`"${String(v).replace(/"/g,'""')}"`;
    const lines=[['Name','Username','Solved','Mastered',...G.les.map(c=>c.title),...G.ex.map(c=>c.title)].map(q).join(',')];
    rows.forEach(s=>lines.push([s.name,s.username||'',s.solved||0,nm(s),...G.les.map(c=>((s.t||{})[c.k]||0)+((s.m||{})[c.k]?' ✓':'')),...G.ex.map(c=>{const r=res(s,c.k);return r?r.b+'%':''})].map(q).join(',')));
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+lines.join('\r\n')],{type:'text/csv'}));
    a.download=`MathQuest_${course(cid).name.replace(/ /g,'')}_progress_${new Date().toISOString().slice(0,10)}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
  const gridHTML=(cid,rows)=>{const G=gridCols(cid);
    if(!rows.length)return `<p class="note">No ${course(cid).name} students yet.</p>`;
    const foot=G.les.map(c=>{const pr=rows.filter(s=>(s.t||{})[c.k]).length,ms=rows.filter(s=>(s.m||{})[c.k]).length;
      return `<td title="${esc(c.title)}: practised by ${pr}, mastered by ${ms} of ${rows.length}">${pr||''}${ms?`<i>✓${ms}</i>`:''}</td>`}).join('');
    return `<div class="sgridwrap"><table class="sgrid"><thead>
      <tr><th class="sn" rowspan="2">Student</th><th rowspan="2" title="Correct answers in total">Solved</th><th rowspan="2" title="Topics passed on the topic map">✓</th>${G.mods.map(m=>`<th colspan="${m.lessons.length}" class="smod" style="--mc:${m.color}" title="${esc(m.title)}">${esc(m.title)}</th>`).join('')}<th colspan="${G.ex.length}" class="smod">Tests</th></tr>
      <tr>${G.les.map(c=>`<th class="sl" style="--mc:${c.color}" title="${esc(c.title)}">${c.head}</th>`).join('')}${G.ex.map(c=>`<th class="sl" title="${esc(c.title)}">${c.head}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(s=>`<tr><th class="sn" title="${esc(s.username||'')} · last active ${when(s.last)}">${esc(s.name)}</th><td class="num">${s.solved||0}</td><td class="num">${nm(s)}</td>
        ${G.les.map(c=>{const v=(s.t||{})[c.k]||0,ms=(s.m||{})[c.k];return `<td class="${heat(v)}${ms?' ms':''}" title="${esc(s.name)} · ${esc(c.title)}: ${v} correct${ms?', mastered '+ms:''}">${v||''}${ms?'<i>✓</i>':''}</td>`}).join('')}
        ${G.ex.map(c=>resCell(s,c)).join('')}</tr>`).join('')}</tbody>
      <tfoot><tr><th class="sn">Class</th><td class="num">${rows.reduce((a,s)=>a+(s.solved||0),0)}</td><td></td>${foot}${G.ex.map(()=>'<td></td>').join('')}</tr></tfoot></table></div>
      <p class="note">Number = correct answers in that topic · Tests: the best result in % · <b>✓</b> = passed the topic check on the 🌳 Topic map · Class row: how many students practised the topic, ✓ how many mastered it. Hover a cell for details.</p>`};
  // one year: a row per student, a column per test with the best result in %, and averages
  const resultsHTML=(cid,rows)=>{const ex=gridCols(cid).ex;
    if(!rows.length)return `<p class="note">No ${course(cid).name} students yet.</p>`;
    const mean=s=>avg(ex.map(c=>res(s,c.k)).filter(Boolean).map(r=>r.b));
    return `<div class="sgridwrap"><table class="sgrid sres"><thead><tr><th class="sn">Student</th>${ex.map(c=>`<th title="${esc(c.title)}">${esc(c.title.replace(/ test$/,''))}</th>`).join('')}<th title="Average of the tests taken">Average</th></tr></thead>
      <tbody>${rows.map(s=>{const m=mean(s);return `<tr><th class="sn" title="${esc(s.username||'')}">${esc(s.name)}</th>${ex.map(c=>{const r=res(s,c.k);return `<td class="${r?pc(r.b):''}" title="${resTip(s,c,r)}">${r?`<b>${r.b}%</b><small>${r.s}/${r.n}${r.a>1?` · ${r.a}×`:''}</small>`:'–'}</td>`}).join('')}<td class="${m==null?'':pc(m)}"><b>${m==null?'–':m+'%'}</b></td></tr>`}).join('')}</tbody>
      <tfoot><tr><th class="sn">Class average</th>${ex.map(c=>{const a=rows.map(s=>res(s,c.k)).filter(Boolean),m=avg(a.map(r=>r.b));return `<td title="${a.length} of ${rows.length} students took it">${m==null?'–':`${m}%<small>${a.length} of ${rows.length}</small>`}</td>`}).join('')}<td>${(m=>m==null?'–':m+'%')(avg(rows.map(mean).filter(v=>v!=null)))}</td></tr></tfoot></table></div>
      <p class="note">Best result of each student in each test taken online, in %. Under it: that score, and the number of attempts when more than one. Average = the mean of the tests the student has taken. Green 70 % or more, amber 50–69 %, red below 50 %. Hover for the last result and its date. Tests taken before this was added are not included.</p>`};
  const rcsv=(cid,rows)=>{const ex=gridCols(cid).ex,q=v=>`"${String(v).replace(/"/g,'""')}"`;
    const lines=[['Name','Username',...ex.flatMap(c=>[c.title+' best %',c.title+' attempts']),'Average %'].map(q).join(',')];
    rows.forEach(s=>{const b=ex.map(c=>res(s,c.k));lines.push([s.name,s.username||'',...b.flatMap(r=>r?[r.b,r.a]:['','']),avg(b.filter(Boolean).map(r=>r.b))??''].map(q).join(','))});
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv'}));
    a.download=`MathQuest_${course(cid).name.replace(/ /g,'')}_test_results_${new Date().toISOString().slice(0,10)}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
  const draw=()=>{
    const gy=view!=='list'?(year==='all'?COURSE_IDS[0]:year):year;
    const rows=sorted(list.filter(s=>gy==='all'||s.year===gy));
    app.innerHTML=`<h1>Students</h1>
      <div class="tabs"><a href="#/students" data-v="list" class="${view==='list'?'on':''}">List</a><a href="#/students" data-v="grid" class="${view==='grid'?'on':''}">Progress grid</a><a href="#/students" data-v="results" class="${view==='results'?'on':''}">Test results</a></div>
      <div class="row"><label>Year <select id="sy">${view!=='list'?'':'<option value="all">All</option>'}${COURSE_IDS.map(c=>`<option value="${c}" ${gy===c?'selected':''}>${course(c).name}</option>`).join('')}</select></label>
      <label>Sort <select id="ss"><option value="solved">Most solved</option><option value="name" ${sort==='name'?'selected':''}>Name</option></select></label><span class="sp"></span>
      <span class="note">${rows.length} students · ${rows.reduce((s,x)=>s+(x.solved||0),0)} problems solved</span>${view!=='list'&&rows.length?' <button class="ghost" id="scsv">⬇ CSV</button>':''}</div>
      ${view==='results'?resultsHTML(gy,rows):view==='grid'?gridHTML(gy,rows):`<table class="stable"><thead><tr><th>Name</th><th>Username</th><th>Year</th><th>Solved</th><th title="Topics passed on the topic map">Mastered</th><th>Last active</th><th></th></tr></thead><tbody>${rows.map(s=>`<tr data-id="${s.id}"><td><b>${esc(s.name)}</b></td><td>${esc(s.username||'')}</td>
        <td><select data-year>${COURSE_IDS.map(c=>`<option value="${c}" ${s.year===c?'selected':''}>${course(c).name}</option>`).join('')}</select></td><td class="num">${s.solved||0}</td><td class="num">${nm(s)}</td><td>${when(s.last)}</td>
        <td><button class="linkbtn" data-more>Topics</button> · <button class="linkbtn" data-del>Remove</button></td></tr>
        <tr class="smore" hidden><td colspan="7">${Object.entries(s.t||{}).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<span class="schip${(s.m||{})[k]?' ms':''}">${esc(label(k))} <b>${v}</b>${(s.m||{})[k]?' ✓':''}${res(s,k)?` · best ${res(s,k).b}%`:''}</span>`).join('')||'No problems solved yet.'}</td></tr>`).join('')}</tbody></table>
      ${rows.length?'':'<p class="note">No students yet. Students register on the sign-in page with “New student”.</p>'}`}`;
    $$('.tabs a[data-v]').forEach(a=>a.onclick=e=>{e.preventDefault();view=a.dataset.v;localStorage.setItem('maths.sview',view);draw()});
    $('#sy').onchange=e=>{year=e.target.value;localStorage.setItem('maths.syear',year);draw()};$('#ss').onchange=e=>{sort=e.target.value;draw()};
    const cb=$('#scsv');if(cb)cb.onclick=()=>(view==='results'?rcsv:csv)(gy,rows);
    $$('.stable tr[data-id]').forEach(tr=>{const s=list.find(x=>x.id===tr.dataset.id);
      $('[data-more]',tr).onclick=()=>{tr.nextElementSibling.hidden=!tr.nextElementSibling.hidden};
      $('[data-year]',tr).onchange=async e=>{const y=e.target.value;try{await AUTH.db.collection('users').doc(s.id).update({year:y});s.year=y}catch(err){alert('Could not change the year: '+err.message);e.target.value=s.year}};
      $('[data-del]',tr).onclick=async()=>{if(!confirm(`Remove ${s.name}? Their progress is deleted and they can no longer sign in.`))return;
        try{await AUTH.db.collection('users').doc(s.id).delete();list=list.filter(x=>x!==s);draw()}catch(err){alert('Could not remove: '+err.message)}}});
  };
  draw();
}
if(AUTH.on)authInit();else AUTH.ready=true;
