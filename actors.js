// Skeletal rig. All positions are in the 1600 × 900 stage coordinate system.
const mix=(a,b,t)=>a+(b-a)*t,clamp=(t,l=0,r=1)=>Math.min(r,Math.max(l,t)),smooth=t=>clamp(t)**2*(3-2*clamp(t)),ramp=(t,l,r)=>smooth((t-l)/(r-l)),lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),PI=Math.PI
function around(x,y,a,f,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);f();c.restore()}
function shade(x,y,w,h,opacity=.22){c.save();c.translate(x,y);c.scale(w,h);let grad=c.createRadialGradient(0,0,.2,0,0,1);grad.addColorStop(0,'rgba(113,58,15,'+opacity+')');grad.addColorStop(1,'rgba(133,72,13,0)');c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore()}
function pic(k,x,y,w,h){c.drawImage(img[k],x,y,w,h)}
function contain(k,x,y,w,h=w){
 const a=img[k],s=Math.min(w/a.width,h/a.height);pic(k,x-a.width*s/2,y-a.height*s/2,a.width*s,a.height*s)
}
function food(id,x,y,s,rot=0){around(x,y,rot,()=>contain('p'+id,0,0,s))}
function joint([x,y],[u,v],a,b,bend){
 let dx=u-x,dy=v-y,d=clamp(Math.hypot(dx,dy),Math.abs(a-b)+.1,a+b-.1),theta=Math.atan2(dy,dx)+bend*Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1))
 return [x+a*Math.cos(theta),y+a*Math.sin(theta)]
}
// Map a painted limb segment between its actual rotation pivots.
function bone(k,A,B,width,height,ax,ay,bx,by){
 let angle=Math.atan2(B[1]-A[1],B[0]-A[0])-Math.atan2((by-ay)*height,(bx-ax)*width)
 let len=Math.hypot(B[1]-A[1],B[0]-A[0])/Math.hypot((by-ay)*height,(bx-ax)*width)
 around(A[0],A[1],angle,()=>pic(k,-ax*width,-ay*height,width,height),1,len)
}
function actor(p,t){
 const m=p.m,k=m?'m':'s',side=p.dir||1,scale=p.scale||1,z=p.move||0,phase=(p.phase||0)*side,
 breath=Math.sin(t*2.5+(m?0:2)),blink=(t+(m?1.4:0))%(m?4.1:3.3)<.126
 const footY=m?256:140,H=m?179:102,up=m?93:53,fore=m?99:53
 const bob=-(p.jump||0)+z*5*Math.cos(phase*2)+(p.bend||0)
 const hip=-footY+bob,tilt=p.lean||0
 const pt=(x,y)=>[x*Math.cos(tilt)-y*Math.sin(tilt),hip+x*Math.sin(tilt)+y*Math.cos(tilt)]
 const loc=([x,y])=>[(x-p.x)/scale*side,(y-p.y)/scale]
 shade(p.x,p.y+1,(m?110:80)*scale,16*scale)
 around(p.x,p.y,0,()=>{
  function leg(near){
   let cycle=phase+(near?0:PI),str=m?64:40,ex=(near?-1:1)*(m?24:17)+str*Math.sin(cycle)*z, lift=Math.max(0,Math.cos(cycle))*z*(m?42:28)
   let A=[(near?-1:1)*(m?22:16),hip-9],B=[ex,-(m?32:20)-lift-(p.jump||0)]
   let knee=joint(A,B,m?114:60,m?121:65,-1)
   c.save();if(!near)c.filter='brightness(0.93)'
   bone(k+'thigh',A,knee,m?64:43,m?155:89,.5,.17,.56,.89)
   bone(k+'foot',knee,B,m?79:55,m?181:105,.31,.11,.39,.8)
   c.restore()
  }
  function arm(near){
   const A=pt((near?-1:1)*(m?33:20),-H+(m?26:20))
   let reach=near?p.hand:p.far,kind=near&&p.point?'point':(reach?'grip':'hand')
   let swing=Math.sin(phase)*(near?-1:1)*z
   let B=reach?loc(reach):[A[0]+(near?-1:1)*7+swing*up*.70,A[1]+(up+fore)*(.985-.1*Math.abs(swing))]
   let d=Math.hypot(B[0]-A[0],B[1]-A[1]),factor=Math.min(1.13,(up+fore)/Math.max(d,1))
   if(d>(up+fore)*1.13)B=lerp(A,B,factor*1.13)
   const elbow=joint(A,B,up,fore,1)
   const grip=kind==='grip'
   const drawTop=()=>bone(k+'upper',A,elbow,m?53:39,m?139:83,m?.47:.66,.16,m?.51:.26,.86)
   const drawBottom=()=>bone(k+kind,elbow,B,m?(grip?83:68):(grip?38:kind==='point'?43:29),m?146:77,m?.28:kind==='hand'?.62:.31,.13,m?.76:kind==='hand'?.42:.75,grip?.82:.86)
   if(m){drawTop();drawBottom()}else{drawBottom();drawTop()}
  }
  leg(false);leg(true);arm(false);if(m&&p.hand&&p.hand[1]<p.y-484)arm(true)
  around(0,hip,tilt,()=>{
   pic(k+'body',m?-62:-50,-H-12+breath*1.4,m?124:100,H+25)
   if(m)around(-36,-155,.045*Math.sin(phase)*z-.16,()=>pic('purse',-40,-7,82,204))
   let head=m?186:139
   around(6,-H+breath*2,(p.nod||0)+breath*.025-tilt*.4,()=>{
     pic(k+(blink||p.close?'blink':'head'),-head*.53,-head*(m?1.052:.97),head,head*(m?1.09:1))
   })
  })
  if(p.held!==undefined)food(p.held,...loc(p.item),p.size||76)
  if(!(m&&p.hand&&p.hand[1]<p.y-484))arm(true)
 },side*scale,scale)
}
function cart(x,y,items,roll=0,width=270){
 let sc=width/270
 shade(x+width/2,y,width*.68,18)
 around(x,y,0,()=>{
  let contents=()=>items.forEach((id,j)=>food(id,91+(j%4)*46-(j>7?8:0),-115-34*Math.floor(j/4)+1.7*Math.sin(roll+j)*(roll!==0),66,(j%3-1)*.135))
  contents()
  pic('cart',0,-234,270,234)
  // The rims sit in front of the fruit. The axle caps turn with the wheels.
  for(let a of [58,206])around(a,-17,roll,()=>{
   c.fillStyle='#73625a';c.beginPath();c.arc(0,0,11,0,2*PI);c.fill();c.fillStyle='#c6bab5';c.beginPath();c.arc(2,-3,4,0,2*PI);c.fill()
  })
 },sc,sc)
}
const floorY=812,homeM=406,homeS=759,cx=479
function pose(m,offset=0){
 let p={m,x:(m?homeM:homeS)+offset,y:floorY,scale:m?.94:1}
 if(m){p.hand=[cx+offset+36,597];p.far=[cx+offset+59,595];p.lean=.10;p.nod=.13}
 return p
}
function stride(p,from,to,t){
 p.x=mix(from,to,t);p.phase=(p.x-from)*PI/(p.m?123:80);p.move=Math.min(1,t*9,(1-t)*9)
}
function family(t,offset=0){
 let mom=pose(true,offset),son=pose(false,offset),cartX=cx+offset
 let a=game.action
 if(a?.kind==='travel'){
  for(let p of [mom,son]){p.move=Math.sin(PI*a.f);p.phase=a.f*PI*4;p.dir=a.direction}
  if(a.direction<0){mom.dir=1;mom.phase*=-1}
  actor(mom,t);cart(cartX,floorY,game.bought,a.f*18*a.direction);actor(son,t);return
 }
 if(a?.kind==='take'){
  let {f,id,x,y,adult}=a,p=adult?mom:son
  const start=p.x,stop=x-(adult?119:110),base=adult?420:564
  let go=ramp(f,.035,.32),back=ramp(f,.48,.78),at=go-back,turn=f>.454&&f<.936
  if(adult){delete p.hand;delete p.far;p.lean=0}
  stride(p,start,stop,at)
  p.dir=turn?-1:1
  if(back>0)p.phase+=PI
  let reach=ramp(f,.29,.41)-ramp(f,.42,.49),drop=ramp(f,.755,.87)-ramp(f,.89,.947)
  p.lean=.03*reach+.17*drop
  p.bend=(adult?0:2)*reach+drop*(adult?26:10)
  p.nod=(y<base-80?-.38:.08)*go*(1-back)+drop*.25
  let Y=adult?517:605
  if(f<=.115&&!adult){p.point=true;p.hand=[p.x+75,580]}
  if(f>.26&&f<.409){
   let rest=[p.x+4,adult?555:705]
   p.hand=lerp(rest,[x-19,y+15],reach)
  }
  if(f>=.409&&f<.893){
   let flip=ramp(f,.428,.50)
   let carry=[p.x+mix(adult?97:76,adult?-98:-75,flip),Y+Math.cos(p.phase*2)*p.move*4]
   let item=lerp([x,y],carry,ramp(f,.41,.52))
   item[1]-=Math.sin(PI*ramp(f,.425,.505))*29
   let basket=adult?[cx+88,622]:[cx+199,624]
   if(adult){let sw=ramp(f,.68,.77);p.dir=f>.72?1:p.dir;item=lerp(item,[p.x+108,Y],sw)}
   let lift=ramp(f,.71,.823);item=lerp(item,basket,lift)
   item[1]-=Math.sin(lift*PI)*(adult?33:47)
   item[1]+=ramp(f,.829,.893)*55
   p.item=item;p.held=id;p.size=adult?88:73
   p.hand=[item[0]-p.dir*21,item[1]+14]
   p.far=[item[0]+p.dir*12,item[1]+7]
  }
  if(f>.858&&f<.887)p.held=undefined;else if(f>=.887)p.held=undefined
  if(adult&&f>=.893)p.dir=1; if(f>=.893&&f<.953)p.hand=lerp(adult?[cx+68,661]:[cx+220,671],[p.x,adult?558:698],ramp(f,.893,.953))
  if(f>=.953&&adult)Object.assign(p,pose(true))
  if(f>.9)mom.nod=.13+Math.sin(PI*ramp(f,.90,1))*.24
  let contents=game.bought
  if(f>.858){let j=contents.length,dest=[cx+91+(j%4)*46-(j>7?8:0),floorY-115-34*Math.floor(j/4)];food(id,...lerp(adult?[cx+88,644]:[cx+199,644],dest,ramp(f,.858,.97)),66,(j%3-1)*.135)}
  if(adult&&at>.1){cart(cx,floorY,contents);actor(son,t);actor(mom,t)}
  else{actor(mom,t);cart(cx,floorY,contents);actor(son,t)}
  return
 }
 if(game.hint>1){son.point=true;son.dir=game.hintDirection||1;son.hand=[son.x+83*son.dir,566]}
 if(game.win){son.jump=Math.sin(PI*game.win)*38;son.hand=[son.x+47,son.y-269-son.jump];mom.nod=.17}
 actor(mom,t);cart(cartX,floorY,game.bought);actor(son,t)
}
