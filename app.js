const $=s=>document.querySelector(s),C={'책읽기':'#FF5A3C','수학':'#2563EB','영어':'#15803D','지리':'#D97706','한국사':'#7C3AED','단어':'#DB2777'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ds=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pd=s=>new Date(s+'T12:00'),add=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ds(d)},today=()=>ds(new Date()),W='일월화수목금토';
let S={kids:{},cur:''};try{S=JSON.parse(localStorage.bg_data)||S}catch(e){}
const save=()=>{try{localStorage.bg_data=JSON.stringify(S)}catch(e){alert('저장하지 못했어요. 백업해 주세요.')}};
const K=()=>S.kids[S.cur],cl=s=>s<K().cfg.start?K().cfg.start:s>K().cfg.end?K().cfg.end:s;
let tab='home',sel,V={mode:'flash',i:0,theme:'',q:'',fav:false,speed:1.5,deck:null},tm;
const off=d=>K().cfg.off.find(o=>d>=o[0]&&d<=o[1]);
function tasks(d){if(off(d)||d<K().cfg.start||d>K().cfg.end)return[];const n=pd(d).getDay(),we=n==0||n==6,sat=we?add(d,n?0:-1):'';
return K().cfg.tasks.filter(t=>t.wk?we:!t.days||t.days.includes(n)).map(t=>({...t,key:(t.wk?sat:d)+'|'+t.id}))}
const acad=d=>off(d)?[]:K().cfg.week[pd(d).getDay()]||[];
const chip=s=>`<span class="chip" style="--c:${C[s]}">${s}</span>`;
function words(){const m=new Map(BASE.split("\n").map(l=>l.split("|")).map(x=>[x[0],[...x,1]]));(K().extra||[]).forEach(x=>m.set(x[0],m.has(x[0])?Object.assign([...m.get(x[0])],{1:x[1]}):x));return [...m.values()]}
const due=()=>words().filter(w=>K().srs[w[0]]&&K().srs[w[0]].due<=today());
const act=()=>K().days[today()]=K().days[today()]||{ok:0,n:0};
function streak(){let d=today(),n=0;if(!K().days[d])d=add(d,-1);while(K().days[d]){n++;d=add(d,-1)}return n}
function grade(w,r){const s=K().srs[w]||{box:0};act().n++;
if(r>0){act().ok++;s.due=add(today(),[1,3,7,14][Math.min(s.box,3)]);s.box++}else{if(r<0)s.box=0;s.due=add(today(),1)}K().srs[w]=s;save()}
const say=w=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(w);u.lang='en-US';u.rate=.8;speechSynthesis.speak(u)};
const shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const btn=(a,t,c='',v='')=>`<button class="${c}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
function pool(){return words().filter(w=>w[4]==K().level&&w[2]!='책 단어'&&(!V.theme||w[2]==V.theme)&&(!V.fav||K().fav[w[0]])&&(w[0]+w[1]).toLowerCase().includes(V.q))}
function start(list){V.deck=list||shuf(pool()).sort((a,b)=>!!K().srs[a[0]]-!!K().srs[b[0]]).slice(0,K().goal);V.i=0;next(0)}
function next(n){V.i+=n;V.flip=V.res=V.opts=null;const w=V.deck&&V.deck[V.i];if(w&&V.mode.startsWith('q')&&V.mode!='qs'){const f=V.mode=='qm'?1:0;V.opts=shuf([w,...shuf(words().filter(x=>x[0]!=w[0]&&x[1]!=w[1])).slice(0,3)]).map(x=>x[f])}render();if(w&&V.mode=='ql')say(w[0])}
function home(){const d=sel,now=d==today(),list=tasks(d),log=K().log,done=list.filter(t=>log[t.key]?.done).length,o=off(d);
return `<h1>${esc(S.cur)}의 방학 계획표</h1><div class="row">${btn('move','이전','',-1)}<b>${d.slice(5).replace('-','/')} (${W[pd(d).getDay()]})</b>${btn('move','다음','',1)}${now?'<span class="stk">오늘</span>':'<small>미리보기</small>'}</div>
<p>${esc(o?o[2]+' — 푹 쉬어요':K().cfg.theme[pd(d).getDay()]||'')}</p><h2>오늘 일정</h2>${acad(d).map(a=>`<div class="item"><b>${a[1]}–${a[2]}</b><div>${a[0]}</div></div>`).join('')||'<small>정해진 일정이 없어요</small>'}
<h2>할 공부 ${done}/${list.length}</h2>${list.map(t=>{const l=log[t.key]||{},mins=l.e&&l.s?Math.max(1,Math.round((l.e-l.s)/6e4)):0;return `<div class="item"><input type="checkbox" aria-label="완료" data-a="chk" data-v="${t.key}" ${l.done?'checked':''} ${d>today()?'disabled':''}><div>${chip(t.sub)}<small>${t.slot}</small><br><b>${t.title}</b><br><small>${t.note||''}</small></div>${l.done?`<span class="stk">완료 ${mins?mins+'분':''}</span>`:!now?'':l.s?btn('end','완료','cta',t.key):btn('go','시작','',t.key)}</div>`}).join('')}
<div class="item"><div>${chip('단어')}<b>오늘 복습 ${due().length}개</b></div>${btn('review','복습 시작')}</div>`}
function plan(){const mon=add(sel,-((pd(sel).getDay()+6)%7));return `<h1>주간 계획표</h1><div class="row">${btn('move','지난주','',-7)}${btn('move','다음주','',7)}</div><div class="week">${[0,1,2,3,4,5,6].map(i=>{const d=add(mon,i);return `<section class="day ${d==today()?'today':''}" id="d${d}"><b>${W[pd(d).getDay()]} ${+d.slice(8)}일</b> ${d==today()?'<span class="stk">오늘</span>':''}<p>${off(d)?off(d)[2]:K().cfg.theme[pd(d).getDay()]||''}</p>${acad(d).map(a=>`<p>${a[1]} ${a[0]}</p>`).join('')}${tasks(d).map(t=>`<p>${chip(t.sub)}${t.title} ${K().log[t.key]?.done?'<span class="stk">✓</span>':''}</p>`).join('')}</section>`}).join('')}</div>`}
function vocab(){const all=words(),themes=[...new Set(all.map(w=>w[2]))],r=K().days[today()]||{ok:0,n:0},learned=Object.values(K().srs).filter(s=>s.box).length;
let t=Object.values(K().days).reduce((a,x)=>[a[0]+x.ok,a[1]+x.n],[0,0]);
let h=`<h1>영단어</h1><small>외운 단어 ${learned} · 정답률 ${t[1]?Math.round(t[0]/t[1]*100):0}% · 연속 ${streak()}일 · 오늘 ${r.n}개</small>
<div class="row">${[['blink','깜빡이'],['flash','플래시카드'],['qm','뜻 고르기'],['qs','철자 쓰기'],['ql','듣고 고르기']].map(m=>btn('mode',m[1],V.mode==m[0]?'on':'',m[0])).join('')}</div>
<div class="row"><select data-a="level">${['초등','중·고 공통','고등 심화'].map((x,i)=>`<option value="${i+1}" ${K().level==i+1?'selected':''}>${x}</option>`).join('')}</select><select data-a="theme"><option value="">모든 주제</option>${themes.map(x=>`<option ${V.theme==x?'selected':''}>${esc(x)}</option>`).join('')}</select><select data-a="goal">${[10,20,30].map(x=>`<option value="${x}" ${K().goal==x?'selected':''}>하루 ${x}개</option>`).join('')}</select>${btn('favf','즐겨찾기만',V.fav?'on':'')}</div>`;
const w=V.deck&&V.deck[V.i];
if(!V.deck)h+=`<div class="row">${btn('start','오늘 단어 시작','cta')}${btn('review','복습 '+due().length+'개')}${btn('addw','모르는 단어 추가')}</div><div class="row"><input data-a="q" placeholder="단어 검색" value="${esc(V.q)}"></div>${(V.q?found():pool()).map(x=>`<div class="item"><div><b>${esc(x[0])}</b> ${esc(x[1])}</div>${btn('say','듣기','',x[0])}${btn('fav',K().fav[x[0]]?'★':'☆','',x[0])}</div>`).join('')||online()}`;
else if(!w)h+=`<div class="card"><p class="word">끝!</p>${btn('quit','목록으로','cta')}</div>`;
else{const q=V.mode[0]=='q',hide=V.mode=='qs'?w[1]:V.mode=='ql'?'잘 들어 보세요':w[0];
h+=`<small>${V.i+1}/${V.deck.length}</small><div class="card"><p class="word">${esc(q?hide:V.mode=='blink'&&V.flip?w[1]:w[0])}</p>${V.mode=='flash'&&V.flip?`<h2>${esc(w[1])}</h2><p>${esc(w[3])}</p>`:''}${V.res!=null?`<h2>${V.res?'정답이에요':'다시 기억해요'}: ${esc(w[0])} = ${esc(w[1])}</h2><p>${esc(w[3])}</p>`:''}</div><div class="row">${btn('say','발음 듣기','',w[0])}`;
if(V.mode=='blink')h+=btn('move2','이전','',-1)+btn('pause',V.paused?'계속':'일시정지')+btn('move2','다음','',1)+`<label>속도 ${V.speed}초 <input type="range" min=".5" max="3" step=".5" value="${V.speed}" data-a="speed"></label>`;
else if(V.mode=='flash')h+=V.flip?btn('rate','알아요','cta',1)+btn('rate','헷갈려요','',0)+btn('rate','몰라요','',-1):btn('flip','뒤집기','cta');
else if(V.res!=null)h+=btn('move2','다음 문제','cta',1);
else if(V.mode=='qs')h+=`<input id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="영어로 쓰기">${btn('spell','확인','cta')}`;
else h+='</div><div class="row">'+V.opts.map(o=>btn('pick',esc(o),'',o)).join('');
h+=btn('quit','그만하기')+'</div>'}return h}
function parent(){const rows=Object.entries(K().log).filter(e=>e[1].done||e[1].s).sort().reverse();
return `<h1>부모 모드</h1><div class="row">${Object.keys(S.kids).map(n=>btn('kid',esc(n),n==S.cur?'on':'',n)).join('')}</div><div class="row">${btn('load','설정·단어·백업 불러오기')}${btn('backup','백업 저장','cta')}</div><small>단어 CSV 형식: 단어,뜻,주제,예문,레벨(1~3)</small><h2>학습 기록</h2>${rows.map(([k,l])=>{const[d,id]=k.split('|'),t=K().cfg.tasks.find(x=>x.id==id);return `<div class="item"><div>${d} ${t?t.title:id}</div><b>${l.s&&l.e?Math.max(1,Math.round((l.e-l.s)/6e4))+'분':l.done?'체크':'진행 중'}</b></div>`}).join('')||'<small>아직 기록이 없어요</small>'}`}
function render(){clearTimeout(tm);if(!K()){$('#m').innerHTML=`<h1>방학 계획표</h1><p>처음 한 번, 설정 파일을 불러와 주세요.</p><div class="row">${btn('load','설정 파일 불러오기','cta')}</div>`;return}
$('#m').innerHTML={home,plan,vocab,parent,book}[tab]();$('#n').innerHTML=[['home','오늘'],['plan','계획표'],['vocab','영단어'],['book','영어책'],['parent','부모']].map(x=>btn('tab',x[1],tab==x[0]?'on':'',x[0])).join('');
if(tab=='plan')$('#d'+sel)?.scrollIntoView({block:'nearest',inline:'start'});
if(tab=='vocab'&&V.mode=='blink'&&V.deck?.[V.i]&&!V.paused)tm=setTimeout(()=>{if(V.flip){act().n+=0;next(1)}else{V.flip=true;render()}},V.speed*1000)}
function answer(v){const w=V.deck[V.i];V.res=v.trim().toLowerCase()==w[V.mode=='qm'?1:0].toLowerCase();grade(w[0],V.res?1:-1);render()}
document.addEventListener('click',e=>{const b=e.target.closest('button,input[type=checkbox]');if(!b)return;const{a,v}=b.dataset;
if(a=='load')return $('#f').click();if(a=='say')return say(v);
if(a=='tab'){tab=v;V.deck=null;if(v=='home')sel=cl(today())}
if(a=='kid'){S.cur=v;sel=cl(today());save()}
if(a=='move')sel=cl(add(sel,+v));
if(a=='go'){K().log[v]={s:Date.now()};save()}
if(a=='end'){Object.assign(K().log[v],{e:Date.now(),done:true});save()}
if(a=='chk'){const l=K().log[v]=K().log[v]||{};l.done=b.checked;if(b.checked&&l.s&&!l.e)l.e=Date.now();save()}
if(a=='review'){tab='vocab';V.mode='flash';if(due().length)return start(due())}
if(a=='start'){V.paused=false;return start()}
if(a=='mode'){V.mode=v;if(V.deck)return next(0)}
if(a=='move2'){V.i=Math.max(0,V.i);return next(V.i+ +v<0?0:+v)}
if(a=='rate'){grade(V.deck[V.i][0],+v);return next(1)}
if(a=='pick')return answer(v);if(a=='spell')return answer($('#ans').value);
if(a=='flip')V.flip=true;if(a=='pause')V.paused=!V.paused;if(a=='quit')V.deck=null;
if(a=='favf')V.fav=!V.fav;if(a=='fav'){K().fav[v]=!K().fav[v];save()}
if(a=='addw'){const w=prompt('영어 단어'),m=w&&prompt('뜻');if(m){K().extra.push([w.trim(),m.trim(),'내 단어','',K().level]);K().srs[w.trim()]={box:0,due:today()};save()}}
if(a=='backup'){const x=document.createElement('a');x.href=URL.createObjectURL(new Blob([JSON.stringify({backup:S})],{type:'application/json'}));x.download='방학_백업_'+today()+'.json';x.click()}
render()});
document.addEventListener('change',async e=>{const t=e.target,a=t.dataset.a;
if(t.id=='f'){try{const f=t.files[0],x=await f.text();if(/csv$/i.test(f.name)){x.trim().split(/\r?\n/).forEach(l=>{const[w,m,th,ex,lv]=l.split(',');if(m&&!words().some(y=>y[0]==w))K().extra.push([w,m,th||'기타',ex||'',+lv||1])})}else{const j=JSON.parse(x);if(j.backup){if(confirm('지금 기록을 백업 내용으로 바꿀까요?'))S=j.backup}else{const o=S.kids[j.name]||{log:{},srs:{},days:{},fav:{},extra:[],goal:10,level:j.grade<=6?1:2};o.cfg=j;S.kids[j.name]=o;S.cur=j.name}}save();sel=cl(today())}catch(err){alert('파일을 읽지 못했어요.')}t.value=''}
else if(a=='level'){K().level=+t.value;V.deck=null;save()}else if(a=='goal'){K().goal=+t.value;save()}else if(a=='theme'){V.theme=t.value;V.deck=null}else if(a=='speed')V.speed=+t.value;else if(a=='q')V.q=t.value.trim().toLowerCase();else return;render()});
if(K())sel=cl(today());render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
