'use strict';

const root = document.querySelector('#app');
const dialog = document.querySelector('#viewer');
const data = window.weekData;
const groups = data.collections;
const weekOne = 'https://sektaschool.ru/files/softpower_2026/winter/index.html';
const house='assets/facade.png',plan='assets/upper.png',features=window.weekExtras;
const rooms={
  balcony:{name:'Балкон',photo:'balcony',x:13,y:41,points:[['talks','Разговоры',42,51],['gossip','Пятничные сплетни',57,64],['finds','Бесплатные дни отменены',83,70],['pets','По следам лап',20,76],['press','Свежая пресса',69,36],['anonymous','Анонимка',46.5,35]]},
  loft:{name:'Студия',photo:'loft',x:31,y:25,points:[['workouts','Наши тренировки',50,53],['run','Беги, Егор!',16,62]]},
  tea:{name:'Чайная',photo:'salon',x:31,y:55,points:[['table','За общим столом',49,62],['recipes','Из блокнота чата',80,70],['coffee','Кофе с корицей',16,33]]},
  stage:{name:'Сцена',photo:'first',x:62,y:44,points:[['dances','Все танцы',50,94],['radio','Радио Тася',87,89]]},
  pool:{name:'Спа-зона',photo:'spa',x:82,y:84,points:[['spa','Время для себя',44,68],['pause','Три минуты тишины',74,42]]}
};
const albums={
  talks:['Разговоры на балконе без контекста','Балкон','balcony'],pets:['По следам лап','Балкон','balcony'],finds:['Бесплатные дни отменены','Балкон','balcony'],gossip:['Пятничные сплетни','Балкон','balcony'],press:['Свежая пресса','Балкон','balcony'],
  workouts:['Наши тренировки','Студия','loft'],run:['Беги, Егор!','Студия','loft'],
  table:['За общим столом','Чайная','tea'],recipes:['Из блокнота чата','Чайная','tea'],coffee:['Кофе с корицей','Чайная','tea'],
  dances:['Танцы','Сцена','stage'],radio:['Радио Тася','Сцена','stage'],
  spa:['Время для себя','Спа-зона','pool'],pause:['Три минуты тишины','Спа-зона','pool']
};

