function scan(id,x,y){
 if(game.action||game.scanned.includes(id))return
 let v=game.values[id]
 animate('scan',1170,{id,x,y,v},()=>{
  game.scanned.push(id);game.last=id
  if(opt.goods)say(names[id]+'. '+v,false,true)
 })
}
function prepare(){
 game.entry='';game.slot=opt.step?null:2;game.revealed=opt.step?[]:[0,1];game.attempt=0
 game.helper=false;game.counted=[];game.openReceipt=false;game.tip=''
 game.answers=[]
 if(game.index>=game.problems.length){finish();return}
 game.screen='math';explain()
}
function selectSlot(i){game.slot=i;game.answers=[];game.entry='';game.attempt=0;game.tip=''}
function correctValue(){
 let q=game.problems[game.index]
 return game.slot===2?q.ans:game.values[game.slot===0?q.a:q.b]
}
function enter(v,instant=false){
 if(game.action||game.slot==null||game.openReceipt)return
 game.entry=instant?String(v):(game.entry+v).slice(0,2)
 if(instant||opt.limit<10)check()
}
function check(){
 if(game.entry===''||game.action||game.slot===null)return
 const q=game.problems[game.index],slot=game.slot
 if(+game.entry!==correctValue()){
 game.attempt++
 let msg=slot===2?'Давай посчитаем вместе!':'Поищи в чеке. '+names[slot===0?q.a:q.b]
 note(msg);say(msg)
 animate('wrong',480,{},()=>{game.entry='';if(game.attempt>=2&&slot<2&&opt.receipt==='hide')game.openReceipt=true})
 return
 }
 game.tip='';game.tipUntil=0;chime(730)
 if(slot<2){
 animate('flip',510,{slot},()=>{
 game.revealed.push(slot);selectSlot(game.revealed.length===2?2:null)
 if(game.slot===2)say(game.values[q.a]+(q.op==='+'?' плюс ':' минус ')+game.values[q.b])
 })
 }else pack(false)
}
function pack(skip){
 if(game.action)return
 const next=Math.floor((game.index+1)*game.bought.length/game.problems.length)
 game.helper=false;game.tip='';game.openReceipt=false;game.tipUntil=0
 if(!skip){say('Верно!');chime(880,.12)}else game.passed++
 const num=next-game.packed
 animate('pack',1100+num*1020,{from:game.packed,to:next,skip},()=>{
  game.index++;game.packed=next;prepare()
 })
}
function receipt(){
 let open=game.openReceipt,n=game.scanned.length,scanNow=game.screen==='scan'
 if(!scanNow&&!open&&opt.receipt!=='show'){
 button('Открыть чек',170,207,270,83,()=>game.openReceipt=true,'#ad632f',36,cream,opt.receipt==='hide'?'Вспомнить':'Чек');return
 }
 let wide=open&&n>5,cols=wide?2:1
 const x=open?800:166,w=open?(wide?850:474):285,y=open?64:115,step=open?126:Math.min(91,663/Math.max(1,n))
 if(open){c.fillStyle='#3118079e';c.fillRect(0,0,1600,900);nextKeys=[]}
 let h=104+Math.ceil(n/cols)*step
 box(x-w/2+6,y+8,w,h,15,'#82421d55');box(x-w/2,y,w,h,15,'#fffaec','#ddac76',3)
 text('Мой чек',x,y+42,open?64:47,ink,'Hand')
 c.save();c.setLineDash([7,7]);c.strokeStyle='#c0936a';c.beginPath();c.moveTo(x-w/2+18,y+79);c.lineTo(x+w/2-18,y+79);c.stroke();c.restore()
 game.scanned.forEach((id,j)=>{
 let xx=x+(j%cols-(cols-1)/2)*w/cols,yy=y+86+step*(Math.floor(j/cols)+.5)
 let q=game.problems[game.index],lit=game.attempt>=2&&game.slot!=null&&game.slot<2&&id===(game.slot===0?q?.a:q?.b)
 if(lit)box(xx-w/cols*.45,yy-step*.47,w/cols*.90,step*.94,15,'#ffdf8d')
 food(id,xx-(open?114:70),yy,step*.87);text('=',xx,yy,step*.45,'#af825c')
 text(game.values[id],xx+(open?111:69),yy,step*.62,sage)
 if(open)btn(names[id]+' — '+game.values[id],xx,yy,w/cols,step,()=>say(names[id]+'. '+game.values[id]))
 })
 if(open)icon('Закрыть чек','back',x+w/2-24,y+25,()=>game.openReceipt=false,42)
 else if(n>0)btn('Увеличить чек',x,y+h/2,w,h,()=>game.openReceipt=true)
}
function scanScene(t){
 const a=game.action,active=a?.kind==='scan',done=game.scanned.length===game.bought.length
 let id=active?a.id:game.last
 if(id==null){text('Проведи покупки',800,259,75,sage,'Hand',631);text('через сканер',800,337,72,sage,'Hand',625)}
 else{
  food(id,656,305,187);text('=',806,310,80)
  text(active&&a.f<.48?'?':game.values[id],963,312,140,sage)
 }
 if(done)button(opt.receipt==='hide'?'Я запомнил':'Решать примеры',800,568,516,102,prepare,coral,49)
 else text('Нажми на продукт или перетащи его к сканеру',800,571,36,ink,'Nun',765)
 let ids=game.bought.filter(i=>!game.scanned.includes(i)),step=Math.min(119,1110/ids.length)
 for(let [j,v] of ids.entries()){
 let x=282+(j+.5)*step,y=746
 if(active&&a.id===v||drag?.active&&drag.id===v)continue
 shade(x,800,64,12);food(v,x,y,step*.9)
 btn(names[v],x,y,step,138,()=>scan(v,x,y),'scan'+v)
 }
 if(active){
 let u=ramp(a.f,0,.39),v=ramp(a.f,.72,1)
 let x=mix(mix(a.x,132,u),-96,v),y=mix(a.y,716,u)
 food(a.id,x,y,113)
 if(u===1&&v===0){c.shadowColor='red';c.shadowBlur=17;box(30,650+120*(a.f-.39)/.33,191,7,4,'#ff5749');c.shadowBlur=0}
 }
 if(drag?.active)food(drag.id,drag.x,drag.y,130)
}
function mathScene(t){
 const q=game.problems[game.index],a=game.action,reveal=a?.kind==='pack'&&!a.skip
 let instruction=reveal?'Отлично!':game.slot===null?'Выбери продукт':game.slot<2?'Какое число в чеке?':'Сколько получится?'
 text(instruction,800,211,43,sage,'Hand',602)
 text(q.op,644,320,66);text('=',920,320,62)
 for(let i=0;i<3;i++){
 let x=[536,777,1040][i],id=i===0?q.a:q.b,active=game.slot===i,
 known=i===2?reveal:(opt.step&&game.revealed.includes(i)||reveal),flip=a?.kind==='flip'&&i===a.slot
 if(active&&a?.kind==='wrong')x+=8*Math.sin(6*PI*a.f)
 box(x-69,247,138,144,23,active&&!known?'#ffe5a0':'#fff6da',active&&!known?'#d58328':'#ecd29c',active?5:2)
 around(x,318,0,()=>{
 if(known||flip&&a.f>.5)text(i===2?q.ans:game.values[id],0,3,81,sage)
 else if(active&&game.entry)text(game.entry,0,3,78)
 else if(i===2)text('?',0,4,83,coral)
 else food(id,0,0,111)
 },flip?Math.max(.02,Math.abs(Math.cos(a.f*PI))):1,1)
 if(i<2&&opt.step&&!known)btn('Расшифровать. '+names[id],x,320,146,150,()=>selectSlot(i))
 }
 text('Пример '+(game.index+1)+' из '+game.problems.length,800,439,30,'#825a35')
 let enabled=game.slot!==null
 if(opt.choices&&enabled){
 if(!game.answers.length){const n=correctValue()
 game.answers=shuffle([n,...shuffle(Array.from({length:opt.limit+1},(_,i)=>i).filter(i=>i!==n&&(i||game.slot===2))).slice(0,2)])}
 game.answers.forEach((v,i)=>button(String(v),548+252*i,580,193,95,()=>enter(v,true),sage,55))
 }else{
 let labels=['1','2','3','4','5','Стереть','6','7','8','9','0','Готово']
 labels.forEach((v,i)=>{
 let x=471+i%6*130,y=i<6?539:619
 let fn=v==='Стереть'?()=>game.entry=game.entry.slice(0,-1):v==='Готово'?check:()=>enter(v)
 button(v,x,y,124,72,enabled?fn:null,enabled?i%6===5?(i===11?sage:'#b56832'):'#fff9e5':'#e9f0dc',i%6===5?25:43,enabled?(i%6===5?cream:ink):'#7d8e78')
 })
 }
 if(opt.help&&game.slot===2&&game.tipUntil<=now&&!a)button('Посчитаем',398,55,263,77,()=>{game.helper=!game.helper;game.counted=[]},sage,32)
 if(opt.skip)icon('Пропустить','next',1529,807,()=>pack(true),42)
 if(game.helper)counter(q)
}
function counter(q){
 let x=game.values[q.a],y=game.values[q.b],n=q.op==='+'?x+y:x
 box(346,662,836,222,25,'#fff7e7','#ddb577')
 for(let j=0;j<n;j++){
  let px=393+j%10*82,py=719+Math.floor(j/10)*98,removed=j>=q.ans
  c.save();if(removed)c.globalAlpha=.25
  food(q.op==='+'&&j>=x?1:0,px,py,70);c.restore()
  if(removed){c.fillStyle=coral;around(px,py,-.9,()=>box(-39,-3,78,6,3,coral))}
  else{
   let k=game.counted.indexOf(j)
   if(k!==-1){box(px-22,py-22,44,44,22,sage);text(k+1,px,py,31,cream)}
   btn('Посчитать '+(j+1),px,py,80,90,()=>{if(!game.counted.includes(j)){game.counted.push(j);say(String(game.counted.length))}})
  }
 }
}

