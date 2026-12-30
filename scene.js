const ink='#65361f',cream='#fff7de',sage='#307463',coral='#c54a2c',boxCol='#e7af62'
function box(x,y,w,h,r,color,border='',lw=3){
 c.beginPath();c.roundRect(x,y,w,h,r);if(color){c.fillStyle=color;c.fill()}
 if(border){c.strokeStyle=border;c.lineWidth=lw;c.stroke()}
}
function text(s,x,y,size=35,color=ink,font='Nun',mw=1600,align='center'){
 c.textBaseline='middle';c.textAlign=align;c.font=size+'px '+font+',sans-serif';c.fillStyle=color;c.fillText(s,x,y,mw)
}
function btn(name,x,y,w,h,fn,cls=''){
 if(!fn||game.action||panel.open)return
 nextKeys.push({name,x:x-w/2,y:y-h/2,w,h,fn,cls})
}
function button(name,x,y,w,h,fn,bg=sage,fs=34,fg=cream,label=name){
 let down=pressed===name
 btn(name,x,y,w,h,fn)
 let top=y-h/2+(down?5:0)
 box(x-w/2,y-h/2+6,w,h,Math.min(30,h*.3),'#763c2760')
 box(x-w/2,top,w,h,Math.min(30,h*.3),bg,down?'#e39930':'#fff1cc',3)
 text(label,x,top+h/2,fs,fg,'Nun',w-16)
}
const icons={
 home:'M-23 -3L0 -22L23 -3 M-16 -6V19H-5V5H5V19H16V-6',
 sound:'M-23 -7H-14L-3 -18V18L-14 7H-23Z M6 -10Q15 0 6 10 M14 -18Q31 0 14 18',
 mute:'M-23 -7H-14L-3 -18V18L-14 7H-23Z M7 -9L23 9 M23 -9L7 9',
 full:'M-21 -8V-19H-9 M9 -19H21V-8 M21 8V19H9 M-9 19H-21V8',
 bulb:'M-7 8C-7 1 -16 -2 -16 -10A16 16 0 1 1 16 -10C16 -2 7 1 7 8Z M-6 16H6 M-2 23H2',
 left:'M17 0H-18 M-4 -15L-19 0L-4 15',right:'M-17 0H18 M4 -15L19 0L4 15',
 undo:'M-18 -4A18 18 0 1 1 -11 16 M-22 -17L-20 -2L-6 -8',back:'M-19 -17L18 17 M18 -17L-19 17',
 trash:'M-23 0L-9 -16H23V16H-9Z M-2 -7L12 7M12 -7L-2 7',
 next:'M-13 -15L2 0L-13 15 M3 -15L18 0L3 15'
}
function icon(name,key,x,y,fn,r=38){
 btn(name,x,y,2*r+13,2*r+13,fn)
 around(x,y+(pressed===name?4:0),0,()=>{
  let g=c.createLinearGradient(0,-40,0,40);g.addColorStop(0,'#eeb05a');g.addColorStop(1,'#b45d21')
  box(-40,-35,80,80,40,'#95501d');box(-40,-40,80,80,40,g,'#fff0bc',3)
  c.strokeStyle=cream;c.lineCap='round';c.lineJoin='round';c.lineWidth=6
  if(key==='gear'){
   c.beginPath();c.arc(0,0,16,0,PI*2);c.lineWidth=9;c.stroke()
   for(let i=0;i<8;i++){c.rotate(PI/4);c.beginPath();c.moveTo(18,0);c.lineTo(23,0);c.stroke()}
  }else c.stroke(new Path2D(icons[key]))
 },r/40,r/40)
}
function toolbar(){
 icon('Домой','home',1247,55,home)
 icon(opt.mute?'Включить звук':'Выключить звук',opt.mute?'mute':'sound',1345,55,()=>{opt.mute=!opt.mute;save();if(opt.mute)quiet();syncMusic()})
 icon('Настройки','gear',1443,55,settings)
 icon('На весь экран','full',1541,55,full)
}
function note(s,duration=2900){game.tip=s;game.tipUntil=now+duration;info.textContent=s}
function drawMessage(){
 if(!game.openReceipt&&game.tip&&game.tipUntil>now){
  const s=game.tip,w=Math.min(1100,Math.max(245,s.length*19+80)),y=game.screen==='shop'?80:46,x=game.screen==='shop'?810:650
  const size=Math.min(w,game.screen==='shop'?738:1060)
  box(x-size/2,y-34,size,68,32,'#fffaeafc','#eab678')
  text(s,x,y,33,ink,'Nun',size-34)
 }
}
function cover(t){
 pic('front',0,0,1600,900)
 btn('Играть',800,778,438,156,start)
 if(pressed==='Играть')box(585,709,430,143,72,'#a63a1526')
 if(!opt.calm){
  for(let [x,y,u] of [[588,727,0],[1002,833,2.1],[193,575,1.9],[1308,598,3.4]]){
   around(x,y,t*.25,()=>{c.fillStyle='#fffde0';c.beginPath();c.moveTo(0,-23);c.quadraticCurveTo(3,-2,20,0);c.quadraticCurveTo(2,3,0,23);c.quadraticCurveTo(-3,2,-20,0);c.quadraticCurveTo(-3,-2,0,-23);c.fill()},Math.pow((Math.sin(t*2.3+u)+1)*.5,5))
  }
 }
 icon('Настройки','gear',1532,61,settings,41)
}
function end(t){
 pic('checkout',0,0,1600,900)
 c.fillStyle='#48290d4a';c.fillRect(0,0,1600,900)
 const cheers=now-game.ended<1750
 actor({m:true,x:232,y:797,frame:cheers?7:0},t)
 actor({m:false,x:1340,y:796,dir:-1,frame:cheers?7:0,jump:opt.calm||!cheers?0:Math.max(0,Math.sin((now-game.ended)/180))*25},t)
 if(!opt.calm)for(let j=1;j<=42;j++)around(j*827%1600,(j*379+t*(60+j))%955-20,t+j,()=>box(0,0,12,22,4,['#fe9561','#ffe47b','#77bfaa'][j%3]))
 let shift=opt.calm?0:-850*(1-ramp(now-game.ended,0,700))
 around(800,shift,0,()=>{
 box(-393,47,796,810,38,'#80512e60');box(-400,40,800,803,38,'#fffae8','#f1c475',5)
 contain('p56',0,151,152)
 text('Отличная работа!',0,291,87,coral,'Hand',746)
 let math=opt.mode!=='search',found=opt.mode!=='math'
 if(found)text('Найдено покупок   '+game.bought.length+' из '+game.list.length,0,390,44)
 if(math){
 text('Решено примеров   '+(game.index-game.passed)+' из '+game.problems.length,0,478,44)
 text(game.passed?'Пропущено заданий — '+game.passed:'Секрет кассы разгадан!',0,583,58,sage,'Hand')
 }else text('Все покупки собраны!',0,515,64,sage,'Hand')
 if(shift===0){button('Играть ещё',-165,720,345,102,start,coral,42);button('Домой',192,720,285,102,home,sage,42);nextKeys.slice(-2).forEach(o=>o.x+=800)}
 })
}
