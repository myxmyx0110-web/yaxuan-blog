'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const pad=n=>String(n).padStart(2,'0');
function clock(){
 const now=new Date();
 $('#clock').textContent=now.getFullYear()+'.'+pad(now.getMonth()+1)+'.'+pad(now.getDate())+' '+pad(now.getHours())+':'+pad(now.getMinutes())+':'+pad(now.getSeconds());
}
clock();setInterval(clock,1000);
let month=new Date();month.setDate(1);
function calendar(){
 const y=month.getFullYear(),m=month.getMonth(),now=new Date();
 $('#today').textContent=new Intl.DateTimeFormat('en',{month:'long',year:'numeric'}).format(month);
 const cells=['Su','Mo','Tu','We','Th','Fr','Sa'].map(day=>'<b>'+day+'</b>');
 for(let i=0;i<month.getDay();i++)cells.push('<span></span>');
 for(let d=1;d<=new Date(y,m+1,0).getDate();d++){
  const current=now.getDate()===d&&now.getMonth()===m&&now.getFullYear()===y;
  cells.push('<span'+(current?' aria-current="date"':'')+'>'+d+'</span>');
 }
 $('.week').innerHTML=cells.join('');
}
calendar();
$('#lastmonth').onclick=()=>{month.setMonth(month.getMonth()-1);calendar()};
$('#nextmonth').onclick=()=>{month.setMonth(month.getMonth()+1);calendar()};
$('#today').onclick=()=>{month=new Date();month.setDate(1);calendar()};
$$('section.window').forEach(w=>{
 const btn=document.createElement('button'),inner=w.querySelector('.inside');
 const name=w.querySelector('h2').firstElementChild.nextSibling.textContent.trim();
 const show=visible=>{
  inner.hidden=!visible;btn.title=(visible?'Collapse ':'Expand ')+name;
  btn.setAttribute('aria-label',btn.title);btn.setAttribute('aria-expanded',visible);
 };
 btn.onclick=()=>show(inner.hidden);show(true);w.querySelector('.bar').append(btn);
});
const music=window.BlogMusic,seek=$('#seek');
let song=0,waiting=false,drag=false,request=0;
$('.levels').innerHTML=Array.from({length:15},(_,i)=>'<span style="--h:'+(22+(i*53)%72)+'%;--d:-'+((i*17)%49/35)+'s"></span>').join('');
function sync(){
 const on=music.playing;
 $('#player').classList.toggle('playing',on);
 $('#track').textContent=music.tracks[song];
 $('#status').textContent=waiting?'LOADING':on?'PLAYING':music.time?'PAUSED':'STANDBY';
 $('#play').title=on||waiting?'Pause':'Play';$('#play').setAttribute('aria-label',$('#play').title);
 $('#triangle').setAttribute('d',on||waiting?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3v18l15-9z');
}
function tick(){
 if(!drag){seek.max=music.duration;seek.value=music.time}
 const time=+seek.value;
 $('#elapsed').textContent=Math.floor(time/60)+':'+pad(Math.floor(time%60));
 seek.style.setProperty('--pct',time/music.duration*100+'%');
}
async function play(offset=0){
 const id=++request;waiting=true;sync();
 try{await music.play(song,offset)}catch{if(id===request){waiting=false;sync();$('#status').textContent='Try again'}return}
 if(id===request){waiting=false;sync();tick()}
}
$('#play').onclick=()=>{
 if(waiting||music.playing){++request;music.pause();waiting=false;sync()}else play(music.time);
};
$('#prev').onclick=()=>{song=(song+music.tracks.length-1)%music.tracks.length;play()};
$('#next').onclick=()=>{song=(song+1)%music.tracks.length;play()};
seek.oninput=()=>{drag=true;tick()};seek.onchange=()=>{drag=false;play(+seek.value)};seek.onpointercancel=()=>{drag=false};
sync();tick();setInterval(()=>{if(!document.hidden&&music.playing)tick()},200);
const demo='https://linwan-aftersound.nutmegcarol32.chatgpt.site';
const docs={
 fmr:{"title":"Feel My Rhythm","head":"Music fragments: a mobile H5 prototype","icon":"note","theme":"rose","art":"https://fmr-picture-preview.nutmegcarol32.chatgpt.site/room.png","copy":"Explore the garden inside the picture frame. Complete five minigames to unlock five music-box clips.","note":"Unofficial fan prototype. The PDF is the original campaign proposal, in Chinese.","play":"https://fmr-picture-preview.nutmegcarol32.chatgpt.site","pdf":"https://fmr-picture-preview.nutmegcarol32.chatgpt.site/music-fragment-plan.pdf"},
 'life-map':{title:'Life Map Exploration Online',head:'The Map Exploration Desk: original music concept',icon:'note',art:'life-map/cover.svg',theme:'lavender',copy:'What if being lost was a level without a walkthrough? The proposal imagines young musicians recording moments of uncertainty in their own styles, rather than prescribing a path.',build:'Playable prototype: explore different life routes, play four-lane rhythm stages and save your own Signal Card.',note:'Personal concept, not a released campaign or artist collaboration. The demo interface is in Chinese.'},
 game:{title:'Second Will: Signal Ashore',head:'Worldbuilding and narrative design',icon:'gamepad',pages:19,art:'game.webp',theme:'blue',
 copy:'Linwan, 2043. On day 317 after receiving a neural interface, Lin Xu starts her last early shift. If she remembers things you never did, who is in control of her body?',
 note:'The demo follows a short slice of life in first person. The original concept document is in Chinese.',
 chapters:{1:'Story setting',6:'Rules of the world',9:'Factions',14:'Game design',17:'Possible endings'}},
 red:{title:"Surfin’ Boy Concept",head:'Seven Days of Summer',icon:'note',pages:25,art:'red.jpg',theme:'rose',
 copy:'The proposal imagines fans adopting a pet inspired by a group member. Listening, commenting and playing minigames would help it grow. After seven days, fans could save a keepsake card.',
 build:'In the playable prototype, choose from five pixel pets and handheld designs, then guide your pet to the cushion and sit down to listen.',
 note:'Unofficial personal concept, not a partnership. The concept art was made with AI assistance. The proposal is in Chinese.',
 chapters:{2:'Concept summary',6:'Audience insights',10:'Visual direction',12:'Summer key art',15:'Product mechanics',18:'Evaluation plan',24:'Risks and budget'}},
 exp:{title:'Games I Play',head:'Game design from a player’s perspective',icon:'star',pages:4,art:'exp.webp',theme:'lavender',
 copy:'In SUPERSTAR SMTOWN, I replay a track to climb the global leaderboard. In Where Winds Meet, I care more about freedom to explore. These notes look at what keeps me playing different games.',
 chapters:{1:'Playing experience',3:'Playtime and achievements'}},
 summer:{title:'Burning Summer',head:'Short fiction · Li Ran and Chen Jianxia',icon:'book',pages:6,art:'summer-cover.jpg',theme:'rose',
 copy:'Headlights sweep over the snow as a phone buzzes. A flight change pulls two people back from their memories. How much of that winter ten years ago do they still remember?',
 note:'Complete PDF in Chinese · 6 pages'},
 resume:{title:'Yaxuan Mao · Résumé',head:'Education',icon:'page',pages:1,theme:'rose',
 copy:'City University of Hong Kong · MA in Chinese Language and Literature (Sep 2025–Oct 2026)<br>Xinjiang University · BA in Chinese Language and Literature (Sep 2020–Jun 2024)'}
};
const dialog=$('#viewer'),body=$('#modalBody'),title=$('#modalTitle');
let active='',current=1,zoom=1,launched=false;
function paint(key,theme,icon,label){
 dialog.className='window '+theme;
 title.innerHTML='<i data-icon="'+icon+'">'+pixelIcon(icon)+'</i>'+label;
 active=key;
 if(!dialog.open)dialog.showModal();
 title.focus({preventScroll:true});
 body.scrollTop=0;
}
function contact(){
 body.innerHTML='<div class="contactpanel"><h3>Hi, I’m Yaxuan Mao ♡</h3><p>I’d love to hear from you. Here’s how to reach me.</p><div class="row"><span>Email</span><a class="address" href="mailto:xmcjxhsmt@163.com">xmcjxhsmt@163.com</a></div><div class="row"><span>Phone</span><a class="address" href="tel:+8614747941023">14747941023</a></div><a class="btn pink" href="https://github.com/myxmyx0110-web" target="_blank" rel="noopener noreferrer">Visit my GitHub · @myxmyx0110-web</a></div>';
 paint('contact','rose compact','mail','Contact');
}
function fill(key){
 const doc=docs[key];
 current=1;zoom=1;
 if(key==='fmr'){
  body.innerHTML='<div class="intro"><div class="art"><img src="'+doc.art+'" alt=""></div><div><strong>'+doc.head+'</strong><p>'+doc.copy+'</p><small>'+doc.note+'</small><div class="actions"><a class="btn pink" href="'+doc.play+'" target="_blank" rel="noopener noreferrer">Play Demo</a><a class="btn" href="'+doc.pdf+'" target="_blank" rel="noopener noreferrer">View proposal (PDF, Chinese)</a></div></div></div>';
  paint(key,doc.theme,doc.icon,doc.title);return;
 }
 if(key==='life-map'){
  body.innerHTML='<div class="intro"><div class="art"><img src="'+doc.art+'" alt=""></div><div><strong>'+doc.head+'</strong><p>'+doc.copy+'</p><p><strong>'+doc.build+'</strong></p><small>'+doc.note+'</small><div class="actions"><a class="btn pink" href="life-map/" target="_blank" rel="noopener noreferrer">Play Demo</a><a class="btn" href="life-map/plan.pdf" target="_blank" rel="noopener noreferrer">View proposal slides (PDF, Chinese)</a></div></div></div>';
  paint(key,doc.theme,doc.icon,doc.title);return;
 }
 if(key==='summer'){
  body.innerHTML='<article class="story"><h3>Burning Summer</h3><strong>18+ mature content</strong><p>This story contains mature content and is intended for readers aged 18 and over. Confirm to open the original Chinese PDF in a new tab.</p><div class="actions"><button class="btn" id="return" autofocus>Back to works</button> <a class="btn pink" href="summer.pdf" target="_blank" rel="noopener noreferrer">I’m 18 or older. Continue reading</a></div></article>';
  paint(key,doc.theme,doc.icon,doc.title+' · Content notice');$('#return').onclick=closeDialog;return;
 }
 let actions='<a class="btn" href="'+key+'.pdf" target="_blank" rel="noopener">Open original PDF (Chinese)</a>';
 if(key==='game')actions='<a class="btn pink" target="_blank" rel="noopener noreferrer" href="'+demo+'">Play demo</a>'+actions;
 if(key==='red')actions='<a class="btn pink" href="https://surfin-boy-pocket.nutmegcarol32.chatgpt.site/" target="_blank" rel="noopener noreferrer">Play handheld demo</a>'+actions;
 if(key==='resume')actions+='<a class="btn pink" href="resume.pdf" download="Yaxuan-Mao-Resume-ZH.pdf">Download résumé (Chinese)</a>';
 const toc=doc.chapters?'<div class="chapter">'+Object.entries(doc.chapters).map(([page,name])=>'<button data-jump="'+page+'">'+name+'</button>').join('')+'</div>':'';
 const art=doc.art?'<div class="art"><img src="'+doc.art+'" alt=""></div>':'';
 body.innerHTML='<div class="intro '+(doc.art?'':'noart')+'">'+art+'<div><strong>'+doc.head+'</strong><p>'+doc.copy+'</p>'+(doc.build?'<p><strong>'+doc.build+'</strong></p>':'')+(doc.note?'<small>'+doc.note+'</small>':'')+toc+'<div class="actions">'+actions+'</div></div></div>';
 paint(key,doc.theme,doc.icon,doc.title);
 const paging=doc.pages>1;
 const options=Array.from({length:doc.pages},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+' / '+doc.pages+'</option>').join('');
 const buttons='<button data-step="-1">Previous page</button><select aria-label="Select page">'+options+'</select><button data-step="1">Next page</button>';
 body.insertAdjacentHTML('beforeend','<div class="reader">'+(paging?buttons:'')+'<button id="smaller" aria-label="Zoom out" title="Zoom out">－</button><button id="scale" title="Reset zoom">100%</button><button id="bigger" aria-label="Zoom in" title="Zoom in">＋</button></div><div class="page"><img id="sheet" alt=""></div>'+(paging?'<div class="footnav"><button class="btn" data-step="-1">Previous page</button><span id="indicator" aria-live="polite"></span><button class="btn" data-step="1">Next page</button></div>':''));
 $('#bigger').onclick=()=>rescale(zoom+.25);$('#smaller').onclick=()=>rescale(zoom-.25);$('#scale').onclick=()=>rescale(1);
 $$('[data-step]').forEach(el=>el.onclick=()=>turn(current+Number(el.dataset.step)));
 $$('[data-jump]').forEach(el=>el.onclick=()=>turn(Number(el.dataset.jump)));
 if(paging)$('.reader select').onchange=e=>turn(Number(e.target.value));
 turn(1,false);rescale(1);
}
function rescale(ratio){
 zoom=Math.max(1,Math.min(3,ratio));$('#sheet').style.width=zoom*100+'%';$('#scale').textContent=zoom*100+'%';
 $('#smaller').disabled=zoom<=1;$('#bigger').disabled=zoom>=3;
}
function turn(n,scroll=true){
 const doc=docs[active];
 if(!doc||n<1||n>doc.pages)return;
 current=n;
 $('#sheet').src=active+'-'+n+'.jpg';$('#sheet').alt=doc.title+' · Page '+n;
 $('.page').scrollLeft=0;
 if(doc.pages>1){
  $('.reader select').value=n;
  $('#indicator').textContent=n+' / '+doc.pages;
  $$('[data-step]').forEach(el=>el.disabled=el.dataset.step==='1'?n===doc.pages:n===1);
 }
 if(scroll)body.scrollTop=$('.intro').offsetHeight;
}
function closeDialog(){
 if(launched&&history.state?.popup){history.back()}
 else{history.replaceState(null,'',location.pathname+location.search);route()}
}
function route(){
 const key=location.hash.slice(1);
 const valid=Object.hasOwn(docs,key);
 const highlight=valid&&key!=='resume'?'works':key==='photo'?'home':key;
 $$('nav a').forEach(el=>{if(el.hash==='#'+(highlight||'home'))el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 if(valid){fill(key);return}
 if(key==='photo'){body.innerHTML='<img src="yaxuan.jpg" alt="Photo of Yaxuan Mao">';paint(key,'blue photo','heart','Yaxuan Mao');return}
 if(key==='contact'){contact();return}
 if(dialog.open){dialog.close();body.replaceChildren();active=''}
 if(key==='works'||key==='journal'){
  const btn=$('#'+key+' .bar button');
  if(btn.getAttribute('aria-expanded')==='false')btn.click();
 }
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const key=link.hash.slice(1);
 const popup=Object.hasOwn(docs,key)||key==='contact'||key==='photo';
 if(popup){
  e.preventDefault();launched=true;history.pushState({popup:true},'',link.hash);route();
 }else if(key==='works'||key==='journal'){
  const btn=$('#'+key+' .bar button');
  if(btn.getAttribute('aria-expanded')==='false')btn.click();
 }
});
window.addEventListener('hashchange',route);
dialog.addEventListener('cancel',e=>{e.preventDefault();closeDialog()});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog()}});
dialog.addEventListener('keydown',e=>{
 if(e.target.tagName==='SELECT'||!$('#sheet')||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(current+(e.key==='ArrowLeft'?-1:1))}
});
$('#close').onclick=closeDialog;
route();
