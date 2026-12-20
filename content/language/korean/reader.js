'use strict'
const el=id=>document.getElementById(id)
const root='../../../materials/korean/reader/'
const ranges=[0,24,52,70,90,108,126,144,166,186,206,223,244,249,252,253,260,261]
const chapters=['Introduction','한글 · Hangul','01 · Introductions','02 · Objects','03 · Activities','04 · Places','05 · Dates','06 · Shopping','07 · Weather','08 · Plans','Activity sheets','Grammar reference','Culture','Listening scripts','Answer key','Glossary','Back cover']
const grammar=[
'인사말~Greetings|은/는 + 이에요/예요~Introduce yourself|입니까? / 입니다~Formal identity|이/가 아닙니다~Correct a mistaken identity',
'이/가 있어요 · 없어요~Possession|이거 · 그거 · 저거~Point to objects|주세요~Ask for something|하고 · 과/와~Combine nouns',
'아/어요~Everyday actions|을/를~Mark the object|에서~Site of an activity|안 + verb~Negate an action',
'여기가 …이에요/예요~Identify a place|에 있어요 · 없어요~Locate an object|에 가요 · 와요~Movement|앞 · 뒤 · 옆~Relative position',
'날짜와 요일~Dates and weekdays|에~Mark a time|았/었어요~Past tense|고~Link actions',
'(으)세요~Polite requests|개 · 잔 · 그릇~Count items|에 …원~Unit prices|도~Also',
'ㅂ irregular~춥다 → 추워요|지만~Contrast|습니다 · ㅂ니다~Formal statements|고~Combine descriptions',
'(으)ㄹ까요?~Suggestions|ㄷ irregular~걷다 → 걸어요|이 · 그 · 저 + noun~Demonstratives|네요~React to a discovery'
].map(s=>s.split('|'))
const lessonPages=[
[55,56,58,59,57,60,61,63,65,66,67,68,69],
[73,74,77,78,76,79,80,83,85,86,87,88,89],
[93,94,96,97,95,98,99,101,103,104,105,106,107],
[111,112,114,115,113,116,117,119,121,122,123,124,125],
[129,130,132,133,131,134,135,137,139,140,141,142,143],
[147,148,151,152,149,153,155,158,160,161,162,163,164],
[169,170,173,174,171,175,176,178,180,181,182,183,184],
[189,190,192,193,191,194,196,198,200,201,202,203,204]]
const extra=[223,225,227,229,232,235,237,240], sheets=[206,208,209,211,214,215,217,220]
const labels=['Grammar 1','Grammar 2','Grammar 3','Grammar 4','Speaking 1','Speaking 2','Listening','Reading','Task','Culture','Pronunciation','Self-check','Translation']
const tabs=['Workbook','Vocabulary','Grammar','Speaking','Listening','Review']
const storage='ko_snu_reader_v1'
let data,images={},scale=100,back,queue=[],focusWord,mode=0
let st={p:24,done:{},notes:{},answers:{},scores:{},cards:{},marks:{},grammar:{}}
try{Object.assign(st,JSON.parse(localStorage.getItem(storage)))}catch{}
function save(){try{localStorage.setItem(storage,JSON.stringify(st))}catch{el('warning').textContent='Storage is unavailable. Export your work before leaving.'}}
function toggleTheme(){let t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.studyhub_theme=t}catch{}}
const chapter=p=>ranges.findLastIndex(x=>x<=p)
const unit=()=>chapter(st.p)-2
function label(p){
 let u=chapter(p)-2
 if(u===-1)return p<31?'Hangul overview':p<36?'Basic letters':p<43?'More letters':p<46?'Compound vowels':'Final consonants'
 if(!lessonPages[u])return chapters[chapter(p)]
 let pages=lessonPages[u],i=pages.indexOf(p)
 if(i>=0)return i<4?grammar[u][i].split('~')[0]:labels[i]
 if(p-ranges[u+2]<2)return 'Lesson goals'
 if(p===ranges[u+2]+2)return 'Vocabulary'
 if(p===pages[6]+1)return 'Listening 2'
 if(p===pages[7]+1)return 'Writing'
 return p>pages[12]?'Translation':'Practice'
}
function node(tag,text,parent,cls=''){
 let n=document.createElement(tag);n.textContent=text;n.className=cls;parent.append(n);return n
}
const desk=el('desk')
function button(t,fn,parent=desk,cls=''){let b=node('button',t,parent,cls);b.onclick=fn;return b}
function details(t,parent=desk){let d=node('details','',parent);node('summary',t,d);return d}

