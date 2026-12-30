const names='Красное яблоко|Зелёное яблоко|Груша|Бананы|Апельсин|Лимон|Киви|Виноград|Арбуз|Ананас|Клубника|Морковь|Помидор|Огурец|Капуста|Брокколи|Тыква|Картофель|Перец|Лук|Молоко|Сыр|Йогурт|Творог|Сметана|Масло|Яйца|Батон|Чёрный хлеб|Багет|Бублик|Макароны|Рис|Гречка|Мука|Хлопья|Овсянка|Подсолнечное масло|Яблочный сок|Апельсиновый сок|Вишнёвый сок|Вода|Какао|Печенье|Шоколад|Зефир|Конфета|Мёд|Варенье|Круассан|Кекс|Вафли|Мороженое|Пряник'.split('|')
const departments=['Овощи и фрукты','Хлеб и молоко','Сок и сладости']
const dept=i=>i<20?0:i<38?1:2
const all=names.map((_,i)=>i)
const demo=[0,11,3,20,21,27,38,43],demoVals=[3,2,5,4,7,6,8,1]
const shuffle=a=>{let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
const defaults={mode:'both',count:8,density:5,areas:[0,1,2],list:'pics',order:false,hints:'ask',selection:[],manual:{},limit:10,ops:'both',step:true,amount:0,equals:true,zero:true,bridge:true,receipt:'show',choices:false,help:true,voice:true,goods:true,fx:true,music:true,speed:1,calm:false,skip:true,mute:false}
function pairs(list,values,opt){
 let out=[]
 for(let a of list)for(let b of list){
 let x=values[a],y=values[b],s=x+y,d=x-y
 if(opt.ops!='minus'&&(opt.equals||x!==y)&&s<=opt.limit&&(opt.bridge||x>=10||y>=10||s<=10))
 out.push({a,b,op:'+',ans:s,key:Math.min(x,y)+'+'+Math.max(x,y)})
 if(opt.ops!='plus'&&(d>0||opt.zero&&d===0)&&(opt.bridge||x<=10||y>=10||d>=10||x===y))
 out.push({a,b,op:'−',ans:d,key:x+'-'+y})
 }
 return out
}
function tasks(list,values,opt){
 let pool=pairs(list,values,opt),counts={},seen={},result=[]
 for(let i=0;i<(opt.amount||list.length)&&pool.length;i++){
 let prev=result.at(-1),best,score=-1
 for(let q of pool){
  let s=(q.key!==prev?.key?100:0)+(q.op!==prev?.op?8:0)+5/(1+(counts[q.key]||0))+((!seen[q.a])+(!seen[q.b]))*3+Math.random()
  if(s>score){score=s;best=q}
 }
 counts[best.key]=(counts[best.key]||0)+1;seen[best.a]=seen[best.b]=1;result.push({...best})
 }
 return result
}
function newRound(o,sample=false){
 const areas=o.areas,available=all.filter(i=>areas.includes(dept(i)))
 if(!areas.length)throw Error('Выбери хотя бы один отдел.')
 const list=sample?demo.slice():o.selection.length?o.selection.slice():shuffle(available).slice(0,o.count)
 if(!list.length||list.some(i=>!available.includes(i)))throw Error('Проверь список и выбранные отделы.')
 let values={},problems=[]
 if(o.mode!=='search'){
 const manual=Object.keys(o.manual).length>0
 for(let i=0;i<40;i++){
 let deck=shuffle(Array.from({length:o.limit},(_,i)=>i+1))
 list.forEach((id,j)=>{values[id]=sample?demoVals[j]:manual?o.manual[id]:deck[j%o.limit]})
 if(list.some(id=>!Number.isInteger(values[id])||values[id]<1||values[id]>o.limit))throw Error('У каждого товара должно быть число от 1 до '+o.limit+'.')
 problems=tasks(list,values,o)
 if(problems.length&&(o.ops!=='both'||new Set(problems.map(q=>q.op)).size===2||o.amount===1||manual||sample))break
 if(manual||sample)break
 }
 if(!problems.length)throw Error('С этими числами нет подходящих примеров. Измени числа или условия счёта.')
 }
 const shelves=areas.map(d=>{
 let targets=list.filter(id=>dept(id)===d),others=shuffle(available.filter(id=>dept(id)===d&&!targets.includes(id)))
 let ids=shuffle(targets.concat(others.slice(0,o.density*3-targets.length)))
 if(sample)ids=[ [8,6,5,4,9,1,2,7,3,13,14,0,11,16,15],[24,20,22,23,26,25,21,30,27,28,37,32,29,35,31],[38,39,40,41,42,48,43,47,45,46,49,50,51,52,53]][d]
 return ids
 })
 return {screen:o.mode==='math'?'scan':'shop',list,shelves,dept:0,values,problems,bought:o.mode==='math'?list.slice():[],scanned:[],packed:0,index:0,passed:0,hint:0,win:0,action:null,focus:null,tip:'',tipUntil:0,blink:0,history:[],revealed:[],entry:'',slot:null,openReceipt:false}
}
