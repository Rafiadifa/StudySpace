'use strict'
// Two Ponds Student's Book 1A (original edition), printed pages.
const snuAudio=(()=>{
 const pages=[
 [31,33,36,38,40,42,43,46],
 [55,56,57,58,59,60,61,62,67,67],
 [73,74,76,77,78,79,80,81,87,87],
 [93,94,95,96,97,98,99,100,105,105],
 [111,112,113,114,115,116,117,118,123,123],
 [129,130,131,132,133,134,135,136,141,141],
 [147,148,149,151,152,153,155,156,162,162],
 [169,170,171,173,174,175,176,177,182,182],
 [189,190,191,192,193,194,196,197,202,202]]
 const kinds=['Grammar 1','Grammar 2','Speaking 1','Grammar 3','Grammar 4','Speaking 2','Listening 1','Listening 2','Pronunciation 1','Pronunciation 2']
 const tracks=pages.flatMap((list,u)=>list.map((p,j)=>({p,u,title:u?kinds[j]:'Hangul '+(j+1)})))
 const local=location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname)
 const blobs=new Map()
 let player,speed=1
 let fragment=null,activeButton=null,delay=null,repeat=false
 function stopLine(){
  clearTimeout(delay)
  if(fragment){fragment.onended=null;fragment.onerror=null;fragment.pause();fragment=null}
  if(activeButton){
   activeButton.textContent=activeButton.dataset.caption
   activeButton.classList.remove('primary')
   activeButton.setAttribute('aria-pressed','false')
   activeButton=null
  }
 }
 function playLine(btn,f){
  const toggle=btn===activeButton
  stopLine()
  if(toggle)return
  player?.pause()
  const src=blobs.get(f)||(local?'../../../materials/korean/reader/audio/lines/'+f:null)
  function missing(){
   stopLine()
   document.getElementById('warning').textContent='Line audio unavailable. Reconnect the complete reader folder with audio/lines.'
  }
  if(!src){missing();return}
  const audio=fragment=new Audio(src)
  activeButton=btn
  btn.setAttribute('aria-pressed','true')
  btn.classList.add('primary')
  audio.defaultPlaybackRate=audio.playbackRate=speed
  function start(){
   if(fragment!==audio)return
   btn.textContent='■ Stop'
   audio.currentTime=0
   audio.play().catch(()=>{if(fragment===audio)missing()})
  }
  audio.onerror=()=>{if(fragment===audio)missing()}
  audio.onended=()=>{
   if(fragment!==audio)return
   if(!repeat){stopLine();return}
   btn.textContent='Your turn · Stop'
   delay=setTimeout(start,Math.max(1800,1000*audio.duration/speed+500))
  }
  start()
 }
 function practice(parent){
  const label=document.createElement('label')
  label.innerHTML='<input type="checkbox"> Repeat each clip with a pause for me'
  let box=label.firstChild
  box.checked=repeat
  box.onchange=()=>{repeat=box.checked;if(!repeat&&fragment?.ended)stopLine()}
  parent.append(label)
 }
 function line(parent,page,index,text){
  const track=tracks.findIndex(t=>t.p===page)+2
  if(track<10)return
  const controls=document.createElement('div')
  controls.className='row'
  controls.style.gap='3px'
  parent.append(controls)
  function add(caption,n,tip){
   const b=document.createElement('button')
   b.type='button';b.title=tip;b.textContent=b.dataset.caption=caption
   b.setAttribute('aria-label',caption+' · '+tip);b.setAttribute('aria-pressed','false')
   b.onclick=()=>playLine(b,'line-'+track+'-'+index+'-'+n+'.mp3')
   controls.append(b)
  }
  add('▷ Line '+index,0,text)
  const sentences=text.split(/(?<=[.?!])\s+/)
  if(sentences.length>1)sentences.forEach((s,i)=>add('Sentence '+(i+1),i+1,s))
 }

 function load(files){
  for(let url of blobs.values())URL.revokeObjectURL(url)
  blobs.clear()
  for(let f of files)if(/^(?:track-\d\d|line-\d\d-\d+-\d+)\.mp3$/.test(f.name))blobs.set(f.name,URL.createObjectURL(f))
 }
 function stop(){stopLine();if(player){player.pause();player=null}}
 function mount(parent,index,reader){
  stop()
  if(!parent)return
  const wrap=document.createElement('div')
  wrap.className='tint'
  parent.append(wrap)
  if(!reader&&!local){
   wrap.innerHTML='<a href="reader.html?page='+tracks[index].p+'">Open the workbook for official lesson audio →</a>'
   return
  }
  wrap.innerHTML='<small class="label">Two Ponds · SNU Korean 1A</small><select aria-label="Publisher track" style="width:100%"></select><audio controls preload="none" style="display:block;width:100%;margin:10px 0"></audio><div class="row"><button>Replay</button><select aria-label="Playback speed"></select><label><input type="checkbox"> Loop</label></div><output></output>'
  let [menu,rate]=wrap.querySelectorAll('select'),a=player=wrap.querySelector('audio'),out=wrap.querySelector('output')
  a.onplay=stopLine
  tracks.forEach(({p,u,title},i)=>menu.add(new Option(String(i+2).padStart(2,'0')+' · '+(u?'U'+u+' · ':'')+title+' · p. '+p,i)))
  for(let n of [.6,.75,.9,1,1.15,1.25])rate.add(new Option(n+'×',n))
  rate.value=speed;rate.onchange=()=>{speed=+rate.value;a.playbackRate=speed;if(fragment)fragment.playbackRate=speed}
  wrap.querySelector('input').onchange=e=>a.loop=e.target.checked
  wrap.querySelector('button').onclick=()=>{a.currentTime=0;a.play().catch(()=>{out.textContent='Check the audio folder and try again.'})}
  a.onerror=()=>{out.textContent='Missing MP3. Reconnect the reader folder including audio.'}
  function select(){stopLine()
   const f='track-'+String(+menu.value+2).padStart(2,'0')+'.mp3'
   out.textContent=''
   a.pause()
   if(!local&&!blobs.has(f)){a.removeAttribute('src');a.load();out.textContent='Choose the reader folder with the audio subfolder.';return}
   a.src=blobs.get(f)||'../../../materials/korean/reader/audio/'+f
   a.defaultPlaybackRate=a.playbackRate=speed
  }
  menu.value=index;menu.onchange=select;select()
 }
 window.addEventListener('pagehide',()=>{stopLine();player?.pause()})
 return {load,stop,stopLine,line,practice,tracks,mount,lesson(i){mount(document.getElementById('official'),i?8+(i-1)*10+2:0,false)}}
})()
