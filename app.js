'use strict';
const $=id=>document.getElementById(id);
let repos=window.NeuralCatalog.initial();
const ru=(navigator.language||'').toLowerCase().startsWith('ru');
const LANGUAGE_KEY='neural.language.v1';
let lang=ru?'ru':'en';
try{const saved=localStorage.getItem(LANGUAGE_KEY);if(saved==='ru'||saved==='en')lang=saved}catch{ /* Язык определяется автоматически. */ }
const i18n={
ru:{title:'Нейронная сеть разработчика',siteDescription:'Интерактивная трёхмерная нейронная сеть проектов разработчика Slipcast-dev.',soundOn:'Звук: ВКЛ',soundOff:'Звук: ВЫКЛ',soundWaiting:'Коснитесь экрана, чтобы запустить музыку.',projects:'ПРОЕКТОВ',catalog:'Проекты',sections:'Разделы',storage:'Хранилище',bookmarks:'Закладки',bookmarksSubtitle:'Полезные сервисы и инструменты',section:'РАЗДЕЛ',storagePlatform:'Google Диск',storageButton:'Литература',storageFiles:'Файлы',chatgptSubtitle:'Агенты и скиллы',chatgptDescription:'Готовые агенты, скиллы и системные промпты для Codex и ChatGPT — настроены под разработку, аудит кода и автоматизацию задач.',downloadAgents:'Скачать агенты',downloadSkills:'Скачать скиллы',downloads:'Скачивания',releases:'Релизы',storageDescription:'Общая база знаний на Google Диске: техническая литература, заметки, сборки и рабочие материалы в открытом доступе.',inDevelopment:'В разработке',back:'К списку проектов',repo:'Репозиторий',core:'Разработчик',author:'Александр',coreSub:'ЯДРО СЕТИ',profile:'ПРОФИЛЬ РАЗРАБОТЧИКА',developer:'Разработчик · Открытый код',stack:'Стек',stars:'Звёзды',updated:'Обновлено',latestRelease:'Последний релиз',noRelease:'Нет стабильных релизов',releaseUnknown:'Нет данных',unknownLanguage:'Язык не указан',noDescription:'Описание отсутствует.',demoRepository:'ДЕМО-РЕПОЗИТОРИЙ',forks:'Форки',open:'Открыть на GitHub',telegram:'Написать в Telegram',copy:'Копировать команду',copied:'Команда скопирована',copyManual:'Команда выделена. Скопируйте её вручную.',bio: [
    'Мои проекты обычно начинаются с фразы «опять это вручную». Из таких задач вырастают приложения, инструменты для разработки и автоматизация. Особенно люблю момент, когда длинная цепочка действий превращается в одну команду.',
    'ИИ-агентов я собираю как небольшую команду. У каждого своя работа: найти источники, проверить выводы, подготовить результат. Доступы, правила передачи задач и момент, когда нужно позвать человека, закладываю сразу.',
    'Для меня хорошая программа выдерживает передачу из рук в руки: другой человек может её запустить, понять результат и разобраться, если что-то пойдёт не по плану. Поэтому я вкладываюсь в ясный интерфейс, читаемый код и понятные способы исправить сбой.',
],code:'Клонирование',close:'Закрыть',reset:'Сбросить вид',search:'Поиск',searchPlaceholder:'Поиск: Swift, macOS, iOS, скиллы, переводчик...',searchEmpty:'Ничего не найдено',shareLink:'Ссылка',linkCopied:'Скопировано ✓',onboardingHint:'Вращайте сеть · Нажмите на любой узел · ⌘K поиск'},
en:{title:'Developer neural network',siteDescription:'Explore the interactive 3D neural network of projects by Slipcast-dev.',soundOn:'Sound: ON',soundOff:'Sound: OFF',soundWaiting:'Touch the screen to start the music.',projects:'PROJECTS',catalog:'Projects',sections:'Sections',storage:'Storage',bookmarks:'Bookmarks',bookmarksSubtitle:'Useful services & tools',section:'SECTION',storagePlatform:'Google Drive',storageButton:'Literature',storageFiles:'Files',chatgptSubtitle:'Agents & skills',chatgptDescription:'Ready-to-use agents, skills, and system prompts for Codex and ChatGPT — tuned for development, code audits, and task automation.',downloadAgents:'Download agents',downloadSkills:'Download skills',downloads:'Downloads',releases:'Releases',storageDescription:'A shared knowledge base on Google Drive: technical literature, notes, builds, and working materials in open access.',inDevelopment:'In development',back:'Back to projects',repo:'Repository',core:'Developer',author:'Alexander',coreSub:'NETWORK CORE',profile:'DEVELOPER PROFILE',developer:'Developer · Open source',stack:'Tech stack',stars:'Stars',updated:'Updated',latestRelease:'Latest release',noRelease:'No stable releases',releaseUnknown:'Unavailable',unknownLanguage:'Language unspecified',noDescription:'No description available.',demoRepository:'DEMO REPOSITORY',forks:'Forks',open:'Open on GitHub',telegram:'Message on Telegram',copy:'Copy command',copied:'Command copied',copyManual:'Command selected. Copy it manually.',bio: [
      'My projects usually start with the thought, “Here I go doing this manually again.” These problems turn into applications, developer tools, and automation. I especially enjoy the moment when a long sequence of actions becomes a single command.',
      'I build AI agents as a small team. Each has a distinct role: finding sources, checking conclusions, and preparing results. I define access permissions, task handoffs, and when to involve a human from the start.',
      'To me, quality software can be handed from one person to another: someone else can run it, understand the result, and troubleshoot when things go wrong. That is why I invest in clear interfaces, readable code, and understandable ways to recover from failures.',
],code:'Clone',close:'Close',reset:'Reset view',search:'Search',searchPlaceholder:'Search: Swift, macOS, iOS, skills, translator...',searchEmpty:'Nothing found',shareLink:'Link',linkCopied:'Copied ✓',onboardingHint:'Drag to orbit · Click any node · ⌘K search'}
};
const t=k=>i18n[lang][k];
const ambient=$('ambient');
const soundButton=$('sound');
let soundEnabled=true,playPending=null,audioBass=0;
const TRACK_BPM=110;
ambient.volume=.8;
function sampleAudioBass(){
 if(ambient.paused||!soundEnabled){
  audioBass*=.82;
  if(audioBass<.005)audioBass=0;
  return audioBass;
 }
 // Точная синхронизация с ударами саб-кика Deep Orbit Dub (110 BPM) по currentTime.
 // Работает одинаково надёжно в Safari, Chrome и на iOS без блокировок AudioContext.
 const t=ambient.currentTime||0;
 const beatPhase=(t*(TRACK_BPM/60))%1;
 const kick=Math.exp(-beatPhase*4.6);
 const subGroove=.15+.15*Math.sin(t*Math.PI*2*(TRACK_BPM/120));
 const target=Math.min(1,kick*.88+subGroove*.25);
 audioBass=target>audioBass?audioBass*.25+target*.75:audioBass*.78+target*.22;
 return audioBass;
}
function updateSoundButton(){
 const playing=!ambient.paused;
 $('sound-label').textContent=t(soundEnabled?'soundOn':'soundOff');
 soundButton.setAttribute('aria-pressed',String(soundEnabled));
 soundButton.dataset.playing=String(soundEnabled&&playing);
 soundButton.title=soundEnabled&&!playing?t('soundWaiting'):'';
}
function playAmbient(){
 if(!soundEnabled||document.hidden||!ambient.paused||playPending)return;
 try{
  const result=ambient.play();
  if(result&&typeof result.then==='function'){
   playPending=result;
   result.catch(()=>{}).finally(()=>{if(playPending===result)playPending=null;updateSoundButton()});
  }
 }catch{updateSoundButton()}
}
function unlockSound(event){
 if(event.target instanceof Element&&event.target.closest('#sound'))return;
 playAmbient();
}
for(const name of ['touchend','pointerup','click','keydown'])document.addEventListener(name,unlockSound,{capture:true,passive:true});
for(const name of ['playing','pause','ended','error'])ambient.addEventListener(name,updateSoundButton);
soundButton.addEventListener('click',()=>{
 if(soundEnabled&&!ambient.paused){soundEnabled=false;ambient.pause()}
 else{soundEnabled=true;playAmbient()}
 updateSoundButton();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)ambient.pause();else playAmbient()});
window.addEventListener('pageshow',playAmbient);

