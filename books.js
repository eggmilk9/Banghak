const ORT={"5단계": {"Stories": ["The Magic Key", "Pirate Adventure", "The Dragon Tree", "Gran", "Castle Adventure", "Village in the Snow"], "More Stories A": ["It's Not Fair", "A Monster Mistake", "The Great Race", "The Whatsit", "Underground Adventure", "Vanishing Cream"], "More Stories B": ["Camping Adventure", "Mum to the Rescue", "A New Classroom", "Noah's Ark Adventure", "Scarecrows", "The New Baby"], "More Stories C": ["The Adventure Park", "Dad's Run", "Drawing Adventure", "Kipper and the Trolls", "Safari Adventure", "Sleeping Beauty"], "Decode and Develop": ["The Orchid Thief", "Rats!", "Bush Fire!", "Highland Games", "Bessie's Flying Circus", "A Pet Called Cucumber"], "More A Decode and Develop": ["Crab Island", "Queen of the Waves", "In the Dark", "Gotcha!", "The Frog's Tale", "Where Next?"]}, "6단계": {"Stories": ["In the Garden", "Kipper and the Giant", "The Outing", "Land of the Dinosaurs", "Robin Hood", "The Treasure Chest"], "More Stories A": ["A Fright in the Night", "The Go-kart Race", "The Laughing Princess", "Rotten Apples", "The Shiny Key", "Christmas Adventure"], "More Stories B": ["Paris Adventure", "Homework!", "Olympic Adventure", "Ship in Trouble", "The Stolen Crown Part 1", "The Stolen Crown Part 2"]}, "7단계": {"Stories": ["The Broken Roof", "Lost in the Jungle", "Red Planet", "Submarine Adventure", "The Lost Key", "The Willow Pattern Plot"], "More Stories A": ["Chinese Adventure", "The Hunt for Gold", "The Jigsaw Puzzle", "The Motorway", "Roman Adventure", "The Bully"], "More Stories B": ["Australian Adventure", "The Big Breakfast", "The Power Cut", "The Riddle Stone Part 1", "The Riddle Stone Part 2", "A Sea Mystery"]}};
let BK='',LV='5단계';
const bks=()=>K().books=K().books||{};
const bk=t=>bks()[t]=bks()[t]||{words:[],read:[]};
const find=w=>words().find(x=>x[0].toLowerCase()==w.toLowerCase());
function book(){if(!BK){const all=Object.values(ORT).flatMap(o=>Object.values(o).flat()),mine=Object.keys(bks()).filter(t=>!all.includes(t));
const item=t=>{const b=bks()[t]||{words:[],read:[]};return `<div class="item"><div><b>${esc(t)}</b><br><small>단어 ${b.words.length}개, 읽은 날 ${b.read.length}일</small></div>${b.read.includes(today())?'<span class="stk">오늘 읽음</span>':b.read.length?'<span class="stk">✓</span>':''}${btn('bkopen','열기','',t)}</div>`};
return `<h1>영어책 단어</h1><div class="row">${Object.keys(ORT).map(l=>btn('bklv',l,LV==l?'on':'',l)).join('')}</div>${Object.entries(ORT[LV]).map(([s,l])=>`<h2>${s}</h2>${l.map(item).join('')}`).join('')}${mine.length?'<h2>직접 추가</h2>'+mine.map(item).join(''):''}<div class="row">${btn('bknew','책 추가')}</div>`}
const b=bk(BK),read=b.read.includes(today());
return `<div class="row">${btn('bkback','책 목록')}</div><h1>${esc(BK)}</h1><div class="row">${btn('bkread',read?'✓ 오늘 읽었어요':'오늘 읽음 체크',read?'on':'cta')}</div>
<div class="row"><input id="bw" placeholder="모르는 단어 (여러 개는 쉼표)" autocapitalize="off" autocorrect="off">${btn('bkadd','뜻 찾아 저장')}</div>
${b.words.length?`<div class="row">${btn('bktest','플래시카드','','flash')}${btn('bktest','뜻 고르기 퀴즈','','qm')}${btn('bktest','듣고 고르기','','ql')}</div>`:'<p>읽고 모르는 단어를 적어 주세요.</p>'}
${b.words.map(w=>{const x=find(w)||[w,''];return `<div class="item"><div><b>${esc(w)}</b> ${esc(x[1])||'<small>뜻 찾는 중 (인터넷 연결 때 자동)</small>'}</div>${btn('say','듣기','',w)}${btn('bkedit','뜻 고치기','',w)}${btn('bkdel','빼기','',w)}</div>`}).join('')}`}
async function lookup(w){try{const r=await fetch('https://api.mymemory.translated.net/get?langpair=en|ko&q='+encodeURIComponent(w)),t=(await r.json()).responseData.translatedText;return /[가-힣]/.test(t)?t.replace(/[.!]$/,''):''}catch(e){return ''}}
function setMean(w,m){const x=K().extra.find(y=>y[0]==w);if(x)x[1]=m;else K().extra.push([w,m,'책 단어','',1])}
document.addEventListener('click',async e=>{const el=e.target.closest('button');if(!el)return;const{a,v}=el.dataset;if(a=='tab'){BK='';if(v=='book')render();return}if(!a||!a.startsWith('bk'))return;
if(a=='bklv')LV=v;if(a=='bkopen')BK=v;if(a=='bkback')BK='';
if(a=='bknew'){const t=(prompt('책 제목')||'').trim();if(t){bk(t);BK=t}}
if(a=='bkread'){const r=bk(BK).read,i=r.indexOf(today());i<0?r.push(today()):r.splice(i,1)}
if(a=='bkadd'){const title=BK,list=$('#bw').value.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);el.disabled=true;el.textContent='찾는 중';
for(const s of list){const known=find(s),w=known?known[0]:s;if(!known){setMean(w,await lookup(w))}if(!bk(title).words.includes(w))bk(title).words.push(w)}}
if(a=='bkedit'){const x=find(v),m=(prompt(v+'의 뜻',x?x[1]:'')||'').trim();if(m)setMean(v,m)}
if(a=='bkdel')bk(BK).words=bk(BK).words.filter(w=>w!=v);
if(a=='bktest'){const list=bk(BK).words.map(find).filter(x=>x&&x[1]);if(!list.length)return;tab='vocab';V.mode=v;V.paused=false;save();return start(shuf(list))}
save();render()});
// 직접 고친 뜻이 기본 뜻보다 우선
// 비어 있는 뜻은 앱을 열거나 인터넷이 연결될 때 다시 찾음
async function fill(){if(!K())return;let n=0;for(const x of K().extra.filter(y=>!y[1])){const m=await lookup(x[0]);if(m){x[1]=m;n++}}if(n){save();render()}}
addEventListener('online',fill);addEventListener('load',fill);
// 검색은 레벨과 상관없이 저장된 단어 전체, 없으면 온라인에서 뜻 찾기
const found=()=>words().filter(w=>(w[0]+w[1]).toLowerCase().includes(V.q)),net={};
function online(){const q=V.q;if(!/^[a-z][a-z' -]*$/.test(q))return '<p>해당하는 단어가 없어요.</p>';
if(net[q])return `<div class="item"><div><b>${esc(q)}</b> ${esc(net[q])}<br><small>온라인 번역 결과</small></div>${btn('say','듣기','',q)}</div>`;
if(net[q]===''){delete net[q];return '<p>뜻을 찾지 못했어요. 인터넷 연결을 확인하고 다시 검색해 주세요.</p>'}
if(!(q in net)){net[q]=null;lookup(q).then(m=>{net[q]=m;render()})}return '<p>뜻을 찾는 중이에요.</p>'}
