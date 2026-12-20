'use strict'
const $=id=>document.getElementById(id), ko=document.body.className==='ko', key=ko?'ko_snu1_v1':'en_advanced_v1'
const tabs=ko?['Lessons','Hangul lab','Practice','Review','Notebook']:['Lessons','Writing','Speaking','Read & listen','Practice','Review','Notebook']
let state={unit:0,done:{},notes:{},cards:{},essay:0,talk:0,part:1,tab:0,checks:{}}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{$('warning').textContent='Storage unavailable. Export your notes before leaving.'}}
function theme(){let t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('studyhub_theme',t)}catch{}}
const deck=units.flatMap((u,i)=>u[2].split('|').map(pair=>[...pair.split('='),i]))
const btn=(name,action,c='')=>`<button class="${c}" onclick="${action}">${name}</button>`
const choices=(arr,n)=>arr.map((v,i)=>`<option value="${i}" ${i===n?'selected':''}>${v}</option>`).join('')
const num=i=>String(ko?i:i+1).padStart(2,'0')
const fold=(name,s)=>`<details><summary>${name}</summary><p>${s}</p></details>`
const note=(id,rows=3)=>`<textarea rows="${rows}" id="${id}" aria-label="${id}" placeholder="Write here… Saved in this browser." oninput="state.notes[this.id]=this.value;save();countWords()"></textarea>`
function setVoice(on){state.voice=on;session=null;render()}
const sound=(s)=>ko&&!state.voice?'':btn('▷ Listen',`speak(decodeURIComponent('${encodeURIComponent(s).replaceAll("'","%27")}'))`)
function speak(s){
 if(ko){if(!state.voice)return;document.querySelector('audio')?.pause()}
 if(!window.speechSynthesis){$('warning').textContent='Speech playback unavailable.';return}
 speechSynthesis.cancel()
 let u=new SpeechSynthesisUtterance(s);u.lang=ko?'ko-KR':'en-GB';u.rate=ko?.8:.95
 u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))$('warning').textContent='Voice unavailable. Check your device language settings.'}
 speechSynthesis.speak(u)
}
let clock,rec,stream,url,request=0,session=null
function stopMedia(){
 request++;if(rec?.state==='recording')rec.stop()
 stream?.getTracks().forEach(t=>t.stop());if(url)URL.revokeObjectURL(url)
 rec=stream=url=null
}
function render(tab=state.tab){
 if(ko){snuAudio.stop();$('voiceOpt').checked=!!state.voice}
 clearInterval(clock);stopMedia();window.speechSynthesis?.cancel()
 state.tab=tab;save()
 $('tabs').innerHTML=tabs.map((t,i)=>btn(t,'render('+i+')',i===tab?'active':'')).join('')
 $('view').innerHTML=({'Lessons':lesson,'Hangul lab':lab,'Practice':practice,'Review':review,'Writing':writing,'Speaking':speaking,'Read & listen':()=>maintenance(),'Notebook':book})[tabs[tab]]()
 if(ko&&tab===0)snuAudio.lesson(state.unit)
 if(ko&&!state.voice)document.querySelectorAll('.words button[onclick^="speak"]').forEach(b=>{b.disabled=true;b.style.opacity=1;b.style.cursor='default'})
 document.querySelectorAll('textarea').forEach(t=>t.value=state.notes[t.id]||'')
 countWords();document.querySelector('aside .active')?.scrollIntoView({block:'nearest',inline:'nearest'})
 window.scrollTo(0,0)
}
function choose(i){state.unit=i;session=null;render(0)}
function lesson(){
 let i=state.unit,[title,rule,,dialog,q,a,task]=units[i],lines=dialog.split('|'),done=Object.values(state.done).filter(Boolean).length
 return `<div class="grid"><aside><small>${done} / ${units.length} complete</small><progress value="${done}" max="${units.length}"></progress>${units.map((u,j)=>btn((state.done[j]?'✓':num(j))+'　'+u[0],'choose('+j+')',i===j?'active':'')).join('')}</aside><article>
 <section><span class="label">${ko?'SNU 1A companion':'Advanced English'} · ${num(i)}</span><h2>${title}</h2>${ko?textbook(i):"<p>"+rule+"</p>"}
 <div class="tint">${lines.map((l,j)=>j%2?'':`<div class="row"><b lang="${ko?'ko':'en'}">${l}</b>${ko?sound(l):''}</div>${ko?fold('Translation',lines[j+1]):'<p>'+lines[j+1]+'</p>'}`).join('')}</div>
 <h3>${ko?'Words & sounds':'Phrases in context'}</h3><small>${ko&&!state.voice?'Study the word pairs below.':'Select a phrase to hear a device voice.'}</small>
 <div class="words">${deck.map(([w,m,j],k)=>j===i?btn(w+'<small>'+m+'</small>','speak(deck['+k+'][0])'):'').join('')}</div>
 ${btn(ko&&i===0?'Build a syllable':'Practise this lesson',ko&&i===0?'render(1)':'startPractice()')}</section>
 <section><span class="label">Quick check</span><h3>${q}</h3><form class="row" onsubmit="check(event)"><input id="guess" aria-label="Your answer" autocomplete="off" required><button class="primary">Check</button></form><output id="result"></output>${fold('Hint',ko?['Look at the bottom letter.','Does the noun end in a consonant?','Look at the last vowel.','Find the final consonant.','Is this location or action?','Look at the vowel in the stem.','Use the shortened native form.','Watch the final ㅂ.','The stem ends in a consonant.'][i]:'Review the phrases and the worked comparison above.')}${fold('Reveal answer',a+' · '+rule)}
 <h3>Try it yourself</h3>${task}${note('lesson'+i)}
 <div class="row">${btn(state.done[i]?'✓ Completed · undo':'Mark complete','state.done[state.unit]=!state.done[state.unit];render()','primary')}${i+1<units.length?btn('Next lesson →','choose('+(i+1)+')'):btn('Review →','render(tabs.indexOf(\'Review\'))')}</div></section></article></div>`
}
function check(e){e.preventDefault();$('result').textContent=$('guess').value.toLowerCase().trim().replace(/[?.!]/g,'')===units[state.unit][5].toLowerCase()?'Correct. Now use it in a sentence.':'Try again or open the hint.'}
const initial=[...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'],vowels=[...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'],final=['–',...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ']
let target=0
const blocks=[...'한글한국서울대학교친구밥물강눈책집']
function lab(){return `<section class="center"><span class="label">Block builder · ${target+1} / ${blocks.length}</span><h2>Build ${blocks[target]}</h2><p>Pick an initial, a vowel and an optional final.</p>
<div class="row" style="justify-content:center">${[initial,vowels,final].map((list,i)=>`<label>${['Initial','Vowel','Final'][i]} <select id="b${i}" onchange="compose()">${choices(list,0)}</select></label>`).join('')}</div><div id="block" class="big">가</div><output id="feedback"></output>${soundBlock()} ${btn('Next block →','target=(target+1)%blocks.length;render()','primary')}
${fold('Show parts',parts(blocks[target]))}</section><section><h3>Reading guide</h3><p>ㄱ g/k · ㄴ n · ㄷ d/t · ㄹ r/l · ㅁ m · ㅂ b/p · ㅅ s · ㅇ silent/ng · ㅈ j · ㅊ ch · ㅋ k · ㅌ t · ㅍ p · ㅎ h</p><p>ㅏ a · ㅑ ya · ㅓ eo · ㅕ yeo · ㅗ o · ㅛ yo · ㅜ u · ㅠ yu · ㅡ eu · ㅣ i</p>These are memory cues. Compare 가, 까 and 카 with the publisher audio to hear plain, tense and aspirated sounds. Try reading 학교 as two blocks, then listen for the stronger second consonant.</section>`}
function soundBlock(){return !state.voice?'':btn('▷ Hear my block',"speak($('block').textContent)")}
function parts(s){let n=s.charCodeAt(0)-44032;return [initial[Math.floor(n/588)],vowels[Math.floor(n/28)%21],final[n%28]].join(' + ')}
function compose(){let [i,v,f]=[0,1,2].map(n=>+$('b'+n).value),s=String.fromCharCode(44032+i*588+v*28+f);$('block').textContent=s;$('feedback').textContent=s===blocks[target]?'Correct!':parts(s)}

function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function startPractice(){session=null;render(tabs.indexOf('Practice'))}
function practice(){
 let i=state.unit
 if(!session)session={todo:shuffle(deck.filter(d=>d[2]===i)),right:0,total:0,mode:'Meaning'}
 let {todo,right,total,mode}=session,d=todo[0],reverse=mode==='Recall'
 let pool=d?shuffle([d,...shuffle(deck.filter(x=>x!==d&&x[2]===i)).slice(0,3)]):[]
 return `<section><div class="row"><select aria-label="Lesson" onchange="state.unit=+this.value;startPractice()">${choices(units.map(u=>u[0]),i)}</select>${(ko&&!state.voice?['Meaning','Recall']:['Meaning','Recall','Listening']).map(m=>btn(m,"session.mode='"+m+"';render()",m===mode?'active':'')).join('')}</div><br><small>${right} correct · ${total} attempts · ${todo.length} left</small>
 ${d?`<div class="big">${mode==='Listening'?sound(d[0]):d[+reverse]}</div><div class="words" id="options">${pool.map(x=>btn(x[reverse?0:1],'answer('+deck.indexOf(x)+')')).join('')}</div><output id="answer"></output><div id="continue"></div>`: '<h2>Set complete</h2>'+btn('Again','startPractice()')+btn('Back to lesson','render(0)')}</section>`
}
function answer(k){
 let d=session.todo.shift(),ok=d===deck[k];session.total++
 if(ok)session.right++;else session.todo.push(d)
 $('options').querySelectorAll('button').forEach(b=>b.disabled=true)
 $('answer').textContent=(ok?'Correct · ':'Try this again later · ')+d[0]+' — '+d[1]
 $('continue').innerHTML=btn('Continue →','render()','primary')+' '+sound(d[0])
}
function review(){
 let cards=deck.filter(d=>d[2]<=state.unit||state.done[d[2]]||state.cards[d[0]]),due=cards.filter(d=>!(state.cards[d[0]]?.due>Date.now()))
 let d=due.sort((a,b)=>(state.cards[a[0]]?.due||Infinity)-(state.cards[b[0]]?.due||Infinity))[0]
 return `<section class="center"><span class="label">Spaced review · ${due.length} due or new / ${cards.length}</span><p>Includes lessons through ${num(state.unit)}, completed units and previously rated cards.</p>
 ${d?`<div class="big">${d[0]}</div>${sound(d[0])}<details><summary>Show meaning</summary><h2>${d[1]}</h2><p>Say it in a new sentence before rating.</p>${[0,1,2].map((g)=>btn(['Again · 1 min','Hard · 1 day','Good · '+Math.min(90,2*(state.cards[d[0]]?.days||1))+' days'][g],'grade('+deck.indexOf(d)+','+g+')')).join(' ')}</details>`:'<h2>Caught up</h2>Next review '+new Date(Math.min(...cards.map(d=>state.cards[d[0]].due))).toLocaleString()+' '+btn('Refresh','render()')}</section>`+`<section><h3>Phrase finder · ${deck.length}</h3><input type="search" placeholder="Search all lessons" aria-label="Search" oninput="filterWords(this.value)"><div id="results" class="words">${deck.map(([w,m],k)=>btn(w+'<small>'+m+'</small>','speak(deck['+k+'][0])')).join('')}</div></section>`
}
function filterWords(q){[...$('results').children].forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(q.toLowerCase()))}
function grade(k,g){let w=deck[k][0],days=g===2?Math.min(90,2*(state.cards[w]?.days||1)):g;state.cards[w]={days,due:Date.now()+(days*86400000||60000)};render()}
function timer(s){return `<div class="row"><b id="time">${format(s)}</b>${btn('Start','runClock(this,'+s+')')}${btn('Reset timer','resetTimer('+s+')')}</div>`}
function resetTimer(s){clearInterval(clock);$('time').textContent=format(s);$('view').querySelectorAll('button').forEach(b=>{if(b.textContent.startsWith('Start'))b.disabled=false})}
function format(s){return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function runClock(b,s){clearInterval(clock);b.disabled=true;let end=Date.now()+s*1000;clock=setInterval(()=>{let t=Math.max(0,Math.ceil((end-Date.now())/1000));$('time').textContent=t?format(t):'Time up';if(!t)clearInterval(clock)},250)}
function checks(id,items){return items.map((t,i)=>`<label><input type="checkbox" ${state.checks[id+i]?'checked':''} onchange="state.checks['${id+i}']=this.checked;save()"> ${t}</label>`).join('')}
function writing(){
 let i=state.essay,[title,q,tip,model,table]=essays[i],id='draft'+i
 return `<section><span class="label">Academic writing · original prompts</span><select aria-label="Writing task" onchange="state.essay=+this.value;render()">${choices(essays.map(e=>(e[4]?'Task 1 · ':'Task 2 · ')+e[0]),i)}</select><br><br><h2>${title}</h2><p>${q}</p>
 ${table?'<table>'+table.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table>':''}
 ${timer(table?1200:2400)}${note(id,13)}<small id="count"></small>
 ${fold('Planning hint',tip)}${fold('Compare a sample excerpt',model)}</section>
 <section><h3>Revision pass</h3>${checks(id,[table?'I identified the main trends and checked the numbers.':'I answered every part and supported my position with evidence.','Every paragraph develops one idea in a clear sequence.','I checked repeated words and unnatural combinations.','I checked subject–verb agreement, articles and punctuation.'])}
 <p>Rewrite your weakest paragraph here. Keep your original above.</p>${note('revision'+i,5)}
 <a href="https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-writing" target="_blank" rel="noopener">Official assessment criteria ↗</a></section>`
}
function countWords(){if(!$('count'))return;let words=$('draft'+state.essay).value.trim().split(/\s+/).filter(Boolean);$('count').textContent=words.length+' words · minimum '+(state.essay<4?250:150)+' · drafts saved locally'}
function speaking(){
 let {part:p,talk:i}=state
 return `<section><span class="label">Speaking · short drills</span><div class="row"><select aria-label="Topic" onchange="state.talk=+this.value;render()">${choices(talks.map(t=>t[0]),i)}</select>${[1,2,3].map(j=>btn('Part '+j,'state.part='+j+';render()',p===j?'active':'')).join('')}</div>
 <div class="tint"><h3>${talks[i][p]}</h3>${sound(talks[i][p])}</div>
 ${p===2?'Prepare for one minute. Jot down four cues.'+note('prep'+i,2)+btn('Start preparation','runClock(this,60)')+' Reset the timer before speaking.':'Give one specific example. Then explain why it matters.'}
 ${timer([0,30,120,60][p])}<br><div class="row">${btn('Record','record(this)','primary')}${btn('Stop','if(rec?.state===&quot;recording&quot;)rec.stop()')}</div><output id="status"></output><div id="player"></div><small>Allow microphone access to record. Save your take before switching views or recording again. The timer and recorder run independently.</small></section>
 <section><h3>Listen back</h3>${checks('talk'+i+p,['I developed the answer without long searches for words.','I used precise phrases and paraphrased when needed.','I varied sentence structure without losing control.','My stress, pace and sounds were easy to follow.'])}Write one phrase to improve on your next take.${note('take'+i+p)}</section>`
}
async function record(b){
 stopMedia();let id=request;b.disabled=true
 try{
 let mic=await navigator.mediaDevices.getUserMedia({audio:true})
 if(id!==request){mic.getTracks().forEach(t=>t.stop());return}
 stream=mic;let recorder=rec=new MediaRecorder(mic),chunks=[]
 recorder.ondataavailable=e=>chunks.push(e.data)
 recorder.onstop=()=>{mic.getTracks().forEach(t=>t.stop());if(id!==request)return
 url=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType}))
 $('player').innerHTML='<audio controls src="'+url+'"></audio> <a download="practice.'+(recorder.mimeType.includes('mp4')?'m4a':'webm')+'" href="'+url+'">Save recording</a>'
 $('status').textContent='Recording stopped';b.disabled=false}
 recorder.start();$('status').textContent='Recording… Press Stop when finished.'
 }catch{if(id===request){stopMedia();b.disabled=false;$('status').textContent='Microphone unavailable. Check permissions and use HTTPS or localhost.'}}
}
function book(){return `<section><h2>My notebook</h2><p>Keep a running list of mistakes. Write the original, your correction and a fresh example.</p>${note('log',7)}${btn('Export notes & drafts','exportNotes()','primary')}<p><small>Progress stays in this browser. Export excludes recordings.</small></p><div id="entries"></div></section>`}
function exportNotes(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([Object.entries(state.notes).map(([k,v])=>k+'\n'+v).join('\n\n')],{type:'text/plain'}));a.download=key+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
window.addEventListener('pagehide',stopMedia)
render()