const graph=$('graph'),network=$('network'),signals=$('signals'),nodes=$('nodes');
const ctx=network.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const coarse=matchMedia('(pointer:coarse)');
const primary=[],decorations=[],links=[],routes=[];
const linkBatches=[],dustBatches=[];
const panel=$('panel');
const initialCamera={x:0,y:0,zoom:1,yaw:-.16,pitch:.12};
const camera={...initialCamera};
const orientation={cy:1,sy:0,cp:1,sp:0};
const view={width:0,height:0,dpr:1,scale:1,cx:0,cy:0,mobile:false};
let chosen=null,raf=null,dirty=true,resizePending=true,catalogOpen=false,fromCatalog=false,lastOrbitNow=0;
let cameraChangedAt=-Infinity,cameraDirty=false,lastPaintFast=false,nextReactorFrame=0,graphMoving=false;
const runningPulses=[],pulseElements=[];
const REACTOR_INTERVAL=1000/30;
const labels=new Map([[1428347734,'K530 Lighting'],[1428396071,'Koto']]);
// Именованные проекты сохраняют индивидуальные цвета после синхронизации каталога.
const projectStyles=new Map([
 [1428347734,{slot:0,color:'#6bd4fe',logo:'assets/repo-k530.png'}], // K530 Lighting
 [1428396071,{slot:1,color:'#ffdc63',radius:46,logo:'assets/repo-koto.png'}], // Koto
 [1435902203,{slot:2,color:'#71ec97',logo:'assets/repo-grizzly.png'}], // Grizzly
 [1439219299,{slot:3,color:'#ff6677',logo:'assets/repo-dragonmacros.png'}], // DragonMacros
 [1451826712,{slot:4,color:'#e4c4f4',logo:'assets/repo-vibewave.png'}], // VibeWave
 [1461694197,{slot:5,color:'#b48cfb',radius:46,logo:'assets/repo-mindnotes.png'}], // MindNotes
 [1479942732,{slot:6,color:'#dce2e7',logo:'assets/repo-hydra.png'}], // HYDRA
 [1490513068,{slot:7,color:'#c3f7b7',logo:'assets/repo-vetpassport.png'}], // VetPassport
 [1508975382,{slot:8,logo:'assets/repo-mytorrent.png'}], // MyTorrent
]);
// Поддерживаемые ОС для каждого приложения (точные значения + автоопределение для новых).
const projectPlatforms=new Map([
 [1428347734,['macOS']],
 [1428396071,['macOS']],
 [1435902203,['macOS','Windows','Linux']],
 [1439219299,['macOS']],
 [1451826712,['macOS']],
 [1461694197,['macOS','iOS']],
 [1479942732,['macOS']],
 [1490513068,['iOS']],
 [1508975382,['iOS']],
]);
function platformsFor(repo){
 if(!repo)return [];
 const preset=projectPlatforms.get(Number(repo.id));
 if(preset)return preset;
 const topics=new Set((repo.topics||[]).map(x=>x.toLowerCase()));
 const out=[];
 if(topics.has('macos')||topics.has('macos-app'))out.push('macOS');
 if(topics.has('ios')||topics.has('iphone')||topics.has('ipad')||topics.has('ipados'))out.push('iOS');
 if(topics.has('windows')||topics.has('windows-app'))out.push('Windows');
 if(topics.has('android')||topics.has('android-app'))out.push('Android');
 if(topics.has('linux'))out.push('Linux');
 return out;
}
let flyTarget=null;
function projectStyle(repo){return projectStyles.get(Number(repo?.id))}
function labelFor(repo){return labels.get(Number(repo.id))||repo.name}
// Постоянные разделы сайта хранятся отдельно от каталога GitHub. В будущем
// их карточки могут содержать собственные ссылки и данные.
const serviceDefinitions=[
 {id:'bookmarks',bendSlot:11,labelKey:'bookmarks',subtitleKey:'bookmarksSubtitle',bookmarks:[{title:'123apps',desc:{ru:'Онлайн-инструменты для аудио, видео и PDF',en:'Online tools for audio, video, and PDF'},url:'https://123apps.com/ru/'},{title:'macOSicons',desc:{ru:'Коллекция иконок для приложений macOS',en:'Community icon library for macOS apps'},url:'https://macosicons.com/#/'},{title:'OpenRouter',desc:{ru:'Единый API-шлюз к сотням AI-моделей',en:'Unified API gateway for hundreds of AI models'},url:'https://openrouter.ai/'},{title:'Repomix',desc:{ru:'Упаковка репозитория в один файл для LLM',en:'Pack a repository into a single AI-friendly file'},url:'https://repomix.com/ru/?format=markdown'},{title:'Homebrew',desc:{ru:'Пакетный менеджер и CLI-утилиты для macOS',en:'Package manager and CLI tools for macOS'},url:'https://brew.sh/ru/'},{title:'Hammerspoon',desc:{ru:'Мощная автоматизация macOS на Lua',en:'Powerful macOS automation with Lua'},url:'https://www.hammerspoon.org/'}],color:'#f6b94c',logo:'assets/bookmarks-mark.svg'},
 {id:'storage',bendSlot:8,labelKey:'storage',subtitleKey:'storagePlatform',descriptionKey:'storageDescription',buttonKey:'storageButton',url:'https://drive.google.com/drive/folders/1azdCqcm2XKQES92GidY0wUcgxyknrIlZ',extraLinks:[{labelKey:'storageFiles',url:'https://drive.google.com/drive/folders/1atdPpGMOsobooUNggstEbL22Xyr4HfYe'}],color:'#f5f7ff',logo:'assets/google-mark.svg'},
 {id:'chatgpt',bendSlot:10,name:'ChatGPT',subtitleKey:'chatgptSubtitle',descriptionKey:'chatgptDescription',releaseStats:{repo:'Slipcast-dev/Slipcast-dev.github.io',tag:'codex-packs'},actions:[{labelKey:'downloadAgents',asset:'codex-agents.zip',url:'https://github.com/Slipcast-dev/Slipcast-dev.github.io/releases/download/codex-packs/codex-agents.zip',icon:'↓'},{labelKey:'downloadSkills',asset:'codex-skills.zip',url:'https://github.com/Slipcast-dev/Slipcast-dev.github.io/releases/download/codex-packs/codex-skills.zip',icon:'↓'}],color:'#10a37f',logo:'assets/openai-mark.svg'},
 {id:'claude',bendSlot:9,name:'Claude',color:'#d97757',logo:'assets/claude-mark.svg'},
];
function serviceName(service){return service.labelKey?t(service.labelKey):service.name}
// Цвет воспроизводимо выбирается по ID, с проверкой всех уже занятых оттенков.
const fixedColors=[...projectStyles.values()].map(style=>style.color).filter(Boolean)
 .concat(serviceDefinitions.map(service=>service.color),'#66eff2');
