const $=s=>document.querySelector(s),canvas=$('canvas')
const gl=canvas.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false})
const mats=[
 ['皮肤面部',0,3,1.8,'ff9456',[1,.52,.34]],
 ['深色衣物',0,8,1.7,'356dbd',[.72,.73,1]],
 ['深色头发',5,75,1.65,'7849e3',[.95,.58,.48]],
 ['浅色发丝',5,75,.83,'fbda36',[1,.80,.49]],
 ['白色衣料',10,60,1.13,'3edfc5',[1,.94,.91]],
 ['手持物',0,10,1.56,'20dd3e',[.46,.59,1]],
 ['金色装饰',40,85,1.1,'30cfff',[.49,.82,1]],
 ['扑克牌骰子',65,95,.78,'ff2d69',[1,.72,.93]],
 ['背景环境',8,32,1.4,'37304a',[.76,.78,1]]]
let mode=3,on=true,program
let customOn=false,customWidth=1,customHeight=1,customTexture=null,customRecord=null,bgBusy=false
const BG_DB='fumiTimerMedia',BG_STORE='backgrounds',BG_KEY='custom',BG_MAX_DIM=4096,BG_MAX_FILE=64*1024*1024,BG_MAX_KEEP=12*1024*1024
const knobs=[]
function knob(parent,name,min,max,val,suffix,color){
 const label=document.createElement('label')
 label.innerHTML='<span>'+(color?'<i style="background:#'+color+'"></i>':'')+name+'</span><input type="range" min="'+min+'" max="'+max+'" value="'+val+'" aria-label="'+name+'"><output></output>'
 $(parent).append(label)
 const input=label.querySelector('input')
 function sync(){label.lastChild.value=input.value+suffix}
 input.oninput=()=>{sync();draw()}
 sync();knobs.push({input,sync,val})
}
knob('#global','光照强度',0,200,100,'%')
knob('#global','色温',2500,9500,5300,' K')
knob('#global','渐变系数',30,240,100,'%')
mats.forEach(([n,l,h,c,k])=>knob('#materials',n,l,h,h,'%',k))
const defaults=!matchMedia('(prefers-reduced-motion: reduce)').matches
let dynamic=defaults,layers=defaults,whole=defaults,last=0,panTime=0,panFade=0
knob('#motion','变化速度',25,250,100,'%')
knob('#motion','变化幅度',0,100,48,'%')
function switches(){
 for(const [id,active] of [['#dynamic',dynamic],['#layers',layers],['#whole',whole]]){
  $(id).classList.toggle('active',active)
  $(id).setAttribute('aria-pressed',active)
 }
}
switches()
$('#dynamic').onclick=()=>{dynamic=!dynamic;switches();view(3)}
$('#layers').onclick=()=>{layers=!layers;easeIn=0;switches();view(3)}
// Independent smooth random tracks with varying transition durations.
function randomTrack(){
 const rnd=()=>Math.random()*2-1
 let from=rnd(),to=rnd(),phase=Math.random(),span=4+Math.random()*5
 return dt=>{
  phase+=dt/span
  if(phase>=1){phase--;from=to;to=rnd();span=3.6+Math.random()*5.8}
  return from+(to-from)*phase*phase*(3-2*phase)
 }
}
const tracks=Array.from({length:9},randomTrack)
// The projected axis of a wide diffuser sweeps across the drawing.
let travel=0, duration=5.5, start=-.36, end=.32
const tilt=randomTrack(), lift=randomTrack()
function advanceLight(dt){
 travel+=dt/duration
 if(travel>=1){
  travel-=1
  start=end
  end=-Math.sign(start)*(.23+.21*Math.random())
  duration=4.5+Math.random()*4
 }
 tilt(dt*.8);lift(dt)
}
let floatTime=0, easeIn=0
$('#whole').onclick=()=>{whole=!whole;panFade=0;switches();view(3)}
function frame(now){
 requestAnimationFrame(frame)
 if(!program||!on||mode!==3||(!dynamic&&(customOn||(!layers&&!whole)))){last=now;return}

 if(now-last<32)return
 const dt=Math.min(.12,(now-last)/1000)*knobs[12].input.value/100
 last=now
 if(whole){panTime+=dt;panFade=Math.min(1,panFade+dt*.85)}
 if(dynamic)advanceLight(dt)
 if(dynamic)tracks.forEach(track=>track(dt))
 if(layers){floatTime+=dt;easeIn=Math.min(1,easeIn+dt*.8)}
 draw()
}
requestAnimationFrame(frame)

