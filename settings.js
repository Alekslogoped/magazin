function settings(){
 quiet();syncMusic(true);let draft=structuredClone(opt)
 function render(){
 const sel=(id,name,options)=>'<label class="sel">'+name+'<select data-id="'+id+'">'+options.map(([v,n])=>'<option value="'+v+'" '+(draft[id]==v?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'
 const cb=(id,name)=>'<label><input type="checkbox" data-id="'+id+'" '+(draft[id]?'checked':'')+'>'+name+'</label>'
 const nums=a=>a.map(v=>[v,v])
 panel.innerHTML='<header><h2>Настройки занятия</h2><button data-exit>Отмена</button></header><section>'+
 sel('mode','Сценарий',[['both','Полная игра'],['search','Только находилки'],['math','Только касса']])+
 sel('count','Покупок при случайном выборе',nums([3,5,6,8,10]))+
 sel('density','Наполнение полок',[[4,'Мало'],[5,'Средне'],[7,'Много']])+
 sel('list','Список покупок',[['pics','Картинки'],['both','Картинки и слова'],['words','Слова']])+
 sel('hints','Подсказки',[['ask','По нажатию'],['auto','Автоматически'],['off','Выключены']])+cb('order','Искать по порядку')+
 '</section><h3>Отделы магазина</h3><section>'+departments.map((n,i)=>'<label><input type="checkbox" data-area="'+i+'" '+(draft.areas.includes(i)?'checked':'')+'>'+n+'</label>').join('')+
 '</section><details id="goods"><summary>Выбрать товары и задать числа</summary><p>Выбери от 3 до 10 товаров. Пустой список означает случайный выбор.</p><button id="random">Случайный выбор</button> <button id="sample">Набор из 8 по образцу</button><div id="picks"></div></details><h3>Математическая касса</h3><section>'+
 sel('limit','Диапазон',[[5,'До 5'],[10,'До 10'],[20,'До 20']])+
 sel('ops','Действия',[['both','Сложение и вычитание'],['plus','Сложение'],['minus','Вычитание']])+
 sel('amount','Количество примеров',[[0,'По числу покупок'],...nums(Array.from({length:20},(_,i)=>i+1))])+
 sel('receipt','Чек',[['show','Всегда виден'],['ask','По запросу'],['hide','После запоминания скрыть']])+
 cb('step','Раскрывать картинки по шагам')+cb('choices','Три варианта вместо клавиатуры')+cb('equals','Равные слагаемые')+cb('zero','Ответ 0')+cb('bridge','Переход через десяток')+cb('help','Счётный материал')+cb('skip','Разрешить пропуск')+
 '</section><h3>Движение и звук</h3><section>'+sel('speed','Скорость',[[.8,'Замедленно'],[1,'Обычно'],[1.7,'Быстро']])+cb('calm','Спокойные движения')+cb('voice','Реплики и инструкции')+cb('goods','Названия и числа')+cb('fx','Звуки кассы и шагов')+cb('music','Музыка')+cb('mute','Выключить весь звук')+
 '</section><p>Выбор заданий применяется с новой игры. Звук и движение меняются сразу.</p><footer><div id="err" role="alert"></div><button id="reset">По умолчанию</button><button id="apply" class="apply">Сохранить</button></footer>'
 const $=id=>panel.querySelector('#'+id)
 function picks(){
 let ids=draft.selection
 $('picks').innerHTML='<div class="grid">'+all.filter(id=>draft.areas.includes(dept(id))).map(id=>'<button class="'+(ids.includes(id)?'active':'')+'" data-food="'+id+'"><img alt="" src="'+img['p'+id].src+'">'+names[id]+'</button>').join('')+'</div>'+
 (ids.length?'<button id="valmode">'+(Object.keys(draft.manual).length?'Назначать числа случайно':'Задать числа вручную')+'</button>':'')+
 '<div class="grid">'+ids.filter(i=>i in draft.manual).map(i=>'<label>'+names[i]+'<input type="number" min="1" max="'+draft.limit+'" data-value="'+i+'" value="'+draft.manual[i]+'"></label>').join('')+'</div>'
 if(ids.length)$('valmode').onclick=()=>{draft.manual=Object.keys(draft.manual).length?{}:Object.fromEntries(ids.map((v,j)=>[v,j%draft.limit+1]));picks()}
 }
 picks()
 panel.onchange=e=>{
 let a=e.target,d=a.dataset
 if(d.id)draft[d.id]=a.type==='checkbox'?a.checked:typeof defaults[d.id]==='number'?Number(a.value):a.value
 if(d.value!=null)draft.manual[d.value]=Number(a.value)
 if(d.area!=null){draft.areas=[...panel.querySelectorAll('[data-area]:checked')].map(x=>+x.dataset.area);draft.selection=draft.selection.filter(id=>draft.areas.includes(dept(id)));for(let i in draft.manual)if(!draft.selection.includes(+i))delete draft.manual[i];picks()}
 }
 panel.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 $('err').textContent=''
 if(b.hasAttribute('data-exit')){panel.close();return}
 if(b.id==='reset'){draft=structuredClone(defaults);render();return}
 if(b.id==='sample'){Object.assign(draft,{areas:[0,1,2],selection:demo.slice(),manual:Object.fromEntries(demo.map((v,j)=>[v,demoVals[j]])),limit:10,count:8});render();$('goods').open=true;return}
 if(b.id==='random'){draft.selection=[];draft.manual={};picks();return}
 if(b.dataset.food!=null){
 let id=+b.dataset.food
 if(draft.selection.includes(id)){draft.selection=draft.selection.filter(i=>i!==id);delete draft.manual[id]}
 else if(draft.selection.length<10){draft.selection.push(id);if(Object.keys(draft.manual).length)draft.manual[id]=1}
 else{$('err').textContent='В списке уже 10 покупок.';return}
 picks()
 }
 if(b.id==='apply'){
 if(draft.selection.length&&draft.selection.length<3){$('err').textContent='Выбери хотя бы три товара.';return}
 try{newRound(draft)}catch(e){$('err').textContent=e.message;return}
 saved=draft
 if(game.screen==='cover')opt=structuredClone(saved)
 else for(let k of ['calm','speed','music','goods','voice','fx','mute'])opt[k]=draft[k]
 save();panel.close()
 }
 }
 }
 render();panel.showModal();panel.scrollTop=0
}