const ns = (tag, cls, text) => {
  const item=document.createElement(tag);
  if(cls) item.className=cls;
  if(text !== undefined && text !== null) item.textContent=text;
  return item;
};
function button(text, cls, callback) {
  const b=ns('button',cls,text);b.type='button';b.addEventListener('click',callback);return b;
}
function anchor(text,url,cls) {
  const a=ns('a',cls,text);a.href=url;return a;
}
function external(text,url,cls) {
  const a=anchor(text,url,cls);a.target='_blank';a.rel='noopener noreferrer';return a;
}
function image(src,alt='',cls='',lazy=false) {
  const i=ns('img',cls);i.src=src;i.alt=alt;if(lazy)i.loading='lazy';i.decoding='async';return i;
}
function head(text,cls='') {
  const h=ns('h1',cls,text);h.tabIndex=-1;return h;
}
function inflect(n,one,two,many) {return n%10===1 && n%100!==11?one:n%10>=2 && n%10<=4 && !(n%100>=12 && n%100<=14)?two:many;}
function back(target,label='Назад') {return anchor(label,'#'+target,'back');}
let cleanup=()=>{};
let lastRoute='';
const jingle=new Audio('assets/jingle.mp3');
jingle.preload='auto';
const qMusic='(prefers-reduced-motion: reduce)';
function silentMedia(parent) {parent.querySelectorAll('audio,video').forEach(el=>el.pause());}
function warmPanorama(id){
  const scene=features.scenes[id],mode=id!=='floor'&&matchMedia('(max-aspect-ratio:1/1)').matches?'portrait':'wide';
  const link=ns('link');link.rel='preload';link.as='image';link.href=scene[mode].src;
  if(!Array.from(document.querySelectorAll('link[rel="preload"]')).some(node=>node.href===link.href))document.head.append(link);
}
function frame(className,photo,alt,source='',name='') {
  const s=ns('section','scene scene-loading '+className);
  s.style.setProperty('--scene','url("'+photo+'")');
  const box=ns('div','scene-image');
  const view=ns('div','scene-pan');
  const art=features.scenes?.[className];
  if(art){
    const panorama=ns('div','panorama'), picture=ns('picture','panorama-art');
    const portrait=document.createElement('source');portrait.media='(max-aspect-ratio: 1/1)';portrait.srcset=art.portrait.src;
    const illustration=ns('img','full-art');illustration.alt=alt;illustration.decoding='async';illustration.fetchPriority='high';
    if(className!=='floor')picture.append(portrait);picture.append(illustration);illustration.src=art.wide.src;panorama.append(picture,box);view.append(panorama);
    for(const mode of ['portrait','wide']){
      const shot=art[mode];
      panorama.style.setProperty('--'+mode+'-vw',shot.size[0]/shot.size[1]*100+'dvh');
      panorama.style.setProperty('--'+mode+'-ratio',shot.size[0]+' / '+shot.size[1]);
      for(const [index,axis] of ['left','top','width','height'].entries()){
        panorama.style.setProperty('--'+mode+'-'+axis,shot.box[index]*100+'%');
      }
    }
  }else{
    box.append(image(photo,alt,'full-art'));view.append(box);
  }

  s.append(view);
  if(source)s.append(back(source));
  if(name)s.append(head(name,'scene-title'));
  const status=ns('p','scene-loading-note','Загружаем…');
  status.setAttribute('role','status');s.append(status);
  const pictures=Array.from(s.querySelectorAll('img'));
  Promise.allSettled(pictures.map(picture=>picture.decode())).then(()=>{
    s.classList.remove('scene-loading');status.remove();
  });
  return [s,box];
}
function mark(label,to,x,y,extra=''){
  const a=anchor(label,'#'+to,'marker '+extra);
  if(Object.hasOwn(rooms,to)){
    const preload=()=>{
      const src='assets/'+rooms[to].photo+'.webp';
      if(Array.from(document.querySelectorAll('link[rel="preload"]')).some(link=>link.getAttribute('href')===src))return;
      const link=ns('link');link.rel='preload';link.as='image';link.href=src;document.head.append(link);
    };
    a.addEventListener('pointerenter',preload,{once:true});a.addEventListener('focus',preload,{once:true});
  }

  a.style.setProperty('--x',x+'%');a.style.setProperty('--y',y+'%');return a;
}
function intro(){
  const s=ns('section','intro-screen');
  const identity=head('','intro-logo');
  identity.append(image('assets/reality-logo-sharp.svg','Зимнее реалити #SEKTA'));
  const season=ns('p','intro-week','Вторая неделя');
  const controls=ns('div','intro-actions');
  const advance=()=>{location.hash='bricks';};
  const skip=button('Дальше','ghost',advance);
  let live=true,playing=false;
  async function play(){
    if(!live||playing)return;
    try{await jingle.play();if(!live){jingle.pause();return;}playing=true;s.classList.add('is-playing');sound.textContent='Выключить звук';}
    catch{s.classList.add('needs-tap');sound.textContent='Включить джингл';}
  }
  const sound=button('Включить джингл','primary sound',()=>{
    if(playing){jingle.muted=!jingle.muted;sound.textContent=jingle.muted?'Включить звук':'Выключить звук';}
    else play();
  });
  const sceneTap=e=>{if(!e.target.closest('button,a')){if(!playing)play();else advance();}};
  s.addEventListener('click',sceneTap);
  controls.append(sound,skip);s.append(season,identity,controls);root.append(s);
  const completed=()=>{if(live)advance();};jingle.muted=false;jingle.currentTime=0;
  jingle.addEventListener('ended',completed);
  const start=setTimeout(play,2000);
  cleanup=()=>{live=false;clearTimeout(start);jingle.removeEventListener('ended',completed);jingle.pause();};
}
function brickScreen(){
  warmPanorama('street');
  const s=ns('section','brick-screen'), inner=ns('div','brick-copy');
  s.append(back('intro'));
  const n=window.weekBricks.total;
  const h=head('За неделю чат собрал');
  h.append(ns('strong','brick-count',n.toLocaleString('ru-RU')),ns('span','brick-word',inflect(n,'кирпич','кирпича','кирпичей')));
  const note=ns('p','brick-note',features.intros.bricks);
  inner.append(h,note,anchor('Посмотреть дом','#home','primary forward'));s.append(inner);root.append(s);
}
function facade(){
 warmPanorama('floor');
 const [s,box]=frame('street',house,'Второй этаж зимнего дома. Слева балкон и чайная, справа сцена и горка в тёплый бассейн. За верандой видна парковка.','bricks');
 s.prepend(head('Наш зимний дом','sr-only'));
 const last=external('',''+weekOne,'previous');
 last.append(ns('strong','','Первый этаж'),ns('span','','Посмотреть, как строился первый этаж ↗'));
 box.append(mark('Второй этаж','floor',49.4,41,'entrance'),last);
 const egg=button('','parking',()=>toggle(!egg.classList.contains('pinned')));
 egg.setAttribute('aria-label','Парковка и география секты');egg.setAttribute('aria-expanded','false');
 const text=ns('aside','little-story');text.hidden=true;text.id='geography';
 egg.setAttribute('aria-controls',text.id);
 const photo=groups.parking[0],close=button('×','story-close',dismiss);
 close.setAttribute('aria-label','Закрыть карточку');
 text.append(close,image(photo.media[0].src,'Проект парковки Лены'),
   ns('strong','','«Велосипедную не забудь! 🤪»'),
   ns('p','','Лена показала проект парковки, Нюшка напомнила про велосипеды. Так Лена, сама того не зная, принесла нашему дому вау-кирпич и целую парковку!'),
   ns('h2','','География секты'),
   ns('p','','А ещё Лена предложила сделать карту. Вы вписали свои города в табличку, и Raspberry собрала всех на одной карте. Вдруг в соседнем доме тоже ищут компанию для прогулки, тренировки или кофе?'),
   external('Кто рядом со мной? ↗','https://karta-uchastnikov-rj3qb2.rubychicory2048.chatgpt.site/','primary'),
   external('Добавить свой адрес ↗','https://docs.google.com/spreadsheets/d/19IZXy2JP0OvXyN9d6GXTMC2n2h37IhOtvw3GEPeoEMI/edit?usp=sharing','ghost address-link'));
 let timer;
 function toggle(on,pin=on){clearTimeout(timer);egg.classList.toggle('pinned',pin);text.hidden=!on;egg.setAttribute('aria-expanded',String(on))}
 function dismiss(){toggle(false);egg.focus({preventScroll:true})}
 function leave(){if(!egg.classList.contains('pinned'))timer=setTimeout(()=>toggle(false),560)}
 egg.onpointerenter=e=>{if(e.pointerType==='mouse'&&text.hidden&&matchMedia('(min-width: 700px)').matches)toggle(true,false);else clearTimeout(timer)};
 egg.onpointerleave=leave;text.onpointerenter=()=>clearTimeout(timer);text.onpointerleave=leave;
 text.onfocusin=()=>toggle(true,true);
 s.addEventListener('keydown',e=>{if(e.key==='Escape'&&!text.hidden)dismiss()});
 box.append(egg);s.append(text);
 function outside(e){if(!egg.contains(e.target)&&!text.contains(e.target))toggle(false)}
 s.addEventListener('pointerdown',outside);s.addEventListener('focusin',outside);
 root.append(s);
}