function view(i){
 if(customOn&&i===1)i=3
 mode=i;document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('active',i===j));draw()
}
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>view(i))
$('#switch').onclick=()=>{on=!on;$('#switch').classList.toggle('active',on);$('#switch').textContent=on?'背光已开启':'背光已关闭';view(3)}
$('#reset').onclick=()=>{dynamic=whole=defaults;layers=defaults;switches();knobs.forEach(k=>{k.input.value=k.val;k.sync()});if(!on)$('#switch').click();else view(3)}
function draw(){
 if(!program)return
 const u=n=>gl.getUniformLocation(program,n),v=knobs.map(k=>+k.input.value)
 gl.uniform1i(u('customOn'),customOn?1:0)
 gl.uniform2f(u('customSize'),customWidth,customHeight)
 gl.uniform1i(u('mode'),mode)
 gl.uniform3f(u('settings'),on?v[0]/100:0,v[1],v[2]/100)
 gl.uniform3fv(u('params[0]'),mats.flatMap((m,i)=>[m[1]/100,v[i+3]/100,m[3]]))
 const values=tracks.map(f=>f(0))
 const mean=values.slice(0,9).reduce((a,b)=>a+b,0)/9
 const amp=mode===3?v[13]/100:0
 const position=start+(end-start)*travel*travel*(3-2*travel)
 gl.uniform3f(u('diffuser'),position+.05*lift(0),.68*tilt(0),dynamic?amp:0)
 gl.uniform1fv(u('zones[0]'),values.slice(0,9).map(x=>dynamic?(x-mean)*amp*.68:0))
 const t=floatTime, fade=easeIn*easeIn*(3-2*easeIn)
 const amount=layers?amp*fade:0
 // Angular speed, phase, and two axes in source-image pixels.
 const offsets=[
  [.55,.35,2.6,-2.2],[.64,2.3,-2.1,-2.8],
  [1.11,.7,1.8,.9],[.43,1.1,-2.9,1.6],[.59,4.5,2.1,2.4],
  [1.26,3.7,-1.35,.95],[.94,5.4,1.5,-1.3],[1.04,2.1,-1.7,-.85]
 ].flatMap(([rate,phase,x,y])=>{
  const angle=t*rate+phase+.13*Math.sin(t*.31+phase)
  const along=Math.sin(angle),across=.31*Math.cos(angle*.83+phase)
  return [amount*(x*along-y*across),amount*(y*along+x*across)]
 }) 
 gl.uniform2fv(u('drift[0]'),offsets)


 const weight=whole?Math.min(1.5,amp*2)*panFade*panFade*(3-2*panFade):0
 gl.uniform3f(u("pan"),weight*.85*Math.sin(.49*panTime),weight*1.8*Math.sin(.72*panTime),weight)
 gl.drawArrays(gl.TRIANGLES,0,3)
 const caption=customOn?'自定义背景 · '+customWidth+' × '+customHeight+' · '+['上传原图','','估算透光率 · 黑色 0% 至白色 100%',on?'自适应背光':'背光关闭'][mode]:['高清底图 · 2751 × 1600','颜色对应右侧材质标记','黑色 0%　—　白色 100%　·　与光源强度无关',on?'线性空间合成　·　2751 × 1600':'背光关闭　·　显示原始像素'][mode]
 if($('#note').textContent!==caption)$('#note').textContent=caption
}
const stage=$('#stage')
function expand(active){
 stage.classList.toggle('expanded',active)

 if(!active) $('#full').focus({preventScroll:true});else document.activeElement?.blur()
}
async function enterNative(){
 if(stage.classList.contains('expanded')&&!document.fullscreenElement){
  try{await stage.requestFullscreen()}catch{}
 }
}
stage.addEventListener('click',e=>{
 if(e.target===canvas||e.composedPath().some(el=>el.id==='play'))enterNative()
})
document.addEventListener('keydown',e=>{
 if(e.code==='Space'&&!e.repeat&&e.target!==$('#leave'))enterNative()
})
$('#full').onclick=async()=>{
 view(3);expand(true)
 await enterNative()
}
function leave(){
 if(document.fullscreenElement===stage)document.exitFullscreen()
 else expand(false)
}
$('#leave').onclick=leave
document.addEventListener('fullscreenchange',()=>expand(document.fullscreenElement===stage))
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&stage.classList.contains('expanded')&&!document.fullscreenElement)leave()
})
async function boot(){
 if(!gl)throw Error('请使用支持 WebGL 2 的浏览器并启用硬件加速')
 const p=gl.createProgram()
 function shader(type,s){
 const sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\n'+s);gl.compileShader(sh)
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
 gl.attachShader(p,sh)}
 shader(gl.VERTEX_SHADER,`
 void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 uniform highp sampler2D tex[8]; uniform highp sampler2D customTex; uniform vec2 customSize; uniform int customOn; uniform float zones[9]; uniform vec3 diffuser; uniform vec2 drift[8]; uniform vec3 pan;
 uniform vec3 params[9],tints[9],keys[9],settings;
 uniform int mode;
 out vec4 result;
 vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),greaterThan(c,vec3(.04045)));}
 vec3 srgb(vec3 c){return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,greaterThan(c,vec3(.0031308)));}
 void main(){
 ivec2 q=ivec2(gl_FragCoord.xy);q.y=1599-q.y;
 vec2 pos=(vec2(q)+.5)/vec2(2751.,1600.);
 vec3 src,energy;
 if(customOn==1){
  vec2 cuv=pos;
  float canvasAspect=2751./1600.,imageAspect=customSize.x/max(customSize.y,1.);
  if(imageAspect>canvasAspect)cuv.x=(cuv.x-.5)*(canvasAspect/imageAspect)+.5;
  else cuv.y=(cuv.y-.5)*(imageAspect/canvasAspect)+.5;
  vec4 photo=texture(customTex,cuv);
  src=mix(vec3(17.,18.,24.)/255.,photo.rgb,photo.a);
  if(mode==0||(mode==3&&settings.x==0.)){result=vec4(src,1.);return;}
  // Use the image pyramid as a local average, reducing its weight at sharp edges.
  vec4 coarse=textureLod(customTex,cuv,3.);
  vec3 base=mix(vec3(17.,18.,24.)/255.,coarse.rgb,coarse.a);
  vec3 luma=vec3(.2126,.7152,.0722);
  float y=dot(src,luma),delta=y-dot(base,luma);
  float local=y-.36*delta*exp(-64.*delta*delta);
  float chroma=max(src.r,max(src.g,src.b))-min(src.r,min(src.g,src.b));
  float warm=smoothstep(.02,.11,src.r-src.b)*(1.-smoothstep(.22,.48,src.r-src.b))
            *smoothstep(-.04,.04,src.g-src.b)*smoothstep(-.03,.06,src.r-src.g)*smoothstep(.31,.65,y);
  float bright=smoothstep(.25,.94,local);
  float raw=.04+.51*bright+.26*chroma*smoothstep(.15,.65,local)+.13*smoothstep(.03,.21,delta);
  float transmission=mix(.02+.89*pow(clamp(raw,0.,1.),settings.z),.035,warm)*photo.a;
  if(mode==2){result=vec4(vec3(transmission),1.);return;}
  energy=transmission*mix(vec3(1.),src,.24);
 }else{
 // Constant displacement throughout each card, easing only outside its outline.
 vec2 p=pos*vec2(1200.,698.);
 vec2 a=p-vec2(225.5,449.);
 vec2 b=p-vec2(1138.,412.);
 vec2 da=abs(mat2(.866,-.5,.5,.866)*a)-vec2(33.,53.);
 vec2 db=abs(mat2(.866,.5,-.5,.866)*b)-vec2(51.,34.);
 vec2 nearCard=p-vec2(71.,286.);
 vec2 farCard=p-vec2(1105.,281.);
 vec2 dc=abs(mat2(.857,.515,-.515,.857)*nearCard)-vec2(62.,91.);
 vec2 dd=abs(mat2(.94,-.342,.342,.94)*farCard)-vec2(21.,33.);
 float objectMask[8]=float[8](
  1.-smoothstep(0.,14.,max(da.x,da.y)),
  1.-smoothstep(0.,14.,max(db.x,db.y)),
  1.-smoothstep(23.,34.,length(p-vec2(305.,205.))),
  1.-smoothstep(0.,12.,max(dc.x,dc.y)),
  1.-smoothstep(0.,10.,max(dd.x,dd.y)),
  1.-smoothstep(23.,33.,length(p-vec2(507.,107.))),
  1.-smoothstep(35.,45.,length(p-vec2(586.,103.))),
  1.-smoothstep(25.,35.,length(p-vec2(632.,235.))));
 vec2 shift=texture(tex[7],pos).r*pan.xy;
 for(int k=0;k<8;k++) shift=mix(shift,drift[k],objectMask[k]);
 bool moving=dot(shift,shift)>0.;
 vec2 coord=pos+shift/vec2(1200.,698.);
 src=(moving?texture(tex[0],coord).rgb:texelFetch(tex[0],q,0).rgb);

 if(mode==0||(mode==3&&settings.x==0.)){result=vec4(texelFetch(tex[0],q,0).rgb,1);return;}
 vec3 w[3],f[3];
 w[0]=(moving?texture(tex[1],coord).rgb:texelFetch(tex[1],q,0).rgb);w[1]=(moving?texture(tex[2],coord).rgb:texelFetch(tex[2],q,0).rgb);w[2]=(moving?texture(tex[3],coord).rgb:texelFetch(tex[3],q,0).rgb);
 f[0]=(moving?texture(tex[4],coord).rgb:texelFetch(tex[4],q,0).rgb);f[1]=(moving?texture(tex[5],coord).rgb:texelFetch(tex[5],q,0).rgb);f[2]=(moving?texture(tex[6],coord).rgb:texelFetch(tex[6],q,0).rgb);
 vec3 key=vec3(0);energy=vec3(0);float map=0.;
 for(int i=0;i<9;i++){
 float coverage=w[i/3][i%3];if(coverage==0.)continue;
 float trans=mix(params[i].x,params[i].y,pow(f[i/3][i%3],params[i].z*settings.z));
 map+=coverage*trans;key+=coverage*keys[i];energy+=coverage*trans*tints[i];
 }
 if(mode==1){result=vec4(key,1);return;}
 if(mode==2){result=vec4(vec3(map),1);return;}
 }
 vec2 uv=vec2(q)/vec2(2751.,1600.);
 float field=.91+.14*(1.-uv.y)+.07*(uv.x-.5);
 // Stationary broad regions, no translated light source.
 vec2 z=uv*2.;
 ivec2 cell=ivec2(floor(z));
 vec2 s=smoothstep(vec2(0.),vec2(1.),fract(z));
 int j=cell.y*3+cell.x;
 float variation=mix(mix(zones[j],zones[j+1],s.x),mix(zones[j+3],zones[j+4],s.x),s.y);
 // Broad, open-ended gradient with no point-source core.
 float axis=dot(uv-.5,normalize(vec2(1.,diffuser.y)))-diffuser.x;
 float soft=1.-smoothstep(.025,.67,abs(axis));
 float exposure=diffuser.z*(3.55*soft-1.55)+variation;
 field*=exp2(clamp(exposure,-2.7,2.35));

 vec3 lamp=mix(vec3(1.32,.69,.29),vec3(1.),smoothstep(2500.,6500.,settings.y));
 lamp=mix(lamp,vec3(.65,.84,1.28),smoothstep(6500.,9500.,settings.y));
 vec3 c=lin(src);
 float l=dot(c,vec3(.2126,.7152,.0722));
 float ink=smoothstep(.006,.18,dot(src,vec3(.2126,.7152,.0722)));
 vec3 gain=field*settings.x*energy*lamp*ink*(1.-.78*l);
 vec3 lit=c+(1.-c)*(1.-exp(-gain*(.105+1.32*c)));
 result=vec4(srgb(lit),1);
 }`)
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 gl.useProgram(p)
 gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
 for(const [i,url] of [...files,subjectURL].entries()){
 const img=new Image();img.src=url;await img.decode()
 gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
 }
 customTexture=gl.createTexture()
 gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,customTexture)
 for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([17,18,24,255]))
 gl.uniform1iv(gl.getUniformLocation(p,'tex[0]'),[0,1,2,3,4,5,6,7])
 gl.uniform1i(gl.getUniformLocation(p,'customTex'),8)
 gl.uniform1i(gl.getUniformLocation(p,'customOn'),0)
 gl.uniform2f(gl.getUniformLocation(p,'customSize'),1,1)
 gl.uniform3fv(gl.getUniformLocation(p,'tints[0]'),mats.flatMap(m=>m[5]))
 gl.uniform3fv(gl.getUniformLocation(p,'keys[0]'),mats.flatMap(m=>m[4].match(/../g).map(x=>parseInt(x,16)/255)))
 program=p
 let savedBackground=null
 try{savedBackground=await readStoredBackground()}catch(e){console.warn('读取背景失败',e)}
 if(savedBackground&&savedBackground.blob instanceof Blob){
  try{
   const img=await loadPicture(savedBackground.blob)
   uploadCustomTexture(img)
   customWidth=img.naturalWidth||img.width;customHeight=img.naturalHeight||img.height
   customRecord={name:typeof savedBackground.name==='string'&&savedBackground.name?savedBackground.name:'自定义图片'}
   customOn=true
   setBackgroundStatus('当前：自定义背景 · '+customRecord.name+'（'+customWidth+' × '+customHeight+'）')
  }catch(e){
   console.warn('恢复背景失败',e)
   setBackgroundStatus('已保存的背景无法读取，当前使用默认插画',true)
  }
 }
 syncBackgroundUI()
 draw()
}
const welcome=$('#welcome')
function startWelcomeExit(){
 if(!welcome||welcome.classList.contains('welcome-out')||getComputedStyle(welcome).display==='none')return
 try{sessionStorage.setItem('fumiWelcomeSeen','1')}catch{}
 welcome.classList.add('welcome-out')
 setTimeout(()=>welcome.remove(),1000)
}
boot().then(()=>{
 if(!welcome)return
 welcome.classList.add('is-visible')
 const showFor=matchMedia('(prefers-reduced-motion: reduce)').matches?900:2000
 setTimeout(startWelcomeExit,showFor)
}).catch(e=>{
 $('#note').textContent=e.message;console.error(e)
 startWelcomeExit()
})