function colorChannels(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
function generatedColor(seed,attempt){
 const h=(seed%360+attempt*137.507764)%360;
 const sat=.65+.24*((seed>>>8)%7/6),light=.46+.21*((((seed>>>16)+attempt)%7)/6);
 const c=(1-Math.abs(2*light-1))*sat,x=c*(1-Math.abs(h/60%2-1)),m=light-c/2;
 const palettes=[[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]];
 return '#'+palettes[Math.floor(h/60)].map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');
}
function assignRepoColors(list){
 const used=new Set(fixedColors),values=[...used].map(colorChannels),result=new Map();
 for(const repo of list.slice().sort((a,b)=>a.id-b.id)){
   const fixed=projectStyle(repo)?.color;
   if(fixed){result.set(repo.id,fixed);continue}
   const seed=Math.imul(repo.id,2654435761)>>>0;
   let color=null,best=-1;
   for(let attempt=0;attempt<128;attempt++){
     const candidate=generatedColor(seed,attempt);if(used.has(candidate))continue;
     const rgb=colorChannels(candidate);
     let distance=Infinity;
     for(const v of values)distance=Math.min(distance,(rgb[0]-v[0])**2+(rgb[1]-v[1])**2+(rgb[2]-v[2])**2);
     if(distance>best){best=distance;color=candidate}
     if(distance>=95**2)break;
   }
   // Даже при очень большом каталоге точное совпадение цвета исключено.
   if(!color){let n=seed&0xffffff;do{color='#'+(n++&0xffffff).toString(16).padStart(6,'0')}while(used.has(color))}
   used.add(color);values.push(colorChannels(color));result.set(repo.id,color);
 }
 return result;
}
let repoColors=assignRepoColors(repos);
const genericRepoLogo='assets/repo-generic.svg';
function repoLogo(repo){return projectStyle(repo)?.logo||(repo.icon?`${repo.icon}${repo.icon_version?'?v='+repo.icon_version:''}`:genericRepoLogo)}

function nodeLogo(src,cls){
 const logo=document.createElement('img');logo.className=cls;logo.src=src;logo.alt='';logo.draggable=false;logo.decoding='async';return logo;
}
const RESERVED_SLOTS=9;
// Известные репозитории всегда получают собственные координаты. Новые используют
// только свободные позиции за пределами зарезервированных слотов.
function repoSlot(repo,used){
 const fixed=projectStyle(repo)?.slot;
 if(fixed!==undefined){used.add(fixed);return fixed}
 let index=RESERVED_SLOTS;
 while(used.has(index))index++;
 used.add(index);return index;
}
const rgbPrefixes=new Map();
function rgba(hex,a){
 let prefix=rgbPrefixes.get(hex);
 if(!prefix){prefix='rgba('+parseInt(hex.slice(1,3),16)+','+parseInt(hex.slice(3,5),16)+','+parseInt(hex.slice(5,7),16)+',';rgbPrefixes.set(hex,prefix)}
 return prefix+a+')';
}
function random(seed){const n=Math.sin(seed*127.1+311.7)*43758.5453123;return n-Math.floor(n)}
function repoImage(repo,cls){
 const logo=nodeLogo(repoLogo(repo),cls);
 logo.addEventListener('error',()=>{if(!logo.src.endsWith(genericRepoLogo))logo.src=genericRepoLogo;else logo.remove()});
 return logo;
}
function setRepoIcon(node){
 const src=repoLogo(node.repo);if(node.logoSource===src)return;
 node.logoSource=src;node.logo?.remove();node.button.classList.remove('repo-logo-node');
 const logo=repoImage(node.repo,'service-icon repo-icon');node.logo=logo;
 const showLogo=()=>{if(node.logo===logo)node.button.classList.add('repo-logo-node')};
 logo.addEventListener('load',showLogo,{once:true});
 logo.addEventListener('error',()=>{if(node.logo===logo)node.button.classList.remove('repo-logo-node')});
 if(logo.complete&&logo.naturalWidth)showLogo();node.button.prepend(logo);
}
function makeNode(repo,index,service=null){
 const button=document.createElement('button');button.className='node'+(service?' service-node':repo?'':' core');button.type='button';
 const color=service?service.color:repo?repoColors.get(repo.id):'#edf5ff';
 if(service){button.dataset.service=service.id;button.append(nodeLogo(service.logo,'service-icon'))}
 const label=document.createElement('span');label.className='label';const name=document.createElement('strong'),meta=document.createElement('small');label.append(name,meta);button.append(label);
 const node={repo,service,index,color,button,label,name,meta,x:0,y:0};button.style.setProperty('--tone',color);
 if(repo)setRepoIcon(node);
 button.addEventListener('click',()=>select(node));nodes.append(button);primary.push(node);return node;
}
const core=makeNode(null,-1);
const initialSlots=new Set();
for(const repo of repos.slice().sort((a,b)=>a.id-b.id))makeNode(repo,repoSlot(repo,initialSlots));
primary.sort((a,b)=>a.index-b.index);
const serviceNodes=serviceDefinitions.map((service,index)=>makeNode(null,-2-index,service));

// При обновлении сохраняем расположение существующих узлов и добавляем только новые.
function replaceRepos(next){
 if(JSON.stringify(repos)===JSON.stringify(next))return;
 const structureChanged=next.length!==repos.length||next.some((repo,i)=>repo.id!==repos[i]?.id);
 if(structureChanged)repoColors=assignRepoColors(next);
 const previous=new Map(primary.filter(node=>node.repo).map(node=>[node.repo.id,node]));
 const used=new Set(next.map(repo=>previous.get(repo.id)?.index).filter(Number.isInteger));
 let sizeChanged=false,colorChanged=false,listChanged=structureChanged,cardChanged=false;
 const updated=next.map(repo=>{
  const existing=previous.get(repo.id);
  if(existing){
   const old=existing.repo;
   const labelChanged=old.name!==repo.name||old.language!==repo.language||old.stars!==repo.stars;
   if(old.stars!==repo.stars)sizeChanged=true;
   if(old.name!==repo.name||old.stars!==repo.stars)listChanged=true;
   if(chosen===existing&&JSON.stringify(old)!==JSON.stringify(repo))cardChanged=true;
   existing.repo=repo;previous.delete(repo.id);setRepoIcon(existing);
   const color=repoColors.get(repo.id);if(color!==existing.color){existing.color=color;existing.button.style.setProperty('--tone',color);colorChanged=true;listChanged=true;if(chosen===existing)cardChanged=true}
   if(labelChanged)updateNodeLabel(existing);
   return existing;
  }
  const node=makeNode(repo,repoSlot(repo,used));updateNodeLabel(node);
  if(!reduced.matches){node.button.classList.add('new-node');node.button.addEventListener('animationend',()=>node.button.classList.remove('new-node'),{once:true})}
  return node;
 });
 for(const node of previous.values()){
  if(chosen===node)close();
  node.button.remove();
 }
 primary.splice(1,primary.length-1,...updated.sort((a,b)=>a.index-b.index),...serviceNodes);
 repos=next;
 if(structureChanged)$('count').textContent=String(repos.length).padStart(2,'0');
 if(structureChanged||colorChanged)layout();
 if(cardChanged&&chosen){const content=$('content'),scroll=content.scrollTop;renderPanel(chosen);content.scrollTop=scroll}
 else if(catalogOpen&&listChanged)openCatalog(false);
 if(structureChanged||sizeChanged||colorChanged)invalidate();
}

function updateNodeLabel(node){
 node.name.textContent=node.service?serviceName(node.service):node.repo?labelFor(node.repo):t('core');
 node.meta.hidden=!node.repo;
 node.meta.textContent=node.repo?(node.repo.language||'GitHub')+'  ·  ★ '+node.repo.stars:'';
 node.button.setAttribute('aria-label',node.repo?node.repo.name:node.name.textContent);
}
function updateLabels(){
 document.documentElement.lang=lang;document.title=t('title')+' · Slipcast-dev';
 document.querySelector('meta[name=description]').content=t('siteDescription');
 document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t(e.dataset.i18n));
 $('language').textContent=lang==='ru'?'EN':'RU';$('language').ariaLabel=lang==='ru'?'English':'Русский';
 $('close').ariaLabel=t('close');updateSoundButton();
 if($('search-btn-label'))$('search-btn-label').textContent=t('search');
 if($('search-input'))$('search-input').placeholder=t('searchPlaceholder');
 if($('onboarding-hint'))$('onboarding-hint').textContent=t('onboardingHint');
 for(const node of primary)updateNodeLabel(node);
 $('count').textContent=String(repos.length).padStart(2,'0');if(chosen)renderPanel(chosen);else if(catalogOpen)openCatalog(false);
}
function layout(){
 const wide=view.width>640;view.mobile=!wide||coarse.matches;
 view.cx=view.width*.5;view.cy=wide?view.height*.45:view.height*.445;
 const reserved=wide?195:185;
 const space=Math.max(120,view.height-reserved);
 view.scale=wide?Math.min(view.width*.285,space*.53,330):Math.min(view.width*.36,space*.36,150);
 core.x=0;core.y=0;core.z=0;
 const sphereRepos=primary.filter(n=>n.repo);
 const sphereServices=primary.filter(n=>n.service);
 const golden=Math.PI*(3-Math.sqrt(5));
 const repoR=wide?.88:.78;
 sphereRepos.forEach((node,k)=>{
  const y=1-((k+.5)/Math.max(1,sphereRepos.length))*2;
  const rad=Math.sqrt(Math.max(0,1-y*y));
  const th=golden*k+.45;
  node.x=Math.cos(th)*rad*repoR;
  node.y=y*repoR*(wide?.78:.90);
  node.z=Math.sin(th)*rad*repoR;
  node.wing=false;
 });
 const wingX=wide?Math.min(1.62,(view.width*.41)/Math.max(120,view.scale)):.84;
 const wingMap=wide?{
  storage:[-wingX,-.34,.08],
  bookmarks:[-wingX,.34,-.04],
  claude:[wingX,-.34,-.04],
  chatgpt:[wingX,.34,.08]
 }:{
  storage:[-wingX,-1.44,.06],
  claude:[wingX,-1.44,.06],
  bookmarks:[-wingX,1.34,.06],
  chatgpt:[wingX,1.34,.06]
 };
 sphereServices.forEach((node,k)=>{
  const pos=wingMap[node.service.id]||[k%2?wingX:-wingX,k<2?-.34:.34,0];
  node.x=pos[0];node.y=pos[1];node.z=pos[2];
  node.wing=true;
 });
 decorations.length=0;links.length=0;routes.length=0;
 // Соединительные узлы образуют две доли, с ветвями и короткими перекрёстными связями.
 for(let i=1;i<primary.length;i++){
   const p=primary[i],slot=p.service?.bendSlot??p.index;
   const routeBend=(slot%2?-1:1)*Math.min(.42,.09+.027*(slot+1));
   routes.push({a:core,b:p,bend:routeBend,color:p.color});
   const branches=p.service?2:repos.length>30?2:repos.length>17?4:7;
   for(let j=0;j<branches;j++){
     const seed=p.index*100+j,angle=(j/branches)*Math.PI*2+random(seed+1)*.5,r=.09+random(seed+9)*.18;
     const d={x:p.x+Math.cos(angle)*r,y:p.y+Math.sin(angle)*r*(wide?.9:1.25),z:p.z+(random(seed+17)-.5)*.68,color:p.color,r:.6+random(seed+5)*1.4};
     decorations.push(d);links.push({a:p,b:d,bend:(random(seed+11)-.5)*.1,color:p.color});
     if(j>0&&j%2===0)links.push({a:decorations[decorations.length-2],b:d,bend:.04,color:p.color});
   }
 }
 const repoNodes=primary.filter(n=>n.repo);
 for(let i=0;i<repoNodes.length;i++){const a=repoNodes[i],b=repoNodes[(i+3)%repoNodes.length];links.push({a,b,bend:(i%2?-.14:.13),color:'#4b9cae'});}
 // Внутренние нейронные узлы заполняют обе доли и образуют распределённую сеть.
 for(const side of [-1,1]){
   const lobe=[];
   for(let i=0;i<(view.mobile?32:40);i++){
     const seed=side*1000+i+67,angle=random(seed)*Math.PI*2,r=Math.sqrt(random(seed+13));
     const d={x:side*(.52+Math.cos(angle)*r*.51),y:Math.sin(angle)*r*(wide?.72:1.18),z:(random(seed+29)-.5)*1.68*Math.sqrt(Math.max(.22,1-r*r)),color:'#4a9eb0',r:.65+random(seed+2)*.75};
     lobe.push(d);decorations.push(d);
     if(i%3===0){
       let near=null,distance=Infinity;
       for(let j=1;j<primary.length;j++){
         const p=primary[j];if(Math.sign(p.x||side)!==side)continue;
         const squared=(p.x-d.x)**2+(p.y-d.y)**2+(p.z-d.z)**2;
         if(squared<distance){near=p;distance=squared}
       }
       if(near)links.push({a:d,b:near,bend:.1,color:near.color});
     }
   }
   for(let i=0;i<lobe.length;i++){
     const d=lobe[i];const neighbors=lobe.slice(0,i).map(p=>({p,distance:Math.hypot(p.x-d.x,p.y-d.y,p.z-d.z)})).sort((a,b)=>a.distance-b.distance).slice(0,view.mobile?2:3);
     for(const neighbor of neighbors)if(neighbor.distance<.63)links.push({a:d,b:neighbor.p,bend:(i%2?.09:-.08),color:'#4a9eb0'});
   }
 }
 prepareGeometry();
 dirty=true;
}
// Перспективная камера вращается вокруг ядра, а координаты нейронов остаются неизменными.
function point(p,out={}){
 const z=p.z||0,{cy,sy,cp,sp}=orientation;
 let x,y,depth;
 if(p.wing){
   x=p.x+sy*(view.mobile?.03:.07);
   y=p.y+sp*(view.mobile?.02:.04);
   depth=z;
 }else{
   const depth0=-p.x*sy+z*cy;
   x=p.x*cy+z*sy;
   y=p.y*cp-depth0*sp;depth=p.y*sp+depth0*cp;
 }
 const perspective=3.45/(3.45-depth),scale=view.scale*camera.zoom*perspective;
 out.x=view.cx+camera.x+x*scale;out.y=view.cy+camera.y+y*scale;
 out.depth=depth;out.perspective=perspective;
 return out;
}
function controlPoint(a,b,bend){
 const pt={x:(a.x+b.x)/2-(b.y-a.y)*bend,y:(a.y+b.y)/2+(b.x-a.x)*bend,z:((a.z||0)+(b.z||0))/2+bend*.78};
 if(a.wing||b.wing)pt.wing=true;
 return pt;
}
function groupByColor(items,batches){
 const groups=new Map();batches.length=0;
 for(const item of items){
   if(!groups.has(item.color))groups.set(item.color,{color:item.color,items:[],depth:[[],[],[]]});
   groups.get(item.color).items.push(item);
 }
 batches.push(...groups.values());
}
// Координаты управляющих точек и цветовые группы зависят только от структуры сети.
function prepareGeometry(){
 for(const item of [...primary,...decorations])item.projected ||= {};
 for(const link of [...links,...routes]){
   link.control=controlPoint(link.a,link.b,link.bend);
   link.projected={a:link.a.projected,b:link.b.projected,c:{}};
 }
 for(const route of routes)route.filaments=[-.045,.045].map(offset=>({
   control:controlPoint(route.a,route.b,route.bend+offset),c:{}}));
 groupByColor(links,linkBatches);groupByColor(decorations,dustBatches);
}
function curve(link){point(link.control,link.projected.c);return link.projected}
function bucket(depth){return depth<-.22?0:depth>.30?2:1}
const cortexOutline=[
 [.10,-.88,.42,-.96,.60,-.75],[.84,-.77,1.04,-.58,1.03,-.34],
 [1.22,-.19,1.17,.10,1.02,.29],[1.06,.53,.82,.77,.55,.75],
 [.32,.93,.12,.74,.07,.54],[-.02,.30,.06,.11,.04,-.12],[.02,-.35,.06,-.56,.06,-.74]
];
const cortexGlow=document.createElement('canvas');
cortexGlow.width=cortexGlow.height=128;
{
 const c=cortexGlow.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'rgba(26,124,145,.075)');g.addColorStop(.5,'rgba(11,88,112,.035)');g.addColorStop(1,'rgba(11,88,112,0)');
 c.fillStyle=g;c.fillRect(0,0,128,128);
}
function drawCortex(fast){
 const vertical=view.mobile?1.43:1;
 const depths=fast?[-.75,0,.75]:[-.75,-.40,0,.40,.75];
 const anchors=[[.06,-.74],[.60,-.75],[1.03,-.34],[1.02,.29],[.55,.75],[.07,.54],[.04,-.12]];
 function shellPoint(side,depth,x,y){
   const scale=Math.sqrt(1-(depth/.96)**2);
   return point({x:side*(.52+(x-.52)*scale),y:y*vertical*scale,z:depth});
 }
 if(!fast)for(const side of [-1,1]){
   const glow=point({x:side*.46,y:0,z:0});
   const radius=view.scale*camera.zoom*.67*glow.perspective;
   ctx.drawImage(cortexGlow,glow.x-radius,glow.y-radius,radius*2,radius*2);
 }
 // Контуры одного типа собираются в общий путь, включая обе доли.
 for(const middle of [false,true]){
   ctx.beginPath();
   for(const side of [-1,1])for(const depth of depths){
     if((depth===0)!==middle)continue;
     const a=shellPoint(side,depth,.06,-.74);ctx.moveTo(a.x,a.y);
     for(const segment of cortexOutline){
       const b=shellPoint(side,depth,segment[0],segment[1]),c=shellPoint(side,depth,segment[2],segment[3]),d=shellPoint(side,depth,segment[4],segment[5]);
       ctx.bezierCurveTo(b.x,b.y,c.x,c.y,d.x,d.y);
     }
   }
   ctx.strokeStyle=middle?'rgba(65,157,172,.22)':'rgba(55,139,154,.15)';ctx.lineWidth=middle?1:.75;ctx.stroke();
 }
 ctx.beginPath();
 for(const side of [-1,1])for(const [x,y] of anchors){
   for(let i=0;i<depths.length;i++){const p=shellPoint(side,depths[i],x,y);if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y)}
 }
 ctx.strokeStyle='rgba(61,138,154,.11)';ctx.lineWidth=.65;ctx.stroke();
}
const centralReactor=new QuantumReactor($('reactor'));
function coreBaseSize(){return view.mobile?78:100}
function coreDiameter(){return Math.min(view.mobile?112:140,coreBaseSize()*Math.sqrt(camera.zoom))}
function appendCurve(c){ctx.moveTo(c.a.x,c.a.y);ctx.quadraticCurveTo(c.c.x,c.c.y,c.b.x,c.b.y)}
function stroke(c,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();appendCurve(c);ctx.stroke()}
function resize(){
 const width=graph.clientWidth,height=graph.clientHeight;if(!width||!height)return false;
 const mobile=width<=640||coarse.matches;
 // Постоянный буфер исключает перераспределение GPU-памяти на каждом жесте.
 // Подписи остаются DOM-элементами с нативной чёткостью экрана.
 const dpr=Math.min(devicePixelRatio||1,mobile?1.05:1.25,Math.sqrt(720000/(width*height)));
 if(view.width===width&&view.height===height&&view.dpr===dpr&&view.mobile===mobile)return true;
 view.width=width;view.height=height;view.dpr=dpr;
 // До следующего кадра Canvas не растягивается отдельно от DOM-узлов.
 network.style.width=width+'px';network.style.height=height+'px';
 const pixelWidth=Math.max(1,Math.round(width*dpr)),pixelHeight=Math.max(1,Math.round(height*dpr));
 if(network.width!==pixelWidth||network.height!==pixelHeight){network.width=pixelWidth;network.height=pixelHeight}
 ctx.setTransform(pixelWidth/width,0,0,pixelHeight/height,0,0);
 layout();return true;
}
function drawLinks(fast){
 // Одно общее полотно на цвет и глубину заменяет отдельный stroke для каждого синапса.
 for(const group of linkBatches){
   for(const row of group.depth)row.length=0;
   const stride=fast&&group.color==='#4a9eb0'?2:1;
   for(let j=0;j<group.items.length;j+=stride){
     const c=curve(group.items[j]);group.depth[fast?1:bucket((c.a.depth+c.b.depth)/2)].push(c);
   }
   for(let i=0;i<3;i++){
     if(!group.depth[i].length)continue;
     const depth=[-.46,.04,.55][i];
     ctx.strokeStyle=rgba(group.color,.22*(.62+.36*depth));ctx.lineWidth=.65+.20*depth;
     ctx.beginPath();for(const c of group.depth[i])appendCurve(c);ctx.stroke();
   }
 }
}
function drawRoutes(fast,now=0,canvasPulses=false){
 const lite=fast||view.mobile;
 for(let i=0;i<routes.length;i++){
   const route=routes[i],c=curve(route),depth=.83+.22*Math.max(-1,Math.min(1,c.b.depth)),scale=Math.sqrt(c.b.perspective);
   if(!lite)stroke(c,rgba(route.color,.045*depth),12*scale);
   stroke(c,rgba(route.color,.11*depth),6*scale);
   stroke(c,rgba(route.color,.25*depth),2.7*scale);
   stroke(c,rgba(route.color,.62*depth),1.15*scale);
   if(!lite){
     ctx.strokeStyle=rgba(route.color,.16*depth);ctx.lineWidth=.6;ctx.beginPath();
     for(const filament of route.filaments)appendCurve({a:c.a,b:c.b,c:point(filament.control,filament.c)});
     ctx.stroke();
   }
   if(canvasPulses){
     const phase=((now/4000)+(i*0.173))%1,u=1-phase;
     const px=u*u*c.a.x+2*u*phase*c.c.x+phase*phase*c.b.x;
     const py=u*u*c.a.y+2*u*phase*c.c.y+phase*phase*c.b.y;
     const pa=Math.sin(phase*Math.PI)*depth;
     if(pa>.04){
       ctx.fillStyle=rgba(route.color,.28*pa);ctx.beginPath();ctx.arc(px,py,5.2*scale,0,Math.PI*2);ctx.fill();
       ctx.fillStyle='rgba(240,252,255,'+(.88*pa).toFixed(2)+')';ctx.beginPath();ctx.arc(px,py,1.8*scale,0,Math.PI*2);ctx.fill();
     }
   }
 }
}
function appendDisc(x,y,r){ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,Math.PI*2)}
function drawDust(fast){
 for(const group of dustBatches){
   for(const row of group.depth)row.length=0;
   const muted=fast&&group.color==='#4a9eb0';
   for(let j=0;j<group.items.length;j+=muted?2:1){const item=group.items[j];group.depth[fast?1:bucket(item.projected.depth)].push(item)}
   for(let i=0;i<3;i++){
     const items=group.depth[i];if(!items.length)continue;
     const brightness=.68+.30*[-.46,.04,.55][i];
     if(!muted){
       ctx.fillStyle=rgba(group.color,.13*brightness);ctx.beginPath();
       for(const d of items){const p=d.projected;appendDisc(p.x,p.y,d.r*p.perspective*3.6)}ctx.fill();
     }
     ctx.fillStyle=rgba(group.color,.85*brightness);ctx.beginPath();
     for(const d of items){const p=d.projected;appendDisc(p.x,p.y,d.r*p.perspective)}ctx.fill();
   }
 }
 if(!fast){
   ctx.fillStyle='rgba(200,252,255,.57)';ctx.beginPath();
   for(const d of decorations){const p=d.projected;if(p.depth>.1){const r=d.r*p.perspective;appendDisc(p.x-r*.22,p.y-r*.22,r*.36)}}ctx.fill();
 }
}
function positionNodes(reactorSize){
 const projected=primary.slice().sort((a,b)=>a.projected.depth-b.projected.depth),zoom=Math.sqrt(camera.zoom);
 const mobileScale=view.mobile?.8:1;
 for(let i=0;i<projected.length;i++){
   const node=projected[i],p=node.projected,style=node.button.style;
   const base=node.service?46*mobileScale:node.repo?(projectStyle(node.repo)?.radius??(34+Math.log1p(node.repo.stars)*4))*mobileScale:coreBaseSize();
   const size=node===core?reactorSize:Math.max(25,Math.min(105,base*zoom*p.perspective));
   // Масштаб ядра выполняется композитором; текст компенсирует масштаб и сохраняет размер.
   const baseSize=Math.round(base),scale=size/baseSize;
   const transform='translate3d('+Math.round(p.x*10)/10+'px,'+Math.round(p.y*10)/10+'px,0) translate(-50%,-50%) scale('+scale.toFixed(3)+')';
   const labelTransform='translateX(-50%) scale('+(1/scale).toFixed(3)+')';
   const px=baseSize+'px',zIndex=String(i+2),opacity=String(Math.round((node===core?1:(.44+.56*Math.max(0,Math.min(1,.5+p.depth*.62))))*100)/100);
   if(node.screenTransform!==transform){style.transform=transform;node.screenTransform=transform}
   if(node.screenLabel!==labelTransform){node.label.style.transform=labelTransform;node.screenLabel=labelTransform}
   if(node.screenSize!==px){style.setProperty('--size',px);node.screenSize=px}
   if(node.screenDepth!==zIndex){style.zIndex=zIndex;node.screenDepth=zIndex}
   if(node.screenOpacity!==opacity){style.opacity=opacity;node.screenOpacity=opacity}
   if(!node.button.dataset.positioned)node.button.dataset.positioned='true';
 }
}
function paint(fast,now=performance.now(),canvasPulses=false){
 ctx.clearRect(0,0,view.width,view.height);
 orientation.cy=Math.cos(camera.yaw);orientation.sy=Math.sin(camera.yaw);orientation.cp=Math.cos(camera.pitch);orientation.sp=Math.sin(camera.pitch);
 for(const node of primary)point(node,node.projected);
 for(const d of decorations)point(d,d.projected);
 const lite=fast||(canvasPulses&&view.mobile);
 drawCortex(lite);drawLinks(lite);drawRoutes(fast,now,canvasPulses);drawDust(lite);
 const reactorSize=coreDiameter();
 centralReactor.setAudioLevel(sampleAudioBass());
 centralReactor.setView(core.projected,reactorSize,orientation,view.mobile,fast,now);
 positionNodes(reactorSize);
 dirty=false;lastPaintFast=fast;
 if(!graph.dataset.ready)graph.dataset.ready='true';
}
// Путь взят из той же проекции, что и связь. Композитор анимирует только
// небольшие спрайты; ежекратной перерисовки полноэкранного Canvas больше нет.
function stopPulses(){
 if(signals.hidden)return;
 for(const animation of runningPulses)animation.cancel();
 runningPulses.length=0;signals.hidden=true;
}
function startPulses(){
 stopPulses();
 const count=Math.min(routes.length,view.mobile?14:24);
 if(!count)return;
 while(pulseElements.length>count)pulseElements.pop().remove();
 const fragment=document.createDocumentFragment(),entries=[];
 const duration=4000;
 for(let i=0;i<count;i++){
   const route=routes[i],c=route.projected;
   let pulse=pulseElements[i];
   if(!pulse){pulse=element('span',null,'route-pulse');pulseElements.push(pulse);fragment.append(pulse)}
   pulse.style.setProperty('--pulse-color',route.color);
   const frames=[];
   for(let j=0;j<=24;j++){
     const phase=j/24,u=1-phase;
     const x=u*u*c.a.x+2*u*phase*c.c.x+phase*phase*c.b.x;
     const y=u*u*c.a.y+2*u*phase*c.c.y+phase*phase*c.b.y;
     frames.push({offset:phase,transform:'translate3d('+(x-8).toFixed(2)+'px,'+(y-8).toFixed(2)+'px,0)',opacity:Math.sin(phase*Math.PI)*.9});
   }
   entries.push({pulse,frames});
 }
 signals.append(fragment);signals.hidden=false;
 const now=performance.now();
 for(let i=0;i<entries.length;i++){
   const {pulse,frames}=entries[i];
   // Для старого браузера без Web Animations сохраняем светящуюся точку.
   if(typeof pulse.animate==='function'){
     runningPulses.push(pulse.animate(frames,{duration,iterations:Infinity,delay:-((now/duration+i*.161)%1)*duration}));
   }else{
     pulse.style.transform=frames[12].transform;pulse.style.opacity=String(frames[12].opacity);
   }
 }
}
function frame(now){
 raf=null;if(document.hidden)return;
 if(resizePending){resizePending=false;if(!resize())return}
 if(!view.width||!view.height)return;
 if(flyTarget){
   const dy=((flyTarget.yaw-camera.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;
   const dp=flyTarget.pitch-camera.pitch;
   camera.yaw=(camera.yaw+dy*.18)%(Math.PI*2);
   camera.pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,camera.pitch+dp*.18));
   dirty=true;cameraDirty=true;
   if(Math.abs(dy)<.008&&Math.abs(dp)<.008){camera.yaw=flyTarget.yaw;camera.pitch=flyTarget.pitch;flyTarget=null}
 }
 const searchOpen=!!(searchModal&&!searchModal.hidden);
 const idleSpin=!reduced.matches&&panel.hidden&&!searchOpen&&!flyTarget&&!chosen&&!pointers.size&&now-cameraChangedAt>900;
 if(idleSpin){
   const dt=lastOrbitNow?Math.min(.05,(now-lastOrbitNow)/1000):0;
   lastOrbitNow=now;
   if(dt>0){camera.yaw=(camera.yaw+dt*.11)%(Math.PI*2);dirty=true}
 }else{lastOrbitNow=now}
 const moving=cameraDirty||now-cameraChangedAt<110;
 if(graphMoving!==moving){graphMoving=moving;graph.classList.toggle('moving',moving)}
 const repaint=dirty||(lastPaintFast&&!moving);
 if(repaint)paint(moving,now,idleSpin);
 cameraDirty=false;
 const animate=!reduced.matches&&panel.hidden&&!searchOpen;
 if(animate&&!moving){
   if(idleSpin){
     if(!signals.hidden)stopPulses();
   }else{
     if(repaint||signals.hidden)startPulses();
     // Привязка к времени кадров дисплея убирает джиттер таймера 30 мс.
     if(now>=nextReactorFrame-1){
       centralReactor.setAudioLevel(sampleAudioBass());
       centralReactor.animate(now);
       if(!nextReactorFrame)nextReactorFrame=now+REACTOR_INTERVAL;
       else nextReactorFrame+=Math.max(1,Math.floor((now-nextReactorFrame)/REACTOR_INTERVAL)+1)*REACTOR_INTERVAL;
     }
   }
 }else{
   if(!signals.hidden)stopPulses();
   if(nextReactorFrame){centralReactor.pause();nextReactorFrame=0}
 }
 if(lastPaintFast||moving||animate)requestFrame();
}
function requestFrame(){if(raf===null&&!document.hidden)raf=requestAnimationFrame(frame)}
function invalidate(){dirty=true;requestFrame()}
function cameraMoved(){cameraChangedAt=performance.now();cameraDirty=true;invalidate()}
function queueResize(){resizePending=true;requestFrame()}
function element(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}
function link(text,url,secondary=false){const a=element('a',text,secondary?'out secondary':'out');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.append(element('span','↗'));return a}
function renderPanel(node){
 $('panel').style.setProperty('--panel-tone',node.color);
 const servicePlaceholder=!!(node.service&&!node.service.url&&!node.service.actions&&!node.service.bookmarks);
 const serviceCompact=!!(node.service&&node.service.url);
 const serviceActions=!!(node.service&&(node.service.actions||node.service.bookmarks));
 $('panel').classList.toggle('service-panel',servicePlaceholder);
 $('panel').classList.toggle('storage-panel',serviceCompact);
 $('panel').classList.toggle('actions-panel',serviceActions);
 $('panel').classList.toggle('developer-panel',!node.service&&!node.repo);
 const content=$('content');content.replaceChildren();const repo=node.repo;
 if(node.service){
   if(node.service.bookmarks){
     const heading=element('div',null,'repo-card-heading bookmarks-heading');
     heading.append(element('h2',serviceName(node.service)),nodeLogo(node.service.logo,'repo-card-icon'));
     content.append(heading);
     if(node.service.subtitleKey)content.append(element('div',t(node.service.subtitleKey),'subtitle'));
     const list=element('div',null,'bookmarks-list');
     for(const item of node.service.bookmarks){
       const a=element('a',null,'bookmark-item');
       a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';
       const info=element('div',null,'bookmark-info');
       info.append(element('strong',item.title),element('small',item.desc[lang]||item.desc.en));
       a.append(info,element('span','↗','bookmark-arrow'));
       list.append(a);
     }
     content.append(list);
   }else if(node.service.actions){
     const head=element('div',null,'service-compact-head');
     head.append(nodeLogo(node.service.logo,'service-compact-logo'),element('h2',serviceName(node.service)));
     const list=element('div',null,'service-action-list');
     const assetBadges=new Map();
     function updateReleaseStatsUI(data){
       for(const [name,el] of assetBadges){
         if(typeof data.assets?.[name]==='number')el.textContent=String(data.assets[name]);
       }
     }
     const dlSvg='<svg class="metric-svg metric-svg-dl" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.2v7.6m0 0l-2.9-2.9M8 9.8l2.9-2.9M3 12.8h10"/></svg>';
     for(const action of node.service.actions){
       const label=t(action.labelKey);
       const cls='out'+(action.secondary?' secondary':'')+(action.separate?' service-action-sep':'')+(action.asset&&node.service.releaseStats?' service-dl-btn':'');
       const icon=action.icon||'↓';
       if(action.url){
         const a=element('a',null,cls);
         a.href=action.url;a.target='_blank';a.rel='noopener noreferrer';
         a.append(element('span',label,'service-action-label'));
         if(action.asset&&node.service.releaseStats){
           const cap=element('span',null,'service-btn-telemetry');
           const dlPart=element('span',null,'service-metric-cell');
           dlPart.innerHTML=dlSvg;
           const dlNum=element('span','0','service-metric-num');
           dlPart.append(dlNum);
           assetBadges.set(action.asset,dlNum);
           cap.append(dlPart);
           a.append(cap);
           a.addEventListener('click',()=>{
             const c=window.__releaseStatsCache?.[node.service.releaseStats.tag];
             if(c){c.assets[action.asset]=(c.assets[action.asset]||0)+1;updateReleaseStatsUI(c)}
           });
         }else{
           a.append(element('span',icon));
         }
         list.append(a);
       }else{
         const btn=element('button',label,cls);
         btn.type='button';
         btn.append(element('span',icon));
         list.append(btn);
       }
     }
     content.append(head);
     if(node.service.descriptionKey)content.append(element('p',t(node.service.descriptionKey),'service-compact-desc'));
     if(node.service.releaseStats){
       const rs=node.service.releaseStats;
       window.__releaseStatsCache=window.__releaseStatsCache||{};
       const cached=window.__releaseStatsCache[rs.tag];
       if(cached){updateReleaseStatsUI(cached)}
       else{
         fetch('https://api.github.com/repos/'+rs.repo+'/releases/tags/'+rs.tag,{headers:{Accept:'application/vnd.github+json'}})
           .then(r=>r.ok?r.json():null).catch(()=>null)
           .then(relData=>{
             const assets={};
             for(const a of (relData?.assets||[]))assets[a.name]=a.download_count||0;
             const data={assets};
             window.__releaseStatsCache[rs.tag]=data;
             updateReleaseStatsUI(data);
           });
       }
     }
     content.append(list);
   }else if(node.service.url){
     const heading=element('div',null,'repo-card-heading');
     heading.append(element('h2',serviceName(node.service)),nodeLogo(node.service.logo,'repo-card-icon'));
     content.append(heading);
     if(node.service.subtitleKey)content.append(element('div',t(node.service.subtitleKey),'subtitle'));
     if(node.service.descriptionKey)content.append(element('p',t(node.service.descriptionKey)));
     content.append(link(node.service.buttonKey?t(node.service.buttonKey):serviceName(node.service),node.service.url));
     for(const extra of node.service.extraLinks||[])content.append(link(t(extra.labelKey),extra.url));
   }else{
     const hero=element('div',null,'service-card-hero');
     hero.append(nodeLogo(node.service.logo,'service-card-logo'),element('h2',serviceName(node.service)),element('p',t('inDevelopment'),'service-card-status'));
     content.append(hero);
   }
 }else{
   content.append(element('div',repo?(repo.demo?t('demoRepository'):t('repo').toUpperCase()):t('profile'),'eyebrow'));
   if(repo){
     const heading=element('div',null,'repo-card-heading');
     heading.append(element('h2',repo.name),repoImage(repo,'repo-card-icon'));content.append(heading);
     content.append(element('div',repo.language||t('unknownLanguage'),'subtitle'));
     const platforms=platformsFor(repo);
     if(platforms.length){
       const pRow=element('div',null,'platform-badges');
       for(const os of platforms)pRow.append(element('span',os,'platform-badge'));
       content.append(pRow);
     }
   }else{
     const heading=element('div',null,'developer-card-heading');
     const identity=element('div',null,'developer-card-identity');
     identity.append(element('h2',t('author')),element('div',t('developer'),'subtitle'));
     const avatar=element('img',null,'developer-avatar');
     avatar.src='assets/developer-avatar.jpg';avatar.alt=t('author');
     avatar.width=64;avatar.height=64;avatar.decoding='async';
     heading.append(identity,avatar);content.append(heading);
   }
   if(repo){
     content.append(element('p',getRepoDescription(repo,lang)||t('noDescription')));
     const locale=lang==='ru'?'ru-RU':'en-US';
     const numberFormat=new Intl.NumberFormat(locale);
     const date=repo.updated;
     const updated=date?new Date(date):new Date(NaN);
     const stats=element('div',null,'stats');
     for(const [label,value] of [[t('stars'),numberFormat.format(repo.stars)],
       [t('forks'),numberFormat.format(repo.forks_count??repo.forks)],
       [t('updated'),Number.isNaN(updated.getTime())?'—':updated.toLocaleDateString(locale)],
       [t('latestRelease'),repo.release?.tag_name??t(repo.release===null?'noRelease':'releaseUnknown')]]){
       const field=element('div');field.append(element('small',label),element('strong',value));stats.append(field);
     }
     content.append(stats);
     const tags=element('div',null,'tags');
     for(const topic of repo.topics||[])tags.append(element('span',topic,'tag'));
     if(tags.childNodes.length)content.append(tags);
     const command=element('code','git clone '+(repo.clone||repo.url+'.git'),'code');
     const status=element('p',null,'copy-status');status.setAttribute('aria-live','polite');
     const copy=element('button',t('copy'),'control');copy.type='button';
     copy.addEventListener('click',async()=>{
       try{
         await navigator.clipboard.writeText(command.textContent);
         status.textContent=t('copied');
       }catch{
         if(!command.isConnected)return;
         const selection=window.getSelection(),range=document.createRange();
         range.selectNodeContents(command);selection.removeAllRanges();selection.addRange(range);
         status.textContent=t('copyManual');
       }
     });
     const actions=element('div',null,'repo-actions');
     actions.append(copy,link(t('open'),repo.url));
     content.append(element('div',t('code'),'section-title'),command,actions,status);
   }else{
     const totalStars=repos.reduce((s,r)=>s+(r.stars||0),0);
     const totalReleases=repos.filter(r=>r.release&&r.release.tag_name).length;
     const catalogDownloads=repos.reduce((s,r)=>s+(Number(r.release?.downloads)||0),0);
     const devStats=element('div',null,'dev-telemetry');
     const starIco='<svg class="dev-star-svg" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l1.9 3.85 4.25.62-3.08 3 .73 4.23L8 11.2l-3.8 2 .73-4.23-3.08-3 4.25-.62L8 1.5z"/></svg>';
     const dlIco='<svg class="dev-dl-svg" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.2v7.6m0 0l-2.9-2.9M8 9.8l2.9-2.9M3 12.8h10"/></svg>';
     let dlNumEl=null;
     const metricItems=[
       {k:t('projects'),v:String(repos.length).padStart(2,'0')},
       {k:t('releases'),v:String(totalReleases).padStart(2,'0')},
       {k:t('stars'),v:String(totalStars),ico:starIco},
       {k:t('downloads'),v:String(catalogDownloads+(window.__siteReleasesDownloads||0)),ico:dlIco,dl:true}
     ];
     for(const m of metricItems){
       const tile=element('div',null,'dev-stat-tile');
       tile.append(element('small',m.k));
       const val=element('strong',null,'dev-stat-val');
       if(m.ico){
         val.innerHTML=m.ico;
         const sp=element('span',m.v);
         if(m.dl)dlNumEl=sp;
         val.append(sp);
       }else{val.textContent=m.v}
       tile.append(val);
       devStats.append(tile);
     }
     if(dlNumEl&&typeof window.__siteReleasesDownloads!=='number'){
       fetch('https://api.github.com/repos/Slipcast-dev/Slipcast-dev.github.io/releases',{headers:{Accept:'application/vnd.github+json'}})
         .then(r=>r.ok?r.json():[]).catch(()=>[])
         .then(rels=>{
           let siteDl=0;
           for(const rel of (Array.isArray(rels)?rels:[]))for(const a of (rel.assets||[]))siteDl+=(Number(a.download_count)||0);
           window.__siteReleasesDownloads=siteDl;
           if(dlNumEl)dlNumEl.textContent=String(catalogDownloads+siteDl);
         });
     }
     const stackTitle=element('div',t('stack'),'section-title dev-section-title');
     const tags=element('div',null,'tags dev-tags');
     for(const name of ['JavaScript','Python','Swift','C++','HTML5 Canvas','Git']){
       const chip=element('span',null,'tag dev-chip');
       chip.append(element('i',null,'dev-chip-dot'),element('span',name));
       tags.append(chip);
     }
     const github=element('a',null,'repo-main dev-identity-card');
     github.href='https://github.com/Slipcast-dev';github.target='_blank';github.rel='noopener noreferrer';
     const identity=element('div');identity.append(element('small','GitHub'),element('strong','Slipcast-dev'));
     const ghMark=element('span',null,'dev-gh-mark');
     ghMark.innerHTML='<svg class="dev-gh-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.78 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.07.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>';
     github.append(identity,ghMark);
     const telegram=element('a',null,'out secondary dev-action-btn dev-action-tg');
     telegram.href='https://t.me/slipcast666';telegram.target='_blank';telegram.rel='noopener noreferrer';telegram.title='@slipcast666';
     const tgMark=element('span',null,'dev-gh-mark dev-tg-mark');
     tgMark.innerHTML='<svg class="dev-tg-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M21.93 4.66c.31-1.26-.46-1.76-1.29-1.45L2.76 10.1c-1.22.48-1.2 1.16-.22 1.46l4.57 1.42 10.6-6.69c.5-.31.96-.14.58.2l-8.59 7.75-.33 4.78c.48 0 .69-.22.96-.48l2.3-2.23 4.78 3.53c.88.49 1.51.24 1.73-.81l2.75-13.37z"/></svg>';
     telegram.append(element('span',t('telegram'),'dev-tg-label'),tgMark);
     const bio=element('div',null,'developer-bio dev-bio-after');
     for(const paragraph of t('bio'))bio.append(element('p',paragraph));
     content.append(devStats,stackTitle,tags,github,telegram,bio);
   }
 }
 if(fromCatalog){
   const back=element('button',t('back'),'control catalog-back');back.type='button';
   back.addEventListener('click',()=>openCatalog());content.append(back);
 }
}
// Отдельный слой перехватывает касания вне карточки, а прокрутка остаётся внутри неё.
function setPanelVisible(visible){
 $('panel-backdrop').hidden=!visible;
 $('panel').hidden=!visible;
 graph.inert=visible;
 document.querySelector('.topbar').inert=visible;
 document.querySelector('.bottom').inert=visible;
}
function nodeSlug(node){return node.service?node.service.id:node.repo?node.repo.name:'developer'}
function flyToNode(node){
 if(!node||node===core){flyTarget={yaw:initialCamera.yaw,pitch:initialCamera.pitch};requestFrame();return}
 if(node.wing)return;
 const rXZ=Math.hypot(node.x,node.z)||.001;
 flyTarget={yaw:-Math.atan2(node.x,node.z),pitch:Math.max(-.95,Math.min(.95,Math.atan2(node.y,rXZ)*.85))};
 requestFrame();
}
function updateShareButton(node){
 const btn=$('share-link');if(!btn)return;
 if(!node){btn.hidden=true;return}
 btn.hidden=false;btn.textContent=t('shareLink');btn.dataset.slug=nodeSlug(node);
}
function select(node,viaCatalog=false){
 dismissOnboardingHint();
 if(chosen)chosen.button.classList.remove('selected');
 chosen=node;catalogOpen=false;fromCatalog=viaCatalog;chosen.button.classList.add('selected');
 renderPanel(node);updateShareButton(node);
 try{history.replaceState(null,'','#'+encodeURIComponent(nodeSlug(node)))}catch{}
 setPanelVisible(true);$('content').scrollTop=0;$('close').focus({preventScroll:true});requestFrame();
 window.NeuralCatalog.watchRelease(node.repo?.id??null);
}
function openCatalog(focus=true){
 window.NeuralCatalog.watchRelease(null);
 $('panel').style.removeProperty('--panel-tone');
 $('panel').classList.remove('service-panel','storage-panel','actions-panel');updateShareButton(null);
 if(chosen)chosen.button.classList.remove('selected');chosen=null;catalogOpen=true;fromCatalog=false;
 const content=$('content'),scroll=focus?0:content.scrollTop;content.replaceChildren(element('h2',t('catalog')));
 function catalogList(items){
   const list=element('div',null,'catalog-list');
   for(const node of items){
     const button=element('button',null,'catalog-item');button.type='button';
     const dot=element('span',null,'catalog-dot');dot.style.setProperty('--tone',node.color);
     button.append(dot,element('strong',node.service?serviceName(node.service):node.repo.name),element('small',node.service?(node.service.subtitleKey?t(node.service.subtitleKey):t('inDevelopment')):'★ '+node.repo.stars));
     button.addEventListener('click',()=>select(node,true));list.append(button);
   }
   return list;
 }
 content.append(catalogList(primary.filter(node=>node.repo)),element('h3',t('sections'),'catalog-section'),catalogList(serviceNodes));
 setPanelVisible(true);content.scrollTop=scroll;
 if(focus)$('close').focus({preventScroll:true});requestFrame();
}
function close(){
 window.NeuralCatalog.watchRelease(null);
 const restore=catalogOpen||fromCatalog?$('catalog'):chosen?.button;
 if(chosen)chosen.button.classList.remove('selected');chosen=null;catalogOpen=false;fromCatalog=false;
 updateShareButton(null);try{if(location.hash)history.replaceState(null,'',location.pathname+location.search)}catch{}
 setPanelVisible(false);if(restore?.isConnected)restore.focus({preventScroll:true});else graph.focus({preventScroll:true});requestFrame();
}
$('close').addEventListener('click',close);$('panel-backdrop').addEventListener('click',close);$('catalog')?.addEventListener('click',()=>openCatalog());
$('language').addEventListener('click',()=>{lang=lang==='ru'?'en':'ru';try{localStorage.setItem(LANGUAGE_KEY,lang)}catch{/* Хранилище недоступно. */}if(chosen){const node=chosen,viaCatalog=fromCatalog;updateLabels();select(node,viaCatalog)}else updateLabels()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('panel').hidden)close()});
function zoom(factor,x=view.cx,y=view.cy){const old=camera.zoom;camera.zoom=Math.min(2.6,Math.max(.6,camera.zoom*factor));const ratio=camera.zoom/old;camera.x=x-view.cx-(x-view.cx-camera.x)*ratio;camera.y=y-view.cy-(y-view.cy-camera.y)*ratio;cameraMoved()}
function resetCamera(){Object.assign(camera,initialCamera);cameraChangedAt=-Infinity;cameraDirty=false;invalidate()}
graph.addEventListener('dblclick',e=>{if(!e.target.closest('.node'))resetCamera()});
graph.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0012),e.clientX,e.clientY)},{passive:false});
const pointers=new Map();
const nativeTouches=new Map();
const useTouchEvents='ontouchstart' in window||navigator.maxTouchPoints>0&&typeof window.TouchEvent==='function';
let blockClick=false;
let touchGesture=null,lastBlankTap=null;
function pair(){const [a,b]=pointers.values();return {distance:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
function rotate(dx,dy,sensitivity=.0075){
 flyTarget=null;dismissOnboardingHint();
 camera.yaw=(camera.yaw+dx*sensitivity)%(Math.PI*2);
 camera.pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,camera.pitch+dy*sensitivity));
 cameraMoved();
}
graph.addEventListener('pointerdown',e=>{
 if(e.button!==0||e.pointerType==='touch'&&useTouchEvents)return;
 if(!pointers.size)blockClick=false;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,dragging:false,pan:e.shiftKey});
 if(!e.target.closest('.node'))graph.setPointerCapture(e.pointerId);
 if(pointers.size>1){blockClick=true;graph.classList.add('dragging')}
});
graph.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'&&useTouchEvents)return;
 const p=pointers.get(e.pointerId);if(!p)return;const next={...p,x:e.clientX,y:e.clientY};
 if(pointers.size===1){
  if(!p.dragging&&Math.hypot(next.x-p.startX,next.y-p.startY)<5)return;
  if(!p.dragging){next.dragging=true;blockClick=true;graph.setPointerCapture(e.pointerId);graph.classList.add('dragging')}
  const dx=next.x-p.x,dy=next.y-p.y;pointers.set(e.pointerId,next);
  if(p.pan){camera.x+=dx;camera.y+=dy;cameraMoved()}else rotate(dx,dy,e.pointerType==='touch'?.0045:.0075);
  return;
 }
 blockClick=true;const before=pair();pointers.set(e.pointerId,next);const after=pair();
 camera.x+=after.x-before.x;camera.y+=after.y-before.y;zoom(after.distance/Math.max(1,before.distance),after.x,after.y);
});
function release(e){
 pointers.delete(e.pointerId);
 if(pointers.size===1){const p=pointers.values().next().value;p.startX=p.x;p.startY=p.y;p.dragging=true;}
 if(!pointers.size)graph.classList.remove('dragging');
}
graph.addEventListener('pointerup',release);graph.addEventListener('pointercancel',release);
graph.addEventListener('lostpointercapture',e=>{if(e.target===graph&&pointers.has(e.pointerId))release(e)});
graph.addEventListener('click',e=>{if(blockClick&&e.detail!==0){e.preventDefault();e.stopPropagation();blockClick=false}},true);
// iOS-путь отменяет прокрутку страницы и синтетический click до обработки жеста.
function touchTarget(x,y){
 const stack=[...primary].sort((a,b)=>Number(b.button.style.zIndex)-Number(a.button.style.zIndex));
 let nearest=null,distance=Infinity;
 for(const node of stack){
  const r=node.button.getBoundingClientRect(),label=node.name.getBoundingClientRect();
  const dx=x-(r.left+r.width/2),dy=y-(r.top+r.height/2),d=Math.hypot(dx,dy);
  if(d<=r.width/2||x>=label.left-3&&x<=label.right+3&&y>=label.top-3&&y<=label.bottom+3)return node;
  if(d<=Math.max(25,r.width/2+5)&&d<distance){nearest=node;distance=d}
 }
 return nearest;
}
function touchPair(){const [a,b]=nativeTouches.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
function clearTouch(){nativeTouches.clear();touchGesture=null;graph.classList.remove('dragging')}
if(useTouchEvents){
 const opts={passive:false};
 graph.addEventListener('touchstart',event=>{
   if(event.cancelable)event.preventDefault();
   for(const t of Array.from(event.changedTouches))nativeTouches.set(t.identifier,{x:t.clientX,y:t.clientY});
   if(nativeTouches.size===1){
     const [id,p]=nativeTouches.entries().next().value;
     touchGesture={id,x:p.x,y:p.y,startX:p.x,startY:p.y,target:touchTarget(p.x,p.y),dragged:false,pinch:null};
   }else if(nativeTouches.size>1){touchGesture={dragged:true,pinch:touchPair()};graph.classList.add('dragging')}
 },opts);
 graph.addEventListener('touchmove',event=>{
   if(event.cancelable)event.preventDefault();
   for(const t of Array.from(event.changedTouches))if(nativeTouches.has(t.identifier))nativeTouches.set(t.identifier,{x:t.clientX,y:t.clientY});
   const g=touchGesture;if(!g)return;
   if(nativeTouches.size>1){
     const distance=touchPair();if(g.pinch)zoom(distance/g.pinch);
     g.pinch=distance;g.dragged=true;return;
   }
   const p=nativeTouches.get(g.id);if(!p)return;
   if(!g.dragged&&Math.hypot(p.x-g.startX,p.y-g.startY)<10)return;
   g.dragged=true;graph.classList.add('dragging');rotate(p.x-g.x,p.y-g.y,.0045);g.x=p.x;g.y=p.y;
 },opts);
 graph.addEventListener('touchend',event=>{
   if(event.cancelable)event.preventDefault();
   const g=touchGesture;
   for(const t of Array.from(event.changedTouches)){
     if(g&&!g.dragged&&Math.hypot(t.clientX-g.startX,t.clientY-g.startY)>=10)g.dragged=true;
     nativeTouches.delete(t.identifier);
   }
   if(nativeTouches.size>1){touchGesture={dragged:true,pinch:touchPair()};return}
   if(nativeTouches.size===1){const [id,p]=nativeTouches.entries().next().value;touchGesture={id,x:p.x,y:p.y,startX:p.x,startY:p.y,target:null,dragged:true,pinch:null};return}
   clearTouch();
   if(g&&!g.dragged&&g.target){lastBlankTap=null;select(g.target)}
   else if(g&&!g.dragged){
     const now=performance.now();
     if(lastBlankTap&&now-lastBlankTap.time<320&&Math.hypot(g.startX-lastBlankTap.x,g.startY-lastBlankTap.y)<28){
       resetCamera();lastBlankTap=null;
     }else lastBlankTap={time:now,x:g.startX,y:g.startY};
   }else lastBlankTap=null;
 },opts);
 graph.addEventListener('touchcancel',event=>{if(event.cancelable)event.preventDefault();clearTouch()},opts);
}
window.addEventListener('blur',()=>{pointers.clear();clearTouch();blockClick=false});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pointers.clear();clearTouch();blockClick=false}});
graph.addEventListener('keydown',e=>{
 const step=26;switch(e.key){case 'ArrowLeft':rotate(-step,0);break;case 'ArrowRight':rotate(step,0);break;case 'ArrowUp':rotate(0,-step);break;case 'ArrowDown':rotate(0,step);break;case '+':case '=':zoom(1.18);break;case '-':zoom(1/1.18);break;case 'Home':resetCamera();break;default:return}e.preventDefault();
});
window.addEventListener('resize',queueResize);coarse.addEventListener('change',queueResize);
// Размер динамического viewport и контейнера может измениться без window.resize,
// особенно при первом входе через встроенный браузер или возвращении из истории.
if(typeof ResizeObserver==='function'){const graphObserver=new ResizeObserver(queueResize);graphObserver.observe(graph)}
window.visualViewport?.addEventListener('resize',queueResize);
window.addEventListener('pageshow',()=>{dirty=true;queueResize()});
document.addEventListener('visibilitychange',()=>{
 graph.classList.toggle('inactive',document.hidden);
 if(document.hidden){
   if(raf!==null){cancelAnimationFrame(raf);raf=null}
   stopPulses();centralReactor.pause();nextReactorFrame=0;
 }else{dirty=true;queueResize()}
});reduced.addEventListener('change',invalidate);

