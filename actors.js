// Stage coordinates are in a 1600 by 900 frame.
const mix=(a,b,t)=>a+(b-a)*t,clamp=(t,l=0,r=1)=>Math.min(r,Math.max(l,t)),smooth=t=>clamp(t)**2*(3-2*clamp(t)),ramp=(t,l,r)=>smooth((t-l)/(r-l)),lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),PI=Math.PI
function around(x,y,a,f,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);f();c.restore()}
function shade(x,y,w,h,opacity=.22){c.save();c.translate(x,y);c.scale(w,h);let grad=c.createRadialGradient(0,0,.2,0,0,1);grad.addColorStop(0,'rgba(113,58,15,'+opacity+')');grad.addColorStop(1,'rgba(133,72,13,0)');c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore()}
function pic(k,x,y,w,h){c.drawImage(img[k],x,y,w,h)}
function contain(k,x,y,w,h=w){
 const a=img[k],s=Math.min(w/a.width,h/a.height);pic(k,x-a.width*s/2,y-a.height*s/2,a.width*s,a.height*s)
}
function food(id,x,y,s,rot=0){around(x,y,rot,()=>contain('p'+id,0,0,s))}
const frames={"mama":[[68,18,163,565],[354,18,213,565],[636,20,257,559],[965,15,256,568],[59,637,272,578],[339,636,277,574],[667,642,248,573],[971,636,241,580]],"son":[[98,11,184,458],[452,10,246,458],[813,16,256,450],[1193,11,273,456],[87,518,273,463],[448,514,244,464],[829,516,259,465],[1209,514,258,467]],"mamawalk":[[26,42,418,374],[482,42,316,377],[978,42,211,377],[1397,42,269,377],[20,485,427,375],[479,485,322,373],[959,485,217,379],[1376,485,294,379]],"sonwalk":[[29,70,418,296],[499,70,349,299],[970,70,251,306],[1403,70,296,306],[28,514,424,301],[493,514,350,297],[954,514,272,305],[1395,514,304,306]]}
// Pivots are the centre of each character's waist, in the unscaled paintings.
const anchors={mama:[87,89,119,104,103,132,76,103],son:[100,101,116,110,102,113,64,105]}
const steps={mama:[172,155,111,132,177,160,128,154],son:[183,163,139,139,177,158,152,147]}
// Each walking frame contains a complete pair of legs. The contour follows the
// sweater hem and bag, so there is no articulated knee, elbow or neck seam.
const restingHem=new Path2D("M0 0H163V374H137L134 299Q113 308 77 306L78 330Q90 365 74 378L61 382L52 375H0Z")
const hems={
 mama:[new Path2D('M0 0H257V304H155Q143 311 113 305L103 358Q101 375 88 374L41 370H0Z'),
       new Path2D('M0 0H277V300L169 305Q150 313 122 309L113 364Q110 380 94 377L45 370H0Z')],
 son:[new Path2D('M0 0H256V278L165 281Q151 299 74 281L67 310H0Z'),
      new Path2D('M0 0H244V278L159 280Q133 300 68 280H0Z')]
}
function paintFrame(key,i,x,y,s=1){
 const [u,v,w,h]=frames[key][i]
 c.drawImage(img[key],u,v,w,h,x,y,w*s,h*s)
}
function actor(p,t,handsOnly=false){
 const {m,x,y,dir=1,scale=1,frame:i=0}=p,key=m?'mama':'son'
 const H=m?548:342,h=frames[key][i][3],pivot=anchors[key][i]
 const walking=p.distance!=null&&!opt.calm
 const phase=(p.distance||0)/(m?355:202),step=Math.round(phase*8)%8
 const moving=walking&&(i===2||i===5||m&&i===0)
 const heave=moving?Math.sin(4*PI*phase)*(m?3:2):0
 const tilt=opt.calm||moving||i!==0?0:.006*Math.sin(t*2.1+(m?0:1))
 if(!handsOnly)shade(x,y+1,(m?105:73)*scale,14*scale)
 around(x,y-(p.jump||0),tilt,()=>{
  const s=H/h
  if(moving&&!handsOnly){
   const legKey=key+'walk',leg=frames[legKey][step],legH=m?263:137
   const q=legH/leg[3]
   paintFrame(legKey,step,-steps[key][step]*q,-legH,q)
  }
  c.scale(s,s);c.translate(-pivot,-h+heave)
  if(handsOnly){
   c.beginPath();c.rect(i===1?103:151,267,112,44);c.clip()
  }else if(moving)c.clip(i===0?restingHem:hems[key][+(i===5)])
  paintFrame(key,i,0,0)
  if(p.held!=null){
   const [px,py]=m?[201,209]:[192,182]
   food(p.held,px,py,m?84:96)
   // Redraw the original fingers over the bottom edge of the product.
   c.beginPath()
   if(m){c.moveTo(154,251);c.lineTo(166,233);c.lineTo(215,226);c.lineTo(232,231);c.lineTo(223,254);c.lineTo(160,265)}
   else{c.moveTo(143,239);c.lineTo(158,207);c.lineTo(183,204);c.lineTo(201,193);c.lineTo(220,197);c.lineTo(211,244)}
   c.closePath();c.clip();paintFrame(key,i,0,0)
  }
 },dir*scale,scale)
}
function cart(x,y,items,roll=0,width=300){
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
const floorY=817,homeM=438,homeS=773,cx=456
function pose(m,offset=0){
 return {m,x:(m?homeM:homeS)+offset,y:floorY,frame:m?1:0}
}
function family(t,offset=0){
 const mom=pose(true,offset),son=pose(false,offset),cartX=cx+offset,a=game.action
 let roll=0,fall
 if(a?.kind==='travel'){
  roll=a.f*18*a.direction
  for(const p of [mom,son]){p.frame=2;p.distance=a.f*(p.m?710:606)}
  son.dir=a.direction
 }else if(a?.kind==='take'){
  const {f,id,x,y,adult}=a,p=adult?mom:son
  const high=y<355,start=p.x,stop=x-(adult?(high?123:116):104)
  const go=ramp(f,.02,.318),back=ramp(f,.48,.765)
  const path=stop-start
  p.x=start+path*(go-back)
  const depth=adult?(high?67:42):13
  p.y-=depth*(go-back)
  const turn=f>.461&&f<(adult?.728:.942)
  p.dir=turn?-1:1
  if(f<.318){
   if(!adult&&f<.083)p.frame=1
   else if(Math.abs(path)>30){p.frame=adult?0:2;p.distance=Math.abs(path*go)}
  }else if(f<.443){
   p.frame=adult?(high?3:4):3
   p.jump=0
  }else if(f<.765){
   p.frame=5;p.distance=Math.abs(path*back)
  }else if(f<.925){
   p.frame=adult?6:3
   p.jump=adult?0:14*Math.sin(PI*ramp(f,.755,.925))
  }
  if(f>=.409&&f<.871){
   // Follow the palm away from the shelf, across the turn, then over the rim.
   const hand=[p.x+(adult?66:58)*p.dir,p.y-(adult?349:208)]
   const take=ramp(f,.409,.444),release=ramp(f,adult?.751:.737,.826)
   const dest=adult?[cx+105,563]:[cx+205,550]
   let item=[mix(x,p.x+(adult?66:58)*mix(1,-1,ramp(f,.451,.471)),ramp(f,.418,.447)),mix(y,hand[1],take)]
   if(adult)item[0]+=132*ramp(f,.719,.737)
   item=lerp(item,dest,release)
   item[1]-=Math.sin(PI*release)*(adult?18:39)
   item[1]+=ramp(f,.826,.871)*65
   if((f>=.444&&f<.451)||(f>=.471&&f<(adult?.719:.737))||(adult&&f>=.737&&f<.751))p.held=id
   else fall=[id,...item,mix(adult?82:71,72,release)]
  }
  if(f>=.871){
   const j=game.bought.length,scale=300/270
   const dest=[cx+(91+(j%4)*46-(j>7?8:0))*scale,floorY-(115+34*Math.floor(j/4))*scale]
   fall=[id,...lerp(adult?[cx+105,628]:[cx+205,615],dest,ramp(f,.871,.982)),73,(j%3-1)*.135]
  }
  if(f>.93){const watcher=adult?son:mom;watcher.frame=7;watcher.dir=adult?-1:1}
 }else if(game.hint>1){
  son.frame=1;son.dir=game.hintDirection||1
 }else if(game.cheer?.until>now){
  const watcher=game.cheer.m?son:mom
  watcher.frame=7;watcher.dir=game.cheer.m?-1:1
 }
 actor(mom,t)
 if(fall&&a.f>=.871)food(...fall)
 cart(cartX,floorY,game.bought,roll)
 if(mom.frame===1||mom.frame===2&&a?.kind==='travel')actor(mom,t,true)
 actor(son,t)
 if(fall&&a.f<.871)food(...fall)
}
