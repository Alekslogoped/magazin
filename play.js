const $=id=>document.getElementById(id),canvas=$('scene'),c=canvas.getContext('2d',{alpha:false}),keys=$('keys'),panel=$('panel'),info=$('info'),img={}
let saved=structuredClone(defaults),now=0,drag=null,pressed='',nextKeys=[],active=[],opt,game,elapsed=0,last=0,lastTouch=0,ctx,frameID=0
const key='secret-shop.settings.1'
try{saved={...defaults,calm:matchMedia('(prefers-reduced-motion: reduce)').matches,...JSON.parse(localStorage.getItem(key))}}catch{}
const path=(k)=>window.assets?.[k]||'art/'+k
let music=new Audio(path('music.mp3'));music.loop=true;music.volume=.13
function save(){saved.mute=opt.mute;try{localStorage.setItem(key,JSON.stringify(saved))}catch{}}
function syncMusic(pause=false){
 if(pause||opt.mute||!opt.music||game.screen==='cover')music.pause()
 else music.play().catch(()=>{})
}
function quiet(){window.speechSynthesis?.cancel();music.volume=.13}
function say(s,kid=false,product=false){
 if(opt.mute||!(product?opt.goods:opt.voice)||!window.speechSynthesis)return
 quiet()
 const voices=speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('ru'))
 const u=new SpeechSynthesisUtterance(s);u.lang='ru-RU'
 if(voices.length)u.voice=voices[kid&&voices.length>1?1:0]
 u.pitch=kid?1.36:1.04;u.rate=.92
 u.onstart=()=>music.volume=.04;u.onend=u.onerror=()=>music.volume=.13;speechSynthesis.speak(u)
}
function chime(freq,delay=0,len=.115,level=.055,type='sine'){
 if(!ctx||opt.mute||!opt.fx)return
 const t=ctx.currentTime+delay,g=ctx.createGain(),s=ctx.createOscillator();s.type=type;s.frequency.value=freq
 s.connect(g);g.connect(ctx.destination);g.gain.setValueAtTime(level,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.start(t);s.stop(t+len)
}
function rustle(){
 if(!ctx||opt.mute||!opt.fx)return
 let b=ctx.createBuffer(1,ctx.sampleRate*.26,ctx.sampleRate),a=b.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=(Math.random()-.5)*.039*Math.sin(i/a.length*PI)*Math.cos(i*.003)
 let source=ctx.createBufferSource();source.buffer=b;source.connect(ctx.destination);source.start()
}
function unlock(){try{ctx??=new AudioContext();ctx.resume()}catch{}}
function explain(){
 if(game.screen==='scan')say('Это касса с секретом! Сканируй покупки, чтобы узнать их числа.')
 if(game.screen==='math')say(game.slot===null?'Выбери картинку и найди её число в чеке.':game.slot===2?'Посчитай и выбери ответ.':'Найди число в чеке.')
}
function full(){
 if(document.fullscreenElement)document.exitFullscreen()
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>note('Разверни окно браузера'))
 else note('Поверни экран горизонтально')
}
function home(){quiet();game={screen:'cover'};opt=structuredClone(saved);syncMusic();drag=null;pressed='';lastTouch=now}
function start(){
 opt=structuredClone(saved);quiet()
 // An introductory round follows the illustrated list. Subsequent rounds are shuffled.
 let sample=false
 try{sample=!localStorage.getItem('secret-shop.intro')&&JSON.stringify(opt)===JSON.stringify(defaults);localStorage.setItem('secret-shop.intro','1')}catch{}
 try{game=newRound(opt,sample)}catch(e){home();settings();$('err').textContent=e.message;return}
 syncMusic();lastTouch=now
 if(game.screen==='shop'){
 say('Поможешь нам всё найти?')
 animate('start',1010,{},()=>{if(!window.speechSynthesis?.speaking)say('Давай искать вместе!',true)})
 }else explain()
}
function finish(){
 if(game.screen==='math'){
 animate('five',1400,{},win)
 }else win()
 function win(){game.screen='end';game.ended=now;game.tip='';say('Отличная работа! Спасибо за помощь!');rustle();chime(945)}
}
function animate(kind,duration,obj={},next=()=>{}){
 game.action={kind,f:0,start:now,duration:opt.calm?Math.min(duration,590):duration/opt.speed,...obj,next}
}
function update(){
 const a=game.action
 if(a){
 let prev=a.f;a.f=clamp((now-a.start)/a.duration)
 if(a.kind==='travel')a.f=smooth(a.f)
 if(a.kind==='take'||a.kind==='travel'){
 let n=a.kind==='travel'?8:Math.floor(a.duration/285)
 if(Math.floor(prev*n)<Math.floor(a.f*n)&&!(a.f>.32&&a.f<.48))chime(119,0,.08,.028,'triangle')
 if(a.kind==='take'&&a.f>=.889&&prev<.889)rustle()
 }
 if(a.kind==='scan'&&prev<.42&&a.f>=.42)chime(1130,0,.15)
 if(a.kind==='pack'&&prev<.65&&a.f>=.65)rustle()
 if(a.f>=1){game.action=null;lastTouch=now;a.next()}
 }
 else if(game.screen==='shop'&&opt.hints==='auto'&&now-lastTouch>12500){hint();lastTouch=now}
}
function reconcile(){
 const changed=active.length!==nextKeys.length||nextKeys.some((b,i)=>b.name!==active[i].name||b.x!==active[i].x||b.y!==active[i].y||b.w!==active[i].w)
 active=nextKeys
 if(!changed)return
 keys.replaceChildren(...active.map((a,i)=>{
 let b=document.createElement('button');b.type='button';b.ariaLabel=a.name;b.setAttribute('aria-label',a.name);b.dataset.i=i
 b.style.cssText='left:'+a.x/16+'%;top:'+a.y/9+'%;width:'+a.w/16+'%;height:'+a.h/9+'%'
 return b
 }))
}
function render(){
 nextKeys=[]
 const t=opt.calm?1:now/1000
 if(game.screen==='cover')cover(t)
 else if(game.screen==='end')end(t)
 else{
 if(game.screen==='shop')shop(t);else register(t)
 if(!game.openReceipt)toolbar()
 drawMessage()
 }
 reconcile()
}
function loop(time){
 if(!panel.open&&!document.hidden){now+=Math.max(0,time-(last||time));update();if(game.action||!active.length||time-elapsed>=41){render();elapsed=time}}
 last=time;frameID=requestAnimationFrame(loop)
}
let down=null,blockClick=false
function coords(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*1600/r.width,(e.clientY-r.top)*900/r.height]}
const itemAt=e=>active[e.target.closest('button')?.dataset.i]
keys.onpointerdown=e=>{
 if(game.action||!e.isPrimary)return
 unlock();lastTouch=now;blockClick=false
 let [x,y]=coords(e),b=itemAt(e);down={x,y};pressed=b?.name
 if(b?.cls.startsWith('scan'))drag={id:+b.cls.slice(4),x,y,active:false}
}
window.addEventListener('pointermove',e=>{
 if(!down||!drag)return;[drag.x,drag.y]=coords(e);if(Math.hypot(drag.x-down.x,drag.y-down.y)>15)drag.active=true
})
window.addEventListener('pointerup',e=>{
 pressed='';if(!down)return;let [x,y]=coords(e)
 if(drag?.active){blockClick=true;if(x<259&&y>591)scan(drag.id,x,y)}
 else if(game.screen==='shop'&&Math.abs(x-down.x)>100&&Math.abs(x-down.x)>Math.abs(y-down.y)){
 blockClick=true;travel(game.dept+(x<down.x?1:-1))
 }
 down=drag=null
})
window.onpointercancel=()=>{down=drag=null;pressed='';blockClick=true}
function runAction(a){
 if(!a||game.action||panel.open)return
 unlock();lastTouch=now;chime(485,0,.05,.025);a.fn();render()
}
keys.onclick=e=>{if(blockClick&&e.detail){blockClick=false;return}runAction(itemAt(e))}
window.onkeydown=e=>{
 if(panel.open||game.action||e.repeat)return
 if(e.key==='Escape'){if(game.openReceipt)game.openReceipt=false;else home();return}
 let name=e.key==='ArrowRight'?'Следующий отдел':e.key==='ArrowLeft'?'Предыдущий отдел':e.key==='Backspace'?'Стереть':e.key==='Enter'&&document.activeElement===document.body?'Готово':e.key
 let a=active.find(v=>v.name===name)
 if(a){e.preventDefault();runAction(a)}
}
panel.onclose=()=>{last=0;lastTouch=now;syncMusic();render()}
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)quiet();syncMusic(document.hidden||panel.open)})
home()
Promise.all([...sprites.map(k=>new Promise((resolve,reject)=>{
 const i=new Image();i.onload=resolve;i.onerror=()=>reject(Error(k));i.src=path(k+'.webp');img[k]=i
})),document.fonts.load('32px Hand'),document.fonts.load('32px Nun')]).then(()=>{$('loading').remove();requestAnimationFrame(loop)}).catch(e=>{$('loading').textContent='Не удалось загрузить рисунки. Обнови страницу.';console.error(e)})