function register(t){
 pic('checkout',0,0,1600,900)
 const shopScan=game.screen==='scan',a=game.action,ending=a?.kind==='five'
 let mother={m:true,x:1314,y:887,scale:1.16,dir:-1,nod:.17},son={m:false,x:1491,y:806,scale:1.07,dir:-1}
 let packed=game.packed,carry,phase=0,slide=0,bagX=1323,high=0
 if(!shopScan){
  const f=a?.kind==='pack'?a.f:0,n=f?(a.to-a.from):0,u=Math.max(0,f*(n+1)-1)
  packed+=Math.floor(u)
  if(f&&u>0&&packed<a.to){
   phase=u%1
   let j=packed,item=game.bought[j],toHand=ramp(phase,0,.32),up=ramp(phase,.32,.69),put=ramp(phase,.7,.95)
   let px=mix(1091,1208,toHand)+up*115,py=734-91*toHand-136*up+132*put
   slide=toHand
   carry=[item,px,py]
   mother.bend=44*toHand*(1-up)
   mother.lean=.09*toHand
   const startHand=[1268,597],hand=[px+19,py+8]
   mother.hand=lerp(startHand,hand,ramp(phase,.02,.32)-ramp(phase,.83,1))
   mother.nod=.13+.13*toHand
   if(phase>.26&&phase<.92){mother.item=[px,py];mother.size=70;mother.held=item;carry=null}
   son.jump=30*Math.sin(phase*PI);son.nod=-.13*up
  }
 }
 if(ending){
  high=ramp(a.f,.1,.52)-ramp(a.f,.72,1)
  son.jump=68*high;mother.dir=1;mother.nod=.17
  mother.hand=lerp([1293,627],[1411,445],high)
  son.hand=lerp([1456,683],[1408,445],high)
 }
 // The belt and its wooden rim occlude the characters below the waist.
 c.save();c.beginPath();c.rect(1150,107,450,554);c.clip()
 actor(mother,t);actor(son,t)
 c.restore()
 if(high>.8)contain('p56',1411,396,70*high)
 if(shopScan)scanScene(t)
 else{
  const left=game.bought.length-packed,step=Math.min(99,764/Math.max(1,left))
  if(!game.helper)for(let i=packed;i<game.bought.length;i++){
   if(i===packed&&phase)continue
   food(game.bought[i],1091-(i-packed-slide)*step,745,step*.91)
  }
  if(carry)food(...carry,86)
  for(let j=0;j<packed;j++)food(game.bought[j],bagX-41+j%3*45,625-Math.floor(j/3)*22,77)
  pic('bag',bagX-95,615,191,249)
  if(ending){text('Все покупки собраны!',800,305,68,sage,'Hand',638);text('Дай пять!',800,573,55,sage,'Hand')}else mathScene(t)
 }
 icon('Повторить','undo',391,179,explain,38)
 receipt()
}