function map(){
  const [s,box]=frame('floor',plan,'Слева за балконом видна парковка. В студии два коврика, под ней на плане чайная. Справа сцена с горкой в бассейн. Внизу видны окна первого этажа.','home','Второй этаж');
  for(const [id,r] of Object.entries(rooms)){
    const pin=mark(r.name,id,r.x,r.y);pin.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||matchMedia(qMusic).matches)return;
      e.preventDefault();
      const subject=box.closest('.panorama')||box, area=subject.getBoundingClientRect(), point=pin.getBoundingClientRect();
      subject.style.transformOrigin=(point.left+point.width/2-area.left)+'px '+(point.top+point.height/2-area.top)+'px';
      const zoom=subject.animate([{scale:'1',opacity:1},{scale:'1.22',opacity:.8}],{duration:280,easing:'ease-in',fill:'forwards'});
      zoom.onfinish=()=>{if(box.isConnected)location.hash=id;};
    });box.append(pin);
  }
  const indices=ns('nav','map-index');indices.setAttribute('aria-label','Комнаты второго этажа');
  Object.entries(rooms).forEach(([id,r])=>indices.append(anchor(r.name,'#'+id,'map-link')));
  s.append(indices);root.append(s);
}
function stage(s,box){
 const cast=ns('div','cast');
 const art=anchor('','#radio','hifi');art.setAttribute('aria-label','Включить Радио Тася');art.append(image('assets/speakers.webp'));
 box.append(cast,art);
 const people=[[11704,9,29],[11761,22,25],[12111,33,30],[11740,67,30],[12057,78,25],[11715,91,29],[12110,7,52],[11724,15,46],[11779,22,54],[11782,33,52],[11635,72,48],[12123,83,47],[11739,92,53],[11975,25,78],[12578,67,70]];
  for(const [id,x,y] of people){
   const item=groups.dances.find(q=>q.id===id);
   if(!item)continue;
   const hit=button('','dancer',()=>showItem(item,'dances'));
   hit.setAttribute('aria-label','Смотреть видео · '+item.author);hit.title=item.author;
   hit.style.left=x+'%';hit.style.top=y+'%';cast.append(hit);
  }
 const hint=ns('div','cue');
 const zoom=button('Вся сцена','ghost zoom-toggle',()=>{const all=s.classList.toggle('overview');zoom.textContent=all?'Поближе':'Вся сцена';s.querySelector('.scene-pan').scrollLeft=(box.clientWidth-s.clientWidth)/2;});hint.append(zoom);s.append(hint);
}