const timerConfig=window.FumiTimerConfig
function syncTimerSummary(){
 const current=timerConfig.load()
 $('#duration-summary').textContent='专注 '+current.focus+' 分钟 · 休息 '+current.rest+' 分钟'
}
$('#timer-settings').onclick=()=>{location.href='settings.html'}
window.addEventListener('storage',e=>{if(e.key===timerConfig.KEY||e.key===null)syncTimerSummary()})
syncTimerSummary()

function setBackgroundStatus(text,error=false){
 const el=$('#bg-summary');if(!el)return
 el.textContent=text;el.classList.toggle('error',!!error)
}
function syncBackgroundUI(){
 const upload=$('#bg-upload'),restore=$('#bg-reset')
 if(!upload||!restore)return
 upload.disabled=bgBusy||!program
 restore.disabled=bgBusy||!customOn
 restore.hidden=!customOn
 upload.textContent=customOn?'更换图片':'上传图片'
 document.documentElement.classList.toggle('custom-bg',customOn)
 document.querySelectorAll('nav button').forEach((b,i)=>{
  if(i===0)b.textContent=customOn?'上传原图':'高清底图'
  b.disabled=customOn&&i===1
  if(customOn&&i===1)b.title='上传图片使用亮度与颜色估算透光率，没有语义分割掩码'
  else if(b.title)b.removeAttribute('title')
 })
 for(const sel of ['#whole','#layers']){
  const el=$(sel);if(el)el.disabled=customOn
 }
 document.querySelectorAll('#materials input[type=range]').forEach(el=>{el.disabled=customOn})
}
function bgDb(){
 return new Promise((resolve,reject)=>{
  if(!window.indexedDB){reject(new Error('浏览器不支持本地图片存储'));return}
  const req=indexedDB.open(BG_DB,1)
  req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(BG_STORE))db.createObjectStore(BG_STORE)}
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error||new Error('无法打开本地图片存储'))
  req.onblocked=()=>reject(new Error('本地图片存储被占用'))
 })
}
async function readStoredBackground(){
 const db=await bgDb()
 try{
  return await new Promise((resolve,reject)=>{
   const req=db.transaction(BG_STORE,'readonly').objectStore(BG_STORE).get(BG_KEY)
   req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error||new Error('读取失败'))
  })
 }finally{db.close()}
}
async function writeStoredBackground(record){
 const db=await bgDb()
 try{
  await new Promise((resolve,reject)=>{
   const tx=db.transaction(BG_STORE,'readwrite');tx.objectStore(BG_STORE).put(record,BG_KEY)
   tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error||new Error('保存失败'));tx.onabort=()=>reject(tx.error||new Error('保存被中止'))
  })
 }finally{db.close()}
}
async function clearStoredBackground(){
 const db=await bgDb()
 try{
  await new Promise((resolve,reject)=>{
   const tx=db.transaction(BG_STORE,'readwrite');tx.objectStore(BG_STORE).delete(BG_KEY)
   tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error||new Error('清除失败'));tx.onabort=()=>reject(tx.error||new Error('清除被中止'))
  })
 }finally{db.close()}
}
function loadPicture(blob){
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(blob),img=new Image()
  img.onload=()=>{URL.revokeObjectURL(url);resolve(img)}
  img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('无法解码这张图片'))}
  img.src=url
 })
}
function uploadCustomTexture(img){
 if(!customTexture)throw new Error('渲染器尚未准备好')
 gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,customTexture)
 gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
 gl.generateMipmap(gl.TEXTURE_2D)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_NEAREST)
 if(gl.getError()!==gl.NO_ERROR)throw new Error('无法把图片上传到显卡')
}
function canvasToBlob(canvas,type,quality){return new Promise(resolve=>canvas.toBlob(resolve,type,quality))}
async function prepareBackground(file){
 if(!file||typeof file.type!=='string'||!file.type.startsWith('image/'))throw new Error('请选择图片文件')
 if(file.size>BG_MAX_FILE)throw new Error('图片文件太大（最大 64 MB）')
 const img=await loadPicture(file)
 const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height
 if(!w||!h)throw new Error('无法读取图片尺寸')
 const keepTypes=['image/png','image/jpeg','image/webp','image/avif']
 let blob=file,outW=w,outH=h
 if(Math.max(w,h)>BG_MAX_DIM||file.size>BG_MAX_KEEP||!keepTypes.includes(file.type)){
  const scale=Math.min(1,BG_MAX_DIM/Math.max(w,h))
  outW=Math.max(1,Math.round(w*scale));outH=Math.max(1,Math.round(h*scale))
  const c=document.createElement('canvas');c.width=outW;c.height=outH
  const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,outW,outH)
  let converted=await canvasToBlob(c,'image/webp',.93)
  if(!converted)converted=await canvasToBlob(c,'image/jpeg',.92)
  if(!converted)throw new Error('图片压缩失败')
  blob=converted
 }
 return {blob,width:outW,height:outH}
}
async function changeBackground(file){
 if(bgBusy)return
 bgBusy=true;setBackgroundStatus('正在处理图片…');syncBackgroundUI()
 try{
  const prepared=await prepareBackground(file)
  const img=await loadPicture(prepared.blob)
  if(!program||!customTexture)throw new Error('场景还在加载，请稍后再试')
  uploadCustomTexture(img)
  const record={blob:prepared.blob,name:(file.name||'自定义图片').slice(0,120),width:prepared.width,height:prepared.height,updatedAt:Date.now()}
  let persisted=true
  try{await writeStoredBackground(record)}catch(e){persisted=false;console.warn('保存背景失败',e)}
  customWidth=prepared.width;customHeight=prepared.height;customRecord={name:record.name};customOn=true
  setBackgroundStatus(persisted?'当前：自定义背景 · '+record.name+'（'+prepared.width+' × '+prepared.height+'）':'已应用图片，但浏览器未能保存，刷新后会恢复默认插画')
  mode=3;document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('active',i===3))
  syncBackgroundUI();draw()
 }catch(e){
  console.warn('上传背景失败',e)
  setBackgroundStatus('上传失败：'+((e&&e.message)||'无法读取这张图片'),true)
 }finally{
  bgBusy=false
  const input=$('#bg-file');if(input)input.value=''
  syncBackgroundUI()
 }
}
async function restoreDefaultBackground(){
 if(bgBusy||!customOn)return
 bgBusy=true;setBackgroundStatus('正在恢复默认背景…');syncBackgroundUI()
 try{
  let cleared=true
  try{await clearStoredBackground()}catch(e){cleared=false;console.warn('清除背景失败',e)}
  customOn=false;customRecord=null;customWidth=1;customHeight=1
  mode=3;view(3)
  setBackgroundStatus(cleared?'当前：默认插画':'已切回默认插画，但本地缓存清除失败')
 }finally{bgBusy=false;syncBackgroundUI()}
}
$('#bg-upload').onclick=()=>{if(!bgBusy&&program)$('#bg-file').click()}
$('#bg-file').onchange=e=>{const file=e.target.files&&e.target.files[0];if(file)changeBackground(file)}
$('#bg-reset').onclick=restoreDefaultBackground
syncBackgroundUI()