function zoom(delta){scale=delta?Math.min(250,Math.max(75,scale+delta)):100;el('page').style.width=scale+'%'}
function src(p){let f='p-'+String(p+1).padStart(3,'0')+'.jpg';return images[f]||root+f}
function scan(p){
 let box=el('page');box.replaceChildren()
 // The vertical drift in this scan is approximately 1.2 pixels per rendered sheet.
 let offset=n=>Math.max(0,Math.round(n*1.2-5))
 function piece(n,top,end){
 let div=node('div','',box);div.style.aspectRatio='1202 / '+(end-top)
 let img=node('img','',div);img.src=src(n);img.style.marginTop=(-100*top/1202)+'%';img.alt='Student’s Book · '+p
 img.onerror=()=>el('connect').hidden=false
 }
 piece(p,Math.max(0,offset(p)-5),1700)
 if(p<260&&offset(p+1)>0)piece(p+1,0,offset(p+1))
 setupInk();el('paper').scrollTo(0,0)
}
function go(p,m=0){
 if(!Number.isInteger(p)||p<0||p>260)return
 if(location.search)try{history.replaceState(null,"",location.pathname)}catch{};st.p=p;mode=m;save()
 let c=chapter(p);el('unit').value=c;el('jump').replaceChildren()
 for(let x=ranges[c];x<ranges[c+1];x++)el('jump').add(new Option((st.done[x]?'✓ ':'')+(x||'Cover')+' · '+label(x),x))
 el('jump').value=p;el('prev').disabled=!p;el('next').disabled=p===260
 el('count').textContent=Object.keys(st.done).filter(k=>st.done[k]&&chapter(+k)===c).length+' / '+(ranges[c+1]-ranges[c])+' pages complete'
 el('mark').textContent=st.done[p]?'✓ Done · undo':'Mark done'
 el('return').hidden=back===undefined||p===back
 scan(p);paint()
}
function ref(p){if(back===undefined)back=st.p;go(p)}
function paint(){
 snuAudio.stop()
 el('paper').hidden=false;el('zoom').hidden=false;desk.parentElement.style.gridColumn='';desk.replaceChildren();el('tabs').replaceChildren()
 tabs.forEach((t,i)=>button(t,()=>{mode=i;paint()},el('tabs'),mode===i?'active':''))
 node('small','PRINTED '+st.p+'  /  PDF '+(st.p+1),desk,'label')
 const ix=snuAudio.tracks.findIndex(t=>t.p===st.p)
 if(ix>=0&&[0,2,3,4].includes(mode))snuAudio.mount(desk,ix,true)
 ;[workbook,vocab,patterns,dialogue,listening,review][mode]()
}
function memo(){
 let p=st.p
 node('h3','Your answers & notes',desk)
 let a=node('textarea','',desk);a.rows=5;a.placeholder='Write your responses here. Saved per page on this browser.';a.value=st.notes[p]||''
 a.oninput=()=>{st.notes[p]=a.value;save()}
 button(st.marks[p]?'★ Saved':'☆ Bookmark',()=>{st.marks[p]=!st.marks[p];save();paint()})
 button('Export work',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(st,null,2)],{type:'application/json'}));a.download='SNU-1A-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})
 let d=details('Saved pages')
 for(let k of Object.keys(st.marks))if(st.marks[k])button(k+' · '+label(+k),()=>go(+k),d)
}
function workbook(){
 let p=st.p,u=unit(),a=lessonPages[u]
 node('h2',label(p),desk)
 if(a){
 let d=details('Unit contents · '+chapters[u+2]);d.open=p<ranges[u+2]+3
 for(let x=ranges[u+2]+2;x<ranges[u+3];x++)button(x+' '+label(x),()=>go(x),d,x===p?'active':'')
 button('Activity sheets',()=>ref(sheets[u]),d);button('Grammar appendix',()=>ref(extra[u]),d)
 }
 if(data.dialogs[p])button('Practise this dialogue →',()=>{mode=3;paint()},desk,'primary')
 if(data.listening[p])listenPanel(p)
 if(data.key[p])checkPanel(p)
 if(data.written[p])writtenPanel(p)
 if(p===118){button('Compare with the room diagram',()=>ref(252))}
 if(p===ranges[chapter(p)]+2&&a)button('Study vocabulary',()=>{mode=1;paint()})
 if(a?.slice(0,4).includes(p))button('Practise the pattern',()=>{mode=2;paint()})
 memo()
}