function room(id){
  const r=rooms[id];const [s,box]=frame('inside room-'+id,'assets/'+r.photo+'.webp',r.name+' зимнего дома.','floor',r.name);
  const pinLayer=box;
  if(id==='stage')stage(s,box);
  for(const [to,label,x,y] of r.points)pinLayer.append(mark(label,to,x,y,to==='workouts'?'room-entry':''));
  if(r.points.length>1){
    s.classList.add('many-objects');const actions=ns('nav','room-actions');
    actions.setAttribute('aria-label','Предметы в комнате');
    for(const [to,label] of r.points)actions.append(anchor(label,'#'+to,'map-link'));
    s.append(actions);
  }
  root.append(s);
  let viewportWidth=0;
  const align=()=>{
    if(!s.isConnected || viewportWidth===s.clientWidth)return;
    viewportWidth=s.clientWidth;
    if(!matchMedia('(max-aspect-ratio:1/1)').matches)return;
    const scroller=s.querySelector('.scene-pan');
    const focus={balcony:.465,tea:.49,loft:.5,pool:.5,stage:.5}[id];
    scroller.scrollLeft=box.clientWidth*focus-scroller.clientWidth/2;
  };
  requestAnimationFrame(align);window.addEventListener('resize',align);
  cleanup=()=>window.removeEventListener('resize',align);
}
function replaceHash(route,params){
  const q=params.toString();history.replaceState(null,'','#'+route+(q?'?'+q:''));lastRoute=location.hash;
}
function meta(p){return p.author||'';}
function closeViewer(){if(dialog.open)dialog.close();}
dialog.addEventListener('close',()=>{silentMedia(dialog);dialog.replaceChildren();});
dialog.addEventListener('click',e=>{if(e.target===dialog)closeViewer();});
function player(media,label){
  const el=ns(media.kind==='audio'?'audio':'video',media.round?'round-player':'');
  el.controls=true;el.playsInline=true;el.preload=media.kind==='video'?'none':'metadata';el.src=media.src;if(media.poster && media.kind==='video')el.poster=media.poster;
  el.setAttribute('aria-label',label);
  el.addEventListener('play',()=>{document.querySelectorAll('video,audio').forEach(other=>{if(other!==el)other.pause();});});return el;
}
function responses(container,item){
  if(!item.responses?.length)return;
  const discussion=ns('details','responses');
  discussion.append(ns('summary','','Ответы в чате · '+item.responses.length));
  for(const r of item.responses){
    const reply=ns('div','reply');
    reply.append(ns('strong','',r.author||''),ns('p','full-text',r.text||''));
    for(const m of r.media||[]){if(m.kind==='photo')reply.append(image(m.src,'Фото из ответа','',true));else reply.append(player(m,'Вложение из ответа'));}
    discussion.append(reply);
  }
  container.append(discussion);
}
function showItem(item,group,neighbours){
  silentMedia(dialog);dialog.replaceChildren();
  const panel=ns('article','viewer-content');panel.append(button('Закрыть','close',closeViewer));
  const h=ns('h2','',item.title && item.title!==item.author ? item.title:item.author || albums[group]?.[0] || 'Из чата');
  panel.append(h);
  const m=meta(item);if(m && h.textContent!==m)panel.append(ns('p','byline',m));
  if(group!=='talks' && group!=='shelf' && group!=='finds' && item.parentText && (item.text||'').trim().length<135){
    const context=ns('details','responses');
    context.append(ns('summary','','На что отвечали'),ns('p','full-text',item.parentText));panel.append(context);
  }
  if(item.collage && item.media.length>1)panel.append(image(item.collage.src,'Коллаж всех фотографий из сообщения'));
  for(const [i,media] of item.media.entries()){
    if(media.kind==='photo')panel.append(image(media.src,'Фото '+(i+1)+(item.author?' · '+item.author:''),'',i>0));
    else panel.append(player(media,item.title||item.author||'Запись из чата'));
  }
  if(item.text)panel.append(ns('p','full-text',item.text));
  if(item.links?.length)productLinks(panel,item);
  if(!['shelf','talks','radio','finds'].includes(group))responses(panel,item);
  if(neighbours){
    const nav=ns('nav','viewer-nav');nav.setAttribute('aria-label','Листать истории');
    const prev=button('Предыдущая','quiet',()=>neighbours.open(neighbours.index-1));
    const next=button('Следующая','quiet',()=>neighbours.open(neighbours.index+1));
    prev.disabled=neighbours.index===0;next.disabled=neighbours.index===neighbours.total-1;
    nav.append(prev,ns('span','',(neighbours.index+1)+' / '+neighbours.total),next);panel.append(nav);
  }
  dialog.append(panel);if(!dialog.open)dialog.showModal();panel.scrollTop=0;dialog.scrollTop=0;panel.querySelector('.close').focus({preventScroll:true});
}
function card(item,group,onOpen){
  const b=button('','story-card',onOpen);
  const thumb=item.collage || item.media.find(m=>m.kind==='photo'||m.kind==='video'&&m.poster);
  const snippet=(item.text||'').replace(/\s+/g,' ').trim();
  if(thumb){
    const pic=ns('span','card-pic');pic.append(image(thumb.poster||thumb.src,'','',true));
    if(item.media.some(m=>m.kind==='video'))pic.append(ns('span','media-label','Видео'));
    else if(item.media.length>1)pic.append(ns('span','media-label',String(item.media.length)+' фото'));
    b.append(pic);
  } else b.classList.add('text-card');
  b.dataset.entry=item.id;
  if(meta(item))b.append(ns('span','card-meta',meta(item)));
  if((item.links?.length || group==='finds' || group==='recipes' || group==='press' || group==='run' || group==='dances') && item.title)b.append(ns('strong','card-title',item.title));
  if(group!=='tree' && snippet)b.append(ns('span','snippet',snippet));
  if(item.links?.length)b.append(ns('span','find-link-hint','Ссылка из чата ↗'));
  b.setAttribute('aria-label',[item.title,item.author].filter(Boolean).join(' · ') || 'Открыть историю');
  return b;
}
function productLinks(host,item){
  for(const entry of item.links||[]){
    try{
      const url=new URL(entry.url);
      if(['http:','https:'].includes(url.protocol))host.append(external((entry.label||url.hostname)+' ↗',url.href,'product-link'));
    }catch{continue;}
  }
}
function listing(host,items,group,params){
  const form=ns('div','tools'),label=ns('label','search');
  const input=ns('input');input.type='search';input.placeholder='Имя или слова из чата';input.setAttribute('aria-label','Найти имя или слова из чата');input.value=params.get('q')||'';
  label.append(input);form.append(label);
  const select=ns('select');select.setAttribute('aria-label','Вид материалов');
  const types=[['all','Всё'],['photo','Фото'],['video','Видео'],['text','Только текст']];
  for(const [value,title] of types){
    if(value!=='all' && !items.some(p=>value==='text'?!p.media.length:p.media.some(m=>m.kind===value)))continue;
    const o=ns('option','',title);o.value=value;select.append(o);
  }
  if(select.options.length>2)form.append(select);
  select.value=Array.from(select.options).some(o=>o.value===params.get('type'))?params.get('type'):'all';
  const summary=ns('p','results');summary.setAttribute('aria-live','polite');
  const grid=ns('div','cards');host.append(form,summary,grid);
  function paint(){
    const query=input.value.toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
    const rows=items.filter(p=>{
      if(![p.author,p.text,p.title].join(' ').toLocaleLowerCase('ru').replace(/ё/g,'е').includes(query))return false;
      if(select.value==='all')return true;
      return select.value==='text'?!p.media.length:p.media.some(m=>m.kind===select.value);
    });
    summary.textContent=rows.length?rows.length+' '+inflect(rows.length,'история','истории','историй'):'Ничего не нашлось. Попробуйте другое имя или слово.';
    const open=index=>showItem(rows[index],group,{index,total:rows.length,open});
    grid.replaceChildren(...rows.map((entry,i)=>card(entry,group,()=>open(i))));
    const p=new URLSearchParams();if(input.value)p.set('q',input.value);if(select.value!=='all')p.set('type',select.value);
    replaceHash(group,p);
  }
  input.addEventListener('input',paint);select.addEventListener('change',paint);paint();
}

