(()=>{
const root=document.getElementById('timer').attachShadow({mode:'open'})
root.innerHTML=`<style>*{box-sizing:border-box}main{pointer-events:auto;position:absolute;z-index:1;left:7vw;top:50%;transform:translateY(-50%);width:min(28vw,56vh,450px);min-width:min(300px,82vw,88vh);aspect-ratio:1;border-radius:50%;color:white;background:linear-gradient(145deg,#49465f91,#162541c4);backdrop-filter:blur(24px) saturate(125%);box-shadow:0 22px 60px #26233e42,inset 0 0 0 1px #ffffff94,inset 0 0 40px #ffffff1a;display:grid;place-items:center;container-type:inline-size;cursor:grab;touch-action:none;user-select:none}
main:active{cursor:grabbing}
svg{fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}
#dial{position:absolute;width:100%;height:100%;pointer-events:none}
section{text-align:center;position:relative}
#label{font-size:4cqw;letter-spacing:.4em;padding-left:.4em;display:flex;align-items:center;justify-content:center;gap:3cqw}
#label:before,#label:after{content:"";width:1.4cqw;height:1.4cqw;background:#ffe1ac;transform:rotate(45deg)}
#time{font:300 23cqw/1.25 "Segoe UI",Arial,sans-serif;letter-spacing:-.045em;font-variant-numeric:tabular-nums;margin:1cqw 0 4cqw}
nav{display:flex;justify-content:center;align-items:center;gap:4cqw}
button{border:1px solid #fff6;color:white;background:#ffffff12;border-radius:50%;width:11cqw;height:11cqw;padding:2.7cqw;cursor:pointer;display:grid;place-items:center;transition:.2s}
button svg{width:100%;stroke-width:1.7}
#play{width:16cqw;height:16cqw;background:#fff1da;color:#47445f;padding:4.6cqw;box-shadow:0 6px 20px #18152830}
button:hover{transform:scale(1.08);background:#fff4}
@media(max-aspect-ratio:1/1){main{left:50%;top:72%;transform:translate(-50%,-50%);width:min(68vw,44vh)}}
.todo-wrap{position:absolute;top:8.5%;right:9.5%;z-index:5;font:13px/1.5 "Segoe UI","Microsoft YaHei",sans-serif;text-align:left;user-select:none}
#todo-toggle{display:grid;place-items:center;width:34px;height:34px;padding:8px;border:1px solid rgba(255,255,255,.24);color:#ffe1ac;background:rgba(24,31,51,.62);border-radius:50%;box-shadow:0 4px 14px rgba(13,15,26,.28),inset 0 0 0 1px rgba(255,255,255,.05);cursor:pointer;transition:background .2s,color .2s,border-color .2s,transform .2s}
#todo-toggle svg{display:block;width:100%;height:100%;stroke-width:1.9}
.todo-wrap.open #todo-toggle,.todo-wrap:focus-within #todo-toggle{background:#ffe1ac;color:#352a25;border-color:#ffe1ac;transform:scale(1.06)}
.todo-card{position:absolute;top:-4px;left:calc(100% + 16px);z-index:6;width:316px;max-width:calc(100vw - 30px);padding:14px 14px 11px;border:1px solid rgba(245,199,152,.36);border-radius:16px;background:linear-gradient(155deg,rgba(41,40,60,.97),rgba(16,20,34,.97));box-shadow:0 18px 48px rgba(8,10,21,.65),inset 0 1px 0 rgba(255,255,255,.08);backdrop-filter:blur(14px);color:#f2eef6;text-align:left;user-select:text;cursor:default;opacity:0;visibility:hidden;pointer-events:none;transform:translateX(-6px) scale(.985);transform-origin:top left;transition:opacity .16s ease,transform .16s ease,visibility .16s}
.todo-card:before{content:"";position:absolute;left:-18px;top:0;bottom:0;width:18px}
.todo-wrap:focus-within .todo-card,.todo-wrap.open .todo-card{opacity:1;visibility:visible;pointer-events:auto;transform:none}
.todo-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:9px}
.todo-title{font-size:15px;font-weight:600;letter-spacing:.08em;color:#fff3df}
.todo-count{font-size:12px;color:#c6c2d6;font-variant-numeric:tabular-nums;white-space:nowrap}
.todo-list{display:flex;flex-direction:column;gap:3px;max-height:220px;overflow-y:auto;margin:0 -6px;padding:1px 6px;scrollbar-width:thin;scrollbar-color:rgba(245,199,152,.4) transparent;overscroll-behavior:contain;touch-action:pan-y}
.todo-list::-webkit-scrollbar{width:5px}
.todo-list::-webkit-scrollbar-thumb{background:rgba(245,199,152,.35);border-radius:5px}
.todo-empty{margin-bottom:2px;padding:20px 10px;border:1px dashed rgba(255,255,255,.14);border-radius:10px;color:#a7a2ba;text-align:center;font-size:12.5px;line-height:1.75}
.todo-item{display:flex;align-items:center;gap:7px;padding:4px 4px 4px 3px;border-radius:9px;transition:background .15s}
.todo-item:hover{background:rgba(255,255,255,.055)}
.todo-check{-webkit-appearance:none;appearance:none;position:relative;flex:none;width:17px;height:17px;margin:0;border:1.5px solid rgba(255,225,172,.6);border-radius:5px;background:transparent;cursor:pointer;transition:background .15s,border-color .15s}
.todo-check:checked{background:#ffe1ac;border-color:#ffe1ac}
.todo-check:checked:after{content:"";position:absolute;left:5px;top:1px;width:4px;height:9px;border:solid #2d2528;border-width:0 2px 2px 0;transform:rotate(42deg)}
.todo-check:focus-visible,.todo-del:focus-visible,#todo-toggle:focus-visible,.todo-add button:focus-visible,.todo-clear:focus-visible{outline:2px solid #ffe1ac;outline-offset:2px}
.todo-text{flex:1;min-width:0;width:100%;padding:3px 2px;border:0;border-radius:4px;outline:none;background:transparent;color:#f4eff7;font:inherit;font-size:13.5px;line-height:1.55;cursor:text}
.todo-text:focus{background:rgba(255,255,255,.06);box-shadow:inset 0 -1px 0 rgba(255,225,172,.6)}
.todo-item.done .todo-text{color:#8d889f;text-decoration:line-through rgba(185,177,198,.85);opacity:.82}
.todo-del{flex:none;display:grid;place-items:center;width:25px;height:25px;padding:0;border:0;border-radius:50%;background:transparent;color:#cfc8dd;font:18px/1 Arial,sans-serif;cursor:pointer;opacity:.62;transition:background .15s,color .15s,opacity .15s,transform .15s}
.todo-item:hover .todo-del,.todo-del:focus-visible{opacity:1}
.todo-del:hover{background:rgba(255,140,140,.15);color:#ffb2b2;transform:none}
.todo-add{display:flex;align-items:center;gap:6px;margin-top:9px;padding-top:10px;border-top:1px solid rgba(255,255,255,.09)}
.todo-new{flex:1;min-width:0;width:100%;padding:8px 10px;border:1px solid rgba(255,255,255,.17);border-radius:9px;outline:none;background:rgba(14,17,32,.65);color:#f4eff7;font:inherit;font-size:13px;cursor:text;transition:border-color .15s,box-shadow .15s}
.todo-new::placeholder{color:#8f8ba4}
.todo-new:focus{border-color:rgba(255,225,172,.6);box-shadow:0 0 0 3px rgba(255,225,172,.1)}
.todo-add button{flex:none;display:grid;place-items:center;width:33px;height:33px;padding:0;border:1px solid rgba(255,225,172,.33);border-radius:9px;background:rgba(255,225,172,.11);color:#ffe1ac;font:400 21px/1 "Segoe UI",Arial,sans-serif;cursor:pointer;transition:background .15s,color .15s,transform .15s}
.todo-add button:hover{background:#ffe1ac;color:#2d2528;transform:none}
.todo-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:7px;font-size:11.5px;color:#9e99b3}
.todo-clear{display:inline-flex;align-items:center;flex:none;width:auto;height:auto;border:0;background:transparent;padding:2px 4px;border-radius:6px;color:#d8c7b1;font:inherit;white-space:nowrap;cursor:pointer;transition:color .15s,background .15s,transform .15s}
.todo-clear:hover{color:#ffe1ac;background:rgba(255,225,172,.07);transform:none}
.todo-clear[hidden]{display:none}
@media(max-aspect-ratio:1/1){
.todo-card{top:auto;bottom:calc(100% + 16px);left:auto;right:-58px;transform:translateY(6px) scale(.985);transform-origin:bottom right}
.todo-wrap:focus-within .todo-card,.todo-wrap.open .todo-card{transform:none}
.todo-card:before{left:0;right:0;top:auto;bottom:-18px;width:auto;height:18px}
}
@media(hover:hover){
#todo-toggle:hover{background:#ffe1ac;color:#352a25;border-color:#ffe1ac;transform:scale(1.06)}
.todo-wrap:hover .todo-card{opacity:1;visibility:visible;pointer-events:auto;transform:none}
}
@media(prefers-reduced-motion:reduce){#todo-toggle,.todo-card,.todo-item,.todo-check,.todo-del,.todo-new,.todo-add button,.todo-clear{transition:none}}
</style><main title="拖动移动计时器">
<svg id="dial" viewBox="0 0 400 400">
<circle cx="200" cy="200" r="184" stroke="#ffffff38" stroke-width="3"/>
<circle cx="200" cy="200" r="168" stroke="#ffffff70" stroke-width="6" stroke-linecap="butt" pathLength="120" stroke-dasharray=".13 .87"/>
<g transform="rotate(-90 200 200)" stroke="#ffdfac">
<circle id="progress" cx="200" cy="200" r="184" pathLength="1" stroke-dasharray="1" stroke-width="3"/>
<circle id="dot" cx="384" cy="200" r="5" fill="white" style="filter:drop-shadow(0 0 5px #ffce8c)"/>
</g></svg>
<section><div id="label">专注</div><div id="time" role="timer">25:00</div>
<nav>
<button id="reset" title="重置" aria-label="重置"><svg viewBox="0 0 24 24"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/></svg></button>
<button id="play"><svg viewBox="0 0 24 24"><path id="symbol" fill="currentColor"/></svg></button>
<button id="skip" title="下一阶段" aria-label="下一阶段"><svg viewBox="0 0 24 24"><path d="M5 5v14l10-7zM19 5v14"/></svg></button>
</nav></section><div class="todo-wrap" id="todo"><button id="todo-toggle" type="button" title="待办清单" aria-label="待办清单：悬停查看，点击固定" aria-haspopup="dialog" aria-expanded="false" aria-controls="todo-card"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.2 6.1l1.5 1.5 2.8-3.1M3.2 12.1l1.5 1.5 2.8-3.1M3.2 18.1l1.5 1.5 2.8-3.1"/></svg></button><div class="todo-card" id="todo-card" role="dialog" aria-label="待办清单"><div class="todo-head"><span class="todo-title">待办清单</span><span class="todo-count" id="todo-count">暂无待办</span></div><div class="todo-list" id="todo-list"></div><div class="todo-add"><input class="todo-new" id="todo-new" type="text" maxlength="120" placeholder="添加待办，回车保存" aria-label="新的待办事项" autocomplete="off"><button id="todo-add" type="button" title="添加待办" aria-label="添加待办">+</button></div><div class="todo-foot"><span id="todo-hint">点击文字可直接修改</span><button class="todo-clear" id="todo-clear" type="button" hidden>清除已完成</button></div></div></div></main>`

const $=id=>root.getElementById(id),box=root.querySelector('main')
const TODO_KEY='fumiTodoList',TODO_MAX=200,TODO_TEXT_MAX=120
function newTodoId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function loadTodos(){
 try{
  const raw=JSON.parse(localStorage.getItem(TODO_KEY)||'[]')
  if(!Array.isArray(raw))return []
  const seen=new Set(),result=[]
  for(const entry of raw.slice(0,TODO_MAX)){
   if(!entry||typeof entry.text!=='string')continue
   const text=entry.text.trim().slice(0,TODO_TEXT_MAX)
   if(!text)continue
   let id=typeof entry.id==='string'&&entry.id&&!seen.has(entry.id)?entry.id:newTodoId()
   while(seen.has(id))id=newTodoId()
   seen.add(id)
   result.push({id,text,done:!!entry.done})
  }
  return result
 }catch{return []}
}
let todos=loadTodos()
const todoWrap=$('todo'),todoToggle=$('todo-toggle'),todoList=$('todo-list'),todoNew=$('todo-new'),todoCount=$('todo-count'),todoClear=$('todo-clear'),todoHint=$('todo-hint')
function persistTodos(){try{localStorage.setItem(TODO_KEY,JSON.stringify(todos))}catch{}}
function updateTodoSummary(){
 const done=todos.reduce((count,item)=>count+(item.done?1:0),0)
 todoCount.textContent=todos.length?done+' / '+todos.length+' 已完成':'暂无待办'
 todoClear.hidden=!done
}
function renderTodos(){
 todoList.textContent=''
 updateTodoSummary()
 if(!todos.length){
  const empty=document.createElement('div')
  empty.className='todo-empty'
  empty.textContent='还没有待办事项，在下面添加一项吧。'
  todoList.append(empty)
  return
 }
 for(const item of todos){
  const row=document.createElement('div')
  row.className='todo-item'+(item.done?' done':'')
  const check=document.createElement('input')
  check.type='checkbox';check.className='todo-check';check.checked=item.done
  check.setAttribute('aria-label',(item.done?'已完成：':'标记完成：')+item.text)
  check.addEventListener('change',()=>{
   item.done=check.checked
   check.setAttribute('aria-label',(item.done?'已完成：':'标记完成：')+item.text)
   row.classList.toggle('done',item.done)
   updateTodoSummary()
   persistTodos()
  })
  const text=document.createElement('input')
  text.type='text';text.className='todo-text';text.value=item.text;text.maxLength=TODO_TEXT_MAX;text.autocomplete='off';text.spellcheck=false
  text.placeholder='待办内容';text.setAttribute('aria-label','待办内容')
  let original=item.text
  text.addEventListener('focus',()=>{original=item.text})
  text.addEventListener('input',()=>{item.text=text.value;persistTodos()})
  text.addEventListener('blur',()=>{
   const clean=item.text.trim()
   if(!clean){
    todos=todos.filter(entry=>entry!==item)
    persistTodos()
    renderTodos()
    return
   }
   if(clean!==item.text){item.text=clean;persistTodos()}
   if(text.value!==clean)text.value=clean
  })
  text.addEventListener('keydown',event=>{
   if(event.isComposing)return
   if(event.key==='Enter'){event.preventDefault();text.blur()}
   else if(event.key==='Escape'){event.preventDefault();item.text=original;text.value=original;persistTodos();text.blur()}
  })
  const remove=document.createElement('button')
  remove.type='button';remove.className='todo-del';remove.title='删除';remove.setAttribute('aria-label','删除待办：'+item.text);remove.textContent='×'
  remove.addEventListener('click',()=>{
   todos=todos.filter(entry=>entry!==item)
   persistTodos()
   renderTodos()
   todoNew.focus()
  })
  row.append(check,text,remove)
  todoList.append(row)
 }
}
function addTodo(){
 const raw=todoNew.value.trim()
 if(!raw)return
 if(todos.length>=TODO_MAX){todoHint.textContent='最多保存 '+TODO_MAX+' 项待办';todoNew.focus();return}
 todos.push({id:newTodoId(),text:raw.slice(0,TODO_TEXT_MAX),done:false})
 todoNew.value=''
 todoHint.textContent='点击文字可直接修改'
 persistTodos()
 renderTodos()
 todoNew.focus()
}
todoNew.addEventListener('keydown',event=>{
 if(event.isComposing)return
 if(event.key==='Enter'){event.preventDefault();addTodo()}
})
todoNew.addEventListener('input',()=>{todoHint.textContent='点击文字可直接修改'})
$('todo-add').addEventListener('click',addTodo)
todoClear.addEventListener('click',()=>{
 todos=todos.filter(item=>!item.done)
 persistTodos()
 renderTodos()
 todoNew.focus()
})
function todoIsOpen(){return todoWrap.classList.contains('open')||todoWrap.matches(':focus-within')||(matchMedia('(hover:hover)').matches&&todoWrap.matches(':hover'))}
function syncTodoAria(){todoToggle.setAttribute('aria-expanded',todoIsOpen()?'true':'false')}
todoToggle.addEventListener('click',()=>{
 const pinned=todoWrap.classList.toggle('open')
 if(!pinned&&root.activeElement===todoToggle)todoToggle.blur()
 syncTodoAria()
})
todoWrap.addEventListener('keydown',event=>{
 event.stopPropagation()
 if(event.key==='Escape'){
  event.preventDefault()
  todoWrap.classList.remove('open')
  if(root.activeElement&&typeof root.activeElement.blur==='function')root.activeElement.blur()
  syncTodoAria()
 }
})
document.addEventListener('pointerdown',event=>{
 if(!todoWrap.classList.contains('open')||event.composedPath().includes(todoWrap))return
 todoWrap.classList.remove('open')
 const active=root.activeElement
 if(active&&todoWrap.contains(active)&&typeof active.blur==='function')active.blur()
 syncTodoAria()
},true)
for(const type of ['pointerenter','pointerleave','focusin','focusout'])todoWrap.addEventListener(type,()=>{queueMicrotask(syncTodoAria)})
window.addEventListener('storage',event=>{if(event.key===TODO_KEY||event.key===null){todos=loadTodos();renderTodos()}})
renderTodos()
let drag,placed=false
function place(x,y){
 const size=box.offsetWidth
 box.style.transform='none'
 box.style.left=Math.max(0,Math.min(innerWidth-size,x))+'px'
 box.style.top=Math.max(0,Math.min(innerHeight-size,y))+'px'
}
box.onpointerdown=e=>{
 if(e.target.closest('button,input,textarea,select,label,.todo-card')||!e.isPrimary)return
 const r=box.getBoundingClientRect()
 drag=[e.clientX-r.left,e.clientY-r.top]
 box.setPointerCapture(e.pointerId)
}
box.onpointermove=e=>{if(drag&&e.isPrimary){placed=true;place(e.clientX-drag[0],e.clientY-drag[1])}}
box.onlostpointercapture=()=>drag=null
window.addEventListener('resize',()=>{if(placed&&box.offsetWidth)place(box.offsetLeft,box.offsetTop)})
const config=window.FumiTimerConfig
let settings=config.load()
let state={rest:false,end:0,left:config.duration(settings,false),total:config.duration(settings,false)},audio
try{const saved=JSON.parse(localStorage.fumiTimer);if(saved&&typeof saved==='object'){const hadTotal=Number.isFinite(saved.total)&&saved.total>0;Object.assign(state,saved);state.rest=!!state.rest;if(!hadTotal)state.total=saved.rest?300000:1500000}}catch{}
function save(){try{localStorage.fumiTimer=JSON.stringify(state)}catch{}}
function configured(rest=state.rest){return config.duration(settings,rest)}
function reset(){state.end=0;state.total=configured();state.left=state.total;save();draw()}
function next(){state.rest=!state.rest;reset()}
// A fresh, idle round follows the latest setting even when the timer page was
// closed while the setting changed. Running or partly spent rounds are kept.
function alignFreshRound(){
 if(!state.end&&state.left===state.total){
  const fresh=configured()
  if(state.total!==fresh){state.total=fresh;state.left=fresh;save()}
 }
}
alignFreshRound()
function draw(){
 if(state.end){
 state.left=state.end-Date.now()
 if(state.left<=0){
 next()
 if(audio){
 const o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=660;g.gain.value=.14;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+1)
 o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+1)
 }
 return
 }}
 const n=Math.ceil(state.left/1000),v=[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':')
 const label=state.rest?'休息':'专注'
 if(document.title!==v+' · '+label)document.title=v+' · '+label
 if($('time').textContent!==v)$('time').textContent=v
 if($('label').textContent!==label)$('label').textContent=label
 const total=state.total||configured(),ratio=Math.max(0,Math.min(1,state.left/total))
 $('progress').style.strokeDashoffset=1-ratio
 $('dot').setAttribute('transform','rotate('+ratio*360+' 200 200)')
 const action=state.end?'暂停':'开始'
 if($('play').title!==action){
 $('play').title=action;$('play').setAttribute('aria-label',action)
 $('symbol').setAttribute('d',state.end?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 4v16l13-8z')
 }}
$('play').onclick=()=>{
 try{audio??=new AudioContext();audio.resume()}catch{}
 if(state.end){draw();state.end=0}else state.end=Date.now()+state.left
 save();draw()
}
$('reset').onclick=reset;$('skip').onclick=next
document.onkeydown=e=>{if(stage.classList.contains('expanded')&&e.target!==document.getElementById('leave')&&e.code==='Space'&&!e.repeat){e.preventDefault();$('play').click()}}
draw();setInterval(()=>{if(state.end)draw()},200)

function syncSettings(){
 const nextSettings=config.load()
 if(nextSettings.focus===settings.focus&&nextSettings.rest===settings.rest)return
 settings=nextSettings
 alignFreshRound()
 draw()
}
window.addEventListener('storage',e=>{if(e.key===config.KEY||e.key===null)syncSettings()})
window.addEventListener('focus',syncSettings)

new ResizeObserver(()=>{if(placed&&box.offsetWidth)place(box.offsetLeft,box.offsetTop)}).observe(box)
})()