// Кнопка копирования прямой ссылки на открытую карточку.
$('share-link')?.addEventListener('click',async()=>{
 const btn=$('share-link'),slug=btn?.dataset.slug;if(!slug)return;
 const url=location.origin+location.pathname+'#'+encodeURIComponent(slug);
 try{await navigator.clipboard.writeText(url)}catch{}
 btn.textContent=t('linkCopied');
 setTimeout(()=>{if(btn.dataset.slug===slug)btn.textContent=t('shareLink')},1400);
});

// Подсказка для новых гостей (показывается один раз).
const HINT_KEY='neural.hint.v1';
let hintTimer=null;
function dismissOnboardingHint(){
 const el=$('onboarding-hint');if(!el||el.hidden)return;
 clearTimeout(hintTimer);el.classList.add('is-hidden');
 try{localStorage.setItem(HINT_KEY,'1')}catch{}
 setTimeout(()=>{el.hidden=true},750);
}
function initOnboardingHint(){
 const el=$('onboarding-hint');if(!el)return;
 let seen=false;try{seen=localStorage.getItem(HINT_KEY)==='1'}catch{}
 if(seen)return;
 el.textContent=t('onboardingHint');el.hidden=false;
 hintTimer=setTimeout(dismissOnboardingHint,4800);
}