function radio(host,items){
  const ordered=[...items].sort((a,b)=>a.id-b.id);
  const rack=ns('div','records');
  for(const [index,item] of ordered.entries()){
    const row=ns('article','record');
    const src=item.media.find(v=>v.kind==='audio');
    const disc=ns('button','vinyl');disc.type='button';
    const number=String(index+4);
    const episode='Выпуск '+number;
    disc.append(ns('span','disc-label',number));disc.setAttribute('aria-label','Включить пластинку. '+episode);disc.setAttribute('aria-pressed','false');
    const copy=ns('div','record-copy');copy.append(ns('h2','',episode));
    if(item.text)copy.append(ns('p','radio-note',item.text));
    if(src){
      const audio=player(src,episode);
      audio.addEventListener('play',()=>{row.classList.add('running');disc.setAttribute('aria-pressed','true');disc.setAttribute('aria-label','Пауза. '+episode);});
      audio.addEventListener('pause',()=>{row.classList.remove('running');disc.setAttribute('aria-pressed','false');disc.setAttribute('aria-label','Включить пластинку. '+episode);});
      disc.addEventListener('click',()=>{if(audio.paused)audio.play().catch(()=>audio.focus());else audio.pause();});
      copy.append(audio);
    }else disc.disabled=true;
    row.append(disc,copy);rack.append(row);
  }
  host.append(rack);
}
function gossip(host,items){
  for(const p of items){const article=ns('article','gossip-paper');article.append(ns('h2','','В предыдущих сериях'),ns('p','byline',meta(p)));
    if(p.text)article.append(ns('p','full-text',p.text));
    const video=p.media.find(m=>m.kind==='video');if(video)article.append(player(video,'Пятничный выпуск сплетен'));else article.append(ns('p','missing-film','Выпуск появится здесь, когда загрузится исходное видео.'));
    responses(article,p);host.append(article);}
}

