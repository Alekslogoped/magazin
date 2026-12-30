function targets(){return game.list.filter(i=>!game.bought.includes(i))}
function hint(id){
 if(id==null)id=targets()[0]
 if(game.focus!==id){game.focus=id;game.hint=0}
 game.hint=Math.min(3,game.hint+1)
 const dest=opt.areas.indexOf(dept(id))
 game.hintDirection=dest<game.dept?-1:1
 if(opt.order&&targets()[0]!==id){game.focus=null;game.hint=0;return hint(targets()[0])}
 let word=game.hint===1?'Ищем. '+names[id]:game.hint===2?'Отдел «'+departments[dept(id)]+'»':names[id]
 say(word);note(word);if(game.hint===3&&game.dept!==dest)travel(dest)
}
function travel(dest){
 if(game.action||dest<0||dest>=game.shelves.length||game.dept===dest)return
 animate('travel',1120,{dest,direction:Math.sign(dest-game.dept)},()=>game.dept=dest)
}
function choose(id,x,y){
 if(game.action||game.bought.includes(id))return
 let correct=targets().includes(id)&&(!opt.order||targets()[0]===id)
 if(!correct){
  const phrase=opt.order?'Сначала — '+names[targets()[0]]:'Давай сверимся со списком'
  note(phrase);say(phrase);animate('wiggle',510,{id});return
 }
 game.hint=0;game.focus=null;game.tip=''
 const adult=y<505
 let duration=2850+Math.abs(x-(adult?homeM:homeS))*1.33
 animate('take',duration,{x,y,adult,id},()=>{
  game.cheer={m:adult,until:now+760};game.bought.push(id);if(targets().length){
   if(game.bought.length%2)say(['Нашли!','Вот оно!','Спасибо за помощь!','Отлично!'][Math.floor(game.bought.length/2)%4])
  }else{
   const s=opt.mode==='search'?'Все покупки собраны!':'Всё нашли! Пора на кассу!'
   say(s);note(s)
   animate('depart',2250,{},()=>{if(opt.mode==='search')finish();else{game.screen='scan';game.tip='';explain()}})
  }
 })
}
function drawList(t){
 const list=game.list,n=list.length,words=opt.list!=='pics'
 let shift=game.action?.kind==='start'?-760*(1-ramp(game.action.f,0,.8)):0
 around(0,shift,0,()=>{
 pic('board',12,49,330,702)
 text('Наши покупки',177,198,48,ink,'Hand',280)
 const cols=n<=5&&words?1:2,rows=Math.max(3,Math.ceil(n/cols)),step=474/rows
 list.forEach((id,i)=>{
 let x=48+(i%cols)*132,y=241+Math.floor(i/cols)*step+step/2
 const got=game.bought.includes(id),next=targets()[0]===id&&opt.order
 const marking=game.action?.kind==='take'&&game.action.id===id
 if(next)box(x-9,y-step*.45,cols===1?265:130,step*.9,16,'#ffdb827a')
 c.save();if(got)c.globalAlpha=.53
 let width=cols===1?216:90
 if(opt.list!=='words')food(id,x+36+(cols===1?31:42),y-(words&&cols===2?12:0),Math.min(93,step-(words?32:13)))
 if(words){
  let xx=x+(cols===1?opt.list==='words'?142:183:70)
  const lines=cols===2&&names[id].length>10?names[id].split(' '):[names[id]]
  lines.forEach((v,j)=>text(v,xx,y+(opt.list==='both'&&cols===2?step*.34:0)+16*(j-(lines.length-1)/2),cols===1?25:20,ink,'Nun',cols===1?opt.list==='words'?205:138:122))
 }
 c.restore()
 box(x,y-14,27,27,5,'',got?sage:'#ac6c37',4)
 if(got||marking&&game.action.f>.88){
 let progress=got?1:ramp(game.action.f,.88,.99)
 c.strokeStyle=sage;c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(x+3,y);c.lineTo(x+13*clamp(progress*3)+3,y+10*clamp(progress*3))
 if(progress>.33)c.lineTo(x+16+19*(progress-.33)*1.5,y+10-32*(progress-.33)*1.5)
 c.stroke()
 }
 btn('Список. '+names[id],x+(cols===1?127:56),y,cols===1?256:128,step-1,()=>{if(opt.goods)say(names[id],false,true);note(names[id]);if(!got){game.focus=id;game.hint=1}})
 })
 })
}
function shelves(d,t,dx){
 const a=game.action
 around(dx,0,0,()=>{
 pic('aisle',0,0,1600,900)
 const ids=game.shelves[d],cols=opt.density
 let start=825,step=742/cols
 for(let i=0;i<ids.length;i++){
 let id=ids[i],x=start+step*(i%cols+.5),row=Math.floor(i/cols),base=[306,453,608][row]
 if(game.bought.includes(id)||a?.kind==='take'&&a.id===id&&a.f>=.409)continue
 let ratio=img['p'+id].height/img['p'+id].width,size=Math.min(113,step*.87)
 let y=base-Math.min(1,ratio)*size/2-2
 let hot=game.focus===id&&game.hint>=3
 if(hot){c.save();c.shadowColor='#ffe23c';c.shadowBlur=32;box(x-step*.46,base-123,step*.92,128,25,'#fff1a9','#eda642',4);c.restore()}
 shade(x,base,step*.47,8,.32)
 const wig=a?.kind==='wiggle'&&a.id===id&&!opt.calm?Math.sin(a.f*6*PI)*.14:0
 const bump=a?.kind==='take'&&a.id===id?.1*Math.sin(PI*clamp(a.f*9)):0
 food(id,x,y,size*(1+bump+(hot&&!opt.calm?.06*Math.sin(6*t):0)),wig)
 btn(names[id],x,base-63,step-3,139,()=>choose(id,x,y),'shelf')
 }
 })
}
function shop(t){
 let a=game.action
 if(a?.kind==='travel'){
 let dx=-a.f*a.direction*1600;shelves(game.dept,t,dx);shelves(a.dest,t,dx+1600*a.direction)
 }else shelves(game.dept,t,0)
 let mov=a?.kind==='depart'?ramp(a.f,.36,1):0
 if(mov>0){
  let dx=1180*mov,p=pose(true,dx),kid=pose(false,dx);for(let q of [p,kid]){q.frame=2;q.distance=dx}
  actor(p,t);cart(cx+dx,floorY,game.bought,dx/17);actor(kid,t);pic('checkout',1600*(1-mov),0,1600,900)
 }else{
 family(t);drawList(t)
 if(game.dept>0)icon('Предыдущий отдел','left',100,827,()=>travel(game.dept-1),52)
 if(game.dept<game.shelves.length-1)icon('Следующий отдел','right',1515,818,()=>travel(game.dept+1),52)
 if(opt.hints!=='off')icon('Подсказка','bulb',244,826,()=>hint(game.focus??targets()[0]),44)
 if(game.tipUntil<now){
 let name=departments[opt.areas[game.dept]]
 box(795,59,371,75,26,'#ad6734');box(795,53,371,74,26,'#d68a42','#fff0b8',3)
 text(name,980,88,48,'#fffbea','Hand',335)
 }
 for(let i=0;i<game.shelves.length;i++)box(1150+(i-game.shelves.length/2)*38,789,22,22,11,i===game.dept?'#ad542b':'#ffe3a6','#ba7945',2)
 }
}