// Быстрый поиск (Cmd+K / /) и перелёт камеры к узлу.
const searchModal=$('search-modal'),searchInput=$('search-input'),searchResults=$('search-results');
let searchMatches=[],searchActiveIdx=0;
function searchableNodes(){return primary.filter(n=>n!==core).concat([core])}
function renderSearch(query){
 if(!searchResults)return;
 const q=query.trim().toLowerCase();
 searchMatches=searchableNodes().filter(node=>{
   if(!q)return node!==core;
   const title=node.service?serviceName(node.service):node.repo?labelFor(node.repo)+' '+node.repo.name:t('core')+' '+t('author');
   const desc=node.service?(node.service.descriptionKey?t(node.service.descriptionKey):''):node.repo?(getRepoDescription(node.repo,lang)||''):t('developer');
   const extra=node.repo?[node.repo.language||'',...(node.repo.topics||[]),...platformsFor(node.repo)].join(' '):[node.service?.subtitleKey?t(node.service.subtitleKey):'',...(node.service?.bookmarks||[]).map(b=>b.title+' '+(b.desc[lang]||''))].join(' ');
   return (title+' '+desc+' '+extra).toLowerCase().includes(q);
 });
 searchActiveIdx=0;searchResults.replaceChildren();
 if(!searchMatches.length){searchResults.append(element('div',t('searchEmpty'),'search-empty'));return}
 searchMatches.forEach((node,idx)=>{
   const row=element('button',null,'search-row'+(idx===0?' active':''));row.type='button';
   const main=element('div',null,'search-row-main');
   const dot=element('span',null,'search-row-dot');dot.style.setProperty('--tone',node.color);
   const txt=element('div',null,'search-row-text');
   const name=node.service?serviceName(node.service):node.repo?labelFor(node.repo):t('core');
   const sub=node.service?(node.service.subtitleKey?t(node.service.subtitleKey):t('inDevelopment')):node.repo?[node.repo.language||'GitHub',...platformsFor(node.repo)].join(' · '):t('developer');
   txt.append(element('strong',name),element('small',sub));
   main.append(dot,txt);
   row.append(main,element('span','#'+nodeSlug(node),'search-row-hash'));
   row.addEventListener('click',()=>{closeSearch();flyToNode(node);select(node)});
   searchResults.append(row);
 });
}
function openSearch(){
 if(!searchModal)return;
 dismissOnboardingHint();
 if(!panel.hidden)close();
 searchModal.hidden=false;graph.classList.add('inactive');stopPulses();
 searchInput.value='';renderSearch('');
 setTimeout(()=>searchInput.focus(),20);
}
function closeSearch(){
 if(!searchModal||searchModal.hidden)return;
 searchModal.hidden=true;
 if(panel.hidden)graph.classList.remove('inactive');
 lastOrbitNow=0;requestFrame();
}
$('search-btn')?.addEventListener('click',openSearch);
searchModal?.addEventListener('click',e=>{if(e.target===searchModal)closeSearch()});
searchInput?.addEventListener('input',e=>renderSearch(e.target.value));
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();searchModal.hidden?openSearch():closeSearch();return}
 if(e.key==='/'&&searchModal.hidden&&panel.hidden&&!(document.activeElement&&['INPUT','TEXTAREA'].includes(document.activeElement.tagName))){e.preventDefault();openSearch();return}
 if(!searchModal.hidden){
   if(e.key==='Escape'){e.preventDefault();closeSearch()}
   else if(e.key==='ArrowDown'&&searchMatches.length){e.preventDefault();searchActiveIdx=(searchActiveIdx+1)%searchMatches.length;[...searchResults.children].forEach((r,i)=>r.classList.toggle('active',i===searchActiveIdx))}
   else if(e.key==='ArrowUp'&&searchMatches.length){e.preventDefault();searchActiveIdx=(searchActiveIdx-1+searchMatches.length)%searchMatches.length;[...searchResults.children].forEach((r,i)=>r.classList.toggle('active',i===searchActiveIdx))}
   else if(e.key==='Enter'&&searchMatches.length){e.preventDefault();const target=searchMatches[searchActiveIdx];closeSearch();if(target){flyToNode(target);select(target)}}
 }
});

// Открытие карточки по прямой ссылке (#hash).
function openFromHash(){
 const raw=decodeURIComponent(location.hash.replace(/^#/,'')).trim().toLowerCase();
 if(!raw)return;
 const match=primary.find(n=>nodeSlug(n).toLowerCase()===raw||(n.repo&&labelFor(n.repo).toLowerCase()===raw));
 if(match){flyToNode(match);select(match)}
}
window.addEventListener('hashchange',openFromHash);

updateLabels();queueResize();playAmbient();window.NeuralCatalog.start(replaceRepos);initOnboardingHint();setTimeout(openFromHash,180);