function checkPanel(p){
 node('h3','Check your answers',desk)
 node('small',p===135?'Enter each date as M/D.':p===155?'Use digits for each price in won.':'Enter the option numbers in order of the questions. Separate multiple selections with commas.',desk)
 data.key[p].split(' ').forEach((answer,i)=>{
 let id=p+'-'+i,box=node('article','',desk),line=node('div','',box,'row')
 node('b',String(i+1),line)
 let inp=node('input','',line);inp.size=9;inp.value=st.answers[id]||'';inp.setAttribute('aria-label','Answer '+(i+1))
 let out=node('output','',box)
 function show(){out.textContent=st.scores[id]===true?'Correct':st.scores[id]===false?'Try again':'';out.className=st.scores[id]?'right':'mistake'}
 inp.oninput=()=>{st.answers[id]=inp.value;delete st.scores[id];save();show()}
 function check(){
 let v=inp.value.trim()
 if(!v)return
 if(p===135)v=v.replace(/월\s*|[-.]/g,'/').replace('일','').split('/').map(Number).join('/')
 else if(p===155)v=v.replace(/[, 원]/g,'')
 else v=v.split(/[+,\s]+/).sort().join('+')
 st.scores[id]=v===answer;save();show()
 }
 button('Check',check,line);inp.onkeydown=e=>{if(e.key==='Enter')check()}
 button('Reveal',()=>out.textContent='Key · '+answer.replaceAll('+',', '),line);show()
 })
 button('View printed key',()=>ref(252))
}
function wordsHere(){let c=chapter(st.p);return data.words.map((w,i)=>i).filter(i=>c<2||c>9||chapter(data.words[i][0])===c)}
function shuffled(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function vocab(){
 node('h2','어휘 · Glossary',desk)
 let scope=node('select','',desk);scope.add(new Option('This unit · '+wordsHere().length,0));scope.add(new Option('All cards · '+data.words.length,1))
 let q=node('input','',desk);q.type='search';q.placeholder='Korean, English or page'
 let ids=()=> (scope.value==='1'?data.words.map((_,i)=>i):wordsHere()).filter(i=>data.words[i].join(' ').toLowerCase().includes(q.value.trim().toLowerCase()))
 let start=button('Quiz selection',()=>{queue=shuffled(ids());quiz() },desk,'primary')
 let box=node('div','',desk)
 function list(){
 let a=ids();start.disabled=!a.length;box.replaceChildren()
 node('small',a.length+' results',box)
 for(let i of a){
 let [p,k,m]=data.words[i],row=node('article','',box,'row')
 node('b',k,row);node('span',m,row);button('p. '+p,()=>go(p),row)
 }}
 q.oninput=scope.onchange=list;list()
}
function quiz(){
 desk.replaceChildren()
 if(!queue.length){node('h2','Set complete',desk);button('Back to glossary',paint);return}
 let i=queue[0],[p,k,m]=data.words[i];if(k==="차")k+=" · p. "+p
 node('small',queue.length+' remaining',desk)
 node('h2',k,desk)
 let options=shuffled(data.words.map((_,j)=>j).filter(j=>j!==i&&data.words[j][1]!==k&&data.words[j][2]!==m)).slice(0,3)
 let box=node('div','',desk),out=node('output','',desk)
 for(let j of shuffled([i,...options]))button(data.words[j][2],()=>{
 box.querySelectorAll('button').forEach(b=>b.disabled=true)
 out.textContent=(j===i?'Correct · ':'Repeat later · ')+k+' — '+m+' · p. '+p
 queue.shift();if(j!==i)queue.push(i)
 button('Next',quiz,desk,'primary')
 },box)
}
function review(){
 let pool=wordsHere(),due=pool.filter(i=>!(st.cards[i]?.due>Date.now())).sort((a,b)=>(st.cards[a]?.due||Infinity)-(st.cards[b]?.due||Infinity))
 node('h2','Recall · '+due.length+' due or new',desk)
 node('p','Review this unit. Open the glossary pages to review all units together.',desk)
 if(!due.length){node('p','All caught up.',desk);return}
 let i=due[0],[p,k,m]=data.words[i]
 node('h2',k+(k==='차'?' · p. '+p:''),desk,'cardWord')
 let d=details('Show meaning');node('h3',m+' · p. '+p,d)
 for(let days of [0,1,Math.min(90,2*(st.cards[i]?.days||1))])button(days?days+' day'+(days===1?'':'s'):'Again · 1 min',()=>{st.cards[i]={days,due:Date.now()+(days*86400000||60000)};save();paint()},d)
}
function selectUnit(){
 if(lessonPages[unit()])return true
 node('h2','Choose a unit',desk)
 lessonPages.forEach((a,i)=>button(chapters[i+2],()=>go(a[0],mode)))
 return false
}
function patterns(){
 if(!selectUnit())return
 let u=unit()
 node('h2','문법 · Grammar',desk)
 button('Detailed notes · p. '+extra[u],()=>ref(extra[u]))
 grammar[u].forEach((item,i)=>{
 let p=lessonPages[u][i],d=details(p+' · '+item.replace('~',' · '));d.open=p===st.p
 button('Open lesson',()=>go(p,2),d)
 let [line,answer,hint]=drills[u*4+i].split('|')
 node('p',line,d)
 let input=node('input','',d);input.placeholder='Missing Korean';input.value=st.grammar[p]||''
 input.oninput=()=>{st.grammar[p]=input.value;save();out.textContent=''}
 let out=node('output','',d)
 button('Check',()=>{out.textContent=input.value.trim().replace(/[.?!\s]/g,'')===answer.replace(/\s/g,'')?'Correct · '+hint:'Try again.'},d)
 button('Hint',()=>out.textContent=hint,d)
 button('Reveal',()=>out.textContent=answer+' · '+hint,d)
 })
 memo()
}
function dialogue(){
 if(!selectUnit())return
 let a=lessonPages[unit()],p=data.dialogs[st.p]?st.p:a[4]
 if(st.p!==p){go(p,3);return}
 node('h2','말하기 · Speaking',desk)
 for(let j of [4,5])button('Scene '+(j-3)+' · p. '+a[j],()=>go(a[j],3),desk,a[j]===p?'active':'')
 snuAudio.practice(desk)
 let lines=data.dialogs[p],role=node('select','',desk)
 role.add(new Option('Show all speakers',''))
 for(let name of new Set(lines.map(l=>l[0])))role.add(new Option('My role · '+name,name))
 let box=node('div','',desk)
 function draw(){
 snuAudio.stopLine();let index=0
 el("paper").hidden=!!role.value;el("zoom").hidden=!!role.value;desk.parentElement.style.gridColumn=role.value?"1 / -1":""
 box.replaceChildren()
 for(let [name,ko,en] of lines){
 let row=node('article','',box);node('small',name,row,'label')
 let target=role.value===name?details('Your turn · reveal',row):row
 node('span',ko,target).lang='ko'
 snuAudio.line(target,p,++index,ko)
 node('p',en,details('English',row))
 }}
 role.onchange=draw;draw();memo()
}
function listenPanel(p){
 let sets=data.listening[p],index=0
 if(p>50)snuAudio.practice(desk)
 node('small','Play the full recording above. Expand each script after listening.',desk)
 for(let [j,lines] of sets.entries()){
 let box=node('div','',desk)
 
 let d=details('Script '+(j+1),box)
 lines.forEach(t=>{node('p',t,d).lang='ko';snuAudio.line(d,p,++index,t)})
 }
 
}
function listening(){
 let u=unit()
 if(u!==-1&&!selectUnit())return
 let pages=Object.keys(data.listening).map(Number).filter(p=>chapter(p)===chapter(st.p))
 if(!pages.includes(st.p)){go(pages[0],4);return}
 node('h2','듣기 · Listening',desk)
 for(let p of pages)button('p. '+p,()=>go(p,4),desk,p===st.p?'active':'')
 listenPanel(st.p)
 if(data.key[st.p])checkPanel(st.p)
 if(data.written[st.p])writtenPanel(st.p)
 memo()
}
const drills=[
'You are leaving. The other person stays. 안녕히 ___.|계세요|Think about who stays behind.',
'저는 교환학생___.|이에요|Check the noun’s final sound.',
'Formal question. 학생___?|입니까|Use formal question intonation.',
'저는 기자__ 아닙니다.|가|The noun ends in a vowel.',
'책__ 있어요?|이|The noun ends in a consonant.',
'That object far from both of us. ___는 뭐예요?|저거|Distance matters.',
'Please give me water. 물 ___.|주세요|End with a polite request.',
'책__ 연필 · use 과 or 와.|과|Listen for the final ㄱ.',
'Make 먹다 polite. 밥을 ___.|먹어요|Look at the stem vowel.',
'커피__ 마셔요.|를|No final consonant.',
'Action site. 학교___ 공부해요.|에서|Study happens there.',
'I do not exercise. 운동 __ 해요.|안|Split the 하다 compound.',
'This place is a bank. 여기가 은행___.|이에요|Check the final ㅇ.',
'책이 집__ 있어요.|에|A location without an action.',
'Come to school. 학교에 ___.|와요|Movement towards the speaker.',
'Behind the bank. 은행 __에 있어요.|뒤|Opposite of 앞.',
'What day of the week? ___ 요일이에요?|무슨|Ask about a category.',
'월요일__ 만나요.|에|Mark the time.',
'Past of 보다. 영화를 ___.|봤어요|Contract the vowels.',
'I ate and rested. 먹__ 쉬었어요.|고|Link two actions.',
'Please sit. 앉___.|으세요|Use the consonant ending.',
'Two cups. 커피 __ 잔.|두|Shorten the native number.',
'Three for 2,000 won. 세 개__ 이천 원이에요.|에|Mark the quantity priced.',
'Coffee too. 커피__ 주세요.|도|Add another order.',
'Polite form of 덥다. 오늘은 ___.|더워요|The ㅂ changes before a vowel.',
'Cold but clear. 춥___ 맑아요.|지만|Mark a contrast.',
'Formal statement with 가다. 학교에 ___.|갑니다|Attach the formal ending to a vowel stem.',
'Warm and clear. 따뜻하__ 맑아요.|고|Connect descriptions.',
'Shall we watch? 영화 ___?|볼까요|Start from 보다.',
'Polite form of 걷다. 공원에서 ___.|걸어요|The stem changes before a vowel.',
'That mountain far away. __ 산.|저|Neither person is near it.',
'Express surprise. 정말 크___!|네요|React to a discovery.'
]
function boot(source){
 data=source;el('connect').hidden=true;el('workspace').hidden=false
 el('unit').replaceChildren();chapters.forEach((t,i)=>el('unit').add(new Option(t,i)))
 el('unit').onchange=e=>go(ranges[+e.target.value]);el('jump').onchange=e=>go(+e.target.value)
 el('next').onclick=()=>go(st.p+1);el('prev').onclick=()=>go(st.p-1)
 el('mark').onclick=()=>{st.done[st.p]=!st.done[st.p];go(st.p,mode)}
 el('return').onclick=()=>{let p=back;back=undefined;go(p)}
 let requested=new URL(location.href).searchParams.get('page')
 go(requested&&/^\d+$/.test(requested)&&+requested<=260?+requested:st.p)
}
el('files').onchange=async e=>{
 try{
 let files=Array.from(e.target.files),book=files.find(f=>f.name==='book.js')
 let obj=JSON.parse((await book.text()).replace(/^window.snuSource = /,''))
 let list=files.filter(f=>/^p-\d{3}\.jpg$/.test(f.name))
 if(list.length!==261)throw Error()
 for(let f of list)images[f.name]=URL.createObjectURL(f)
 snuAudio.load(files);boot(obj)
 }catch{el('error').textContent='Choose the reader folder with book.js and all 261 scans.'}
}
if(location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname)){
 let script=document.createElement('script');script.src=root+'book.js'
 script.onload=()=>boot(window.snuSource);script.onerror=()=>el('connect').hidden=false
 document.head.append(script)
}else el('connect').hidden=false