function pauseFilm(host,p){
 const el=ns('article','gossip-paper');el.append(player(p.media[0],'Пауза'),ns('p','full-text',p.text));host.append(el);
}
function album(id,params){
  const [name,owner,returnTo]=albums[id],items=groups[id]||[];
  const sec=ns('section','album album-'+id);const bar=ns('div','album-bar');
  bar.append(back(returnTo),ns('span','room-name',owner));
  const hero=ns('header','album-hero');
  const heading=head(name), intro=ns('div','album-intro');
  intro.append(bar,heading);if(features.intros[id])intro.append(ns('p','album-summary',features.intros[id]));
  hero.append(intro);sec.append(hero);root.append(sec);
  const body=ns('div','album-body');sec.append(body);
  if(id==='pause')return pauseFilm(body,items[0]);
  if(id==='radio')return radio(body,items);
  if(id==='gossip')return gossip(body,items);

  listing(body,items,id,params);
}
function anonymousLetter(){
  const post=features.anonymous;
  const page=ns('section','postbox');
  const nav=ns('nav','album-bar');
  nav.append(back('balcony'),ns('span','room-name','Балкон'));
  const panel=ns('article','postbox-letter');
  const card=ns('div','postbox-picture');
  card.append(image('assets/anon-mail.jpg','Есть что сказать? Можно без подписи. Заснеженный почтовый ящик с лаймовым конвертом.'));
  const note=ns('div','postbox-body');
  const action=external('Отправить анонимку',post.url,'primary forward');
  action.setAttribute('aria-label','Отправить анонимку — откроется Яндекс Форма в новой вкладке');
  note.append(ns('p','postbox-sender','Вестник #Sekta'),head('Анонимка для чата или команды'),ns('p','postbox-lead',post.title));
  for (const text of post.text)note.append(ns('p','postbox-paragraph',text));
  note.append(action);
  panel.append(card,note);
  page.append(nav,panel);root.append(page);
}
function render(){
  const old=lastRoute;lastRoute=location.hash;
  cleanup();cleanup=()=>{};silentMedia(root);closeViewer();root.replaceChildren();
  const [id,query]=location.hash.slice(1).split('?');

  if(id==='bricks')brickScreen();
  else if(id==='home')facade();
  else if(id==='floor')map();
  else if(id==='anonymous')anonymousLetter();
  else if(Object.hasOwn(rooms,id))room(id);
  else if(Object.hasOwn(albums,id))album(id,new URLSearchParams(query));
  else intro();
  document.title=(root.querySelector('h1')?.textContent||'Зимнее реалити')+' · #SEKTA';
  if(old){root.querySelector('h1')?.focus({preventScroll:true});window.scrollTo(0,0);}
}
function snowfall(){
  const layer=ns('div','snowfall');layer.setAttribute('aria-hidden','true');
  for(let i=0;i<42;i++){
    const dot=ns('i');const n=i+1;
    dot.style.cssText='--left:'+((n*43.7)%100)+'%;--size:'+(1+n%3*.65)+'px;--alpha:'+(0.28+n%4*.13)+';--duration:'+(9+n%9)+'s;--delay:-'+((n*7.9)%19)+'s;--wind:'+((n%6-2)*14)+'px';
    layer.append(dot);
  }
  document.body.append(layer);
}
snowfall();
window.addEventListener('hashchange',render);
render();