function pen(){
 let on=el('ink').classList.toggle('on')
 el('pen').textContent=on?'Finish drawing':'Draw'
 el('pen').classList.toggle('primary',on)
}
function undoInk(){
 let strokes=st.ink[st.p]
 if(strokes?.length){strokes.pop();save();redraw()}
}
function redraw(){
 let canvas=el('ink'),ctx=canvas.getContext('2d')
 ctx.clearRect(0,0,canvas.width,canvas.height)
 ctx.strokeStyle='#1654c0';ctx.lineWidth=3;ctx.lineCap='round';ctx.lineJoin='round'
 for(let points of st.ink[st.p]||[]){
 ctx.beginPath();for(let [x,y] of points)ctx.lineTo(x,y);ctx.stroke()
 }}
function setupInk(){
 st.ink??={}
 let canvas=node('canvas','',el('page'));canvas.width=1202;canvas.height=1700;canvas.id='ink'
 el('pen').textContent='Draw';el('pen').classList.remove('primary')
 let stroke
 function add(e){
 let r=canvas.getBoundingClientRect()
 stroke.push([Math.round((e.clientX-r.left)*1202/r.width),Math.round((e.clientY-r.top)*1700/r.height)])
 redraw()
 }
 canvas.onpointerdown=e=>{if(!e.isPrimary)return;canvas.setPointerCapture(e.pointerId);stroke=[];(st.ink[st.p]??=[]).push(stroke);add(e)}
 canvas.onpointermove=e=>{if(e.isPrimary&&stroke)add(e)}
 canvas.onpointerup=canvas.onpointercancel=e=>{if(e.isPrimary&&stroke){add(e);stroke=null;save()}}
 redraw()
}
function writtenPanel(p){
 node('h3',p===118?'Where is each object?':'Self-check · sections 2 and 3',desk)
 node('small',p===118?'Enter the location in Korean or English. Use none for a missing item.':'Enter one blank at a time in reading order. Compare alternative phrasings with the printed models.',desk)
 const clean=s=>s.normalize('NFC').toLowerCase().replace(/[\s.!?,。]/g,'')
 const breaks={68:4,88:2,106:3,124:3,142:3,163:2,183:3,203:2}
 data.written[p].forEach((a,i)=>{
 let id='written'+p+'-'+i,box=node('article','',desk),row=node('div','',box,'row')
 if(i===0||breaks[p]===i)node('small',p===118?'Listening 2':i===0?'Section 2':'Section 3',row)
 node('b',String(i+1),row)
 let inp=node('input','',row);inp.size=14;inp.setAttribute('aria-label','Blank '+(i+1));inp.value=st.answers[id]||''
 let out=node('output','',box)
 function result(){out.textContent=st.scores[id]===true?'Matches the model':st.scores[id]===false?'Different from the model. Check the ending or compare your wording.':''}
 function grade(){if(!inp.value.trim())return;st.scores[id]=a.split('/').some(x=>clean(x)===clean(inp.value));save();result()}
 inp.oninput=()=>{st.answers[id]=inp.value;delete st.scores[id];save();result()}
 inp.onkeydown=e=>{if(e.key==='Enter')grade()}
 button('Check',grade,row);button('Reveal',()=>out.textContent=a.split('/').join(' · '),row);result()
 })
}
