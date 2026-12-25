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
 $('#today').textContent=y+' 年 '+(m+1)+' 月';
 const cells=[...'日一二三四五六'].map(day=>'<b>'+day+'</b>');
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
  inner.hidden=!visible;btn.title=(visible?'收起':'展开')+name;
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
 $('#play').title=on||waiting?'暂停':'播放';$('#play').setAttribute('aria-label',$('#play').title);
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
 try{await music.play(song,offset)}catch{if(id===request){waiting=false;sync();$('#status').textContent='请重试'}return}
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
 fmr:{"title":"Feel My Rhythm","head":"音乐碎片 · 手机 H5 原型","icon":"note","theme":"rose","art":"https://fmr-picture-preview.nutmegcarol32.chatgpt.site/room.png","copy":"进入画框里的花园，完成五个小游戏，解锁五段八音盒音频。","note":"非官方同人原型。PDF 为原始音乐宣发策划案。","play":"https://fmr-picture-preview.nutmegcarol32.chatgpt.site","pdf":"https://fmr-picture-preview.nutmegcarol32.chatgpt.site/music-fragment-plan.pdf"},
 'life-map':{title:'人生地图探索 ONLINE',head:'《地图探索编辑部》青年原创音乐企划',icon:'note',art:'life-map/cover.svg',theme:'lavender',copy:'如果迷茫是一个没有攻略的关卡呢？原企划拟邀不同背景的年轻音乐人，用各自的曲风记录「不知道下一步」的时刻，而不是提供一条标准路线。',build:'试玩里，你可以探索不同的人生路线、挑战四轨音游，最后生成一张写着自己故事的信号卡。',note:'个人概念与可玩原型，非已上线的音乐活动，不代表艺人参与或合作。'},
 game:{title:'第二意志 · 报岸',head:'游戏世界观与叙事设计',icon:'gamepad',pages:19,art:'game.webp',theme:'blue',
 copy:'临湾，2043 年。神经接入的第 317 天，林序迎来最后一个早班。如果角色记得你从未做过的事，谁在掌握这具身体？',
 note:'Demo 展示一个第一人称生活片段。完整设定稿还写了人机融合、阵营转变，以及玩家冷冻期间仍会演变的世界。',
 chapters:{1:'故事背景',6:'世界规则',9:'阵营划分',14:'玩法设计',17:'结局方向'}},
 red:{title:"Surfin' Boy企划",head:'Seven Days of Summer',icon:'note',pages:25,art:'red.jpg',theme:'rose',
 copy:'粉丝领养一只代表成员的夏日宠物。听歌、留下评论、完成小游戏，都可以为它攒下成长资源。七天后，粉丝可以用一张成长卡留住这段共同的夏日记忆。',
 build:'网页版原型已开放试玩：切换五只像素宠物与掌机，操控宠物走到坐垫旁坐下听歌。',
 note:'个人概念提案，非官方合作项目。企划插图由 AI 辅助生成。',
 chapters:{2:'策划摘要',6:'用户洞察',10:'视觉方案',12:'夏日主视觉',15:'产品机制',18:'效果评估',24:'风险与预算'}},
 exp:{title:'游戏经历及体验',head:'从玩家的角度看游戏设计',icon:'star',pages:4,art:'exp.webp',theme:'lavender',
 copy:'在 SUPERSTAR SMTOWN 里，我会为了一首歌的世界排名反复挑战。在《燕云十六声》里，我更在意探索的自由度。这份笔记记录了不同游戏吸引我留下来的原因。',
 chapters:{1:'游玩体验',3:'时长与成就'}},
 summer:{title:'燃夏',head:'短篇小说 · 李燃与陈见夏',icon:'book',pages:6,art:'summer-cover.jpg',theme:'rose',
 copy:'车灯扫过街边的积雪，手机震了一下。航班改签的消息把两个人从旧日回忆拉回眼前。十年前的那个冬天，他们还记得多少？',
 note:'完整 PDF · 6 页'},
 resume:{title:'毛雅瑄 · 个人简历',head:'教育背景',icon:'page',pages:1,theme:'rose',
 copy:'香港城市大学　中国语言文学硕士（2025.09 – 2026.10）<br>新疆大学　汉语言文学本科（2020.09 – 2024.06）'}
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
 body.innerHTML='<div class="contactpanel"><h3>你好，我是毛雅瑄 ♡</h3><p>欢迎和我交流！可以通过下面的方式联系我。</p><div class="row"><span>邮箱</span><a class="address" href="mailto:xmcjxhsmt@163.com">xmcjxhsmt@163.com</a></div><div class="row"><span>电话</span><a class="address" href="tel:+8614747941023">14747941023</a></div><a class="btn pink" href="https://github.com/myxmyx0110-web" target="_blank" rel="noopener noreferrer">访问我的 GitHub · @myxmyx0110-web</a></div>';
 paint('contact','rose compact','mail','联系我 · Contact');
}
function fill(key){
 const doc=docs[key];
 current=1;zoom=1;
 if(key==='fmr'){
  body.innerHTML='<div class="intro"><div class="art"><img src="'+doc.art+'" alt=""></div><div><strong>'+doc.head+'</strong><p>'+doc.copy+'</p><small>'+doc.note+'</small><div class="actions"><a class="btn pink" href="'+doc.play+'" target="_blank" rel="noopener noreferrer">试玩 Demo</a><a class="btn" href="'+doc.pdf+'" target="_blank" rel="noopener noreferrer">查看策划案 PDF</a></div></div></div>';
  paint(key,doc.theme,doc.icon,doc.title);return;
 }
 if(key==='life-map'){
  body.innerHTML='<div class="intro"><div class="art"><img src="'+doc.art+'" alt=""></div><div><strong>'+doc.head+'</strong><p>'+doc.copy+'</p><p><strong>'+doc.build+'</strong></p><small>'+doc.note+'</small><div class="actions"><a class="btn pink" href="life-map/" target="_blank" rel="noopener noreferrer">试玩 Demo</a><a class="btn" href="life-map/plan.pdf" target="_blank" rel="noopener noreferrer">查看企划 PPT（PDF）</a></div></div></div>';
  paint(key,doc.theme,doc.icon,doc.title);return;
 }
 if(key==='summer'){
  body.innerHTML='<article class="story"><h3>燃夏</h3><strong>18+ 成人内容提示</strong><p>本文含成人内容，仅适合年满 18 岁的读者。确认后可在新标签页打开完整 PDF。</p><div class="actions"><button class="btn" id="return" autofocus>返回作品集</button> <a class="btn pink" href="summer.pdf" target="_blank" rel="noopener noreferrer">我已满 18 岁，继续阅读</a></div></article>';
  paint(key,doc.theme,doc.icon,doc.title+' · 阅读提示');$('#return').onclick=closeDialog;return;
 }
 let actions='<a class="btn" href="'+key+'.pdf" target="_blank" rel="noopener">打开 PDF</a>';
 if(key==='game')actions='<a class="btn pink" target="_blank" rel="noopener noreferrer" href="'+demo+'">试玩 Demo</a>'+actions;
 if(key==='red')actions='<a class="btn pink" href="https://surfin-boy-pocket.nutmegcarol32.chatgpt.site/" target="_blank" rel="noopener noreferrer">试玩掌机</a>'+actions;
 if(key==='resume')actions+='<a class="btn pink" href="resume.pdf" download="毛雅瑄个人简历.pdf">下载简历</a>';
 const toc=doc.chapters?'<div class="chapter">'+Object.entries(doc.chapters).map(([page,name])=>'<button data-jump="'+page+'">'+name+'</button>').join('')+'</div>':'';
 const art=doc.art?'<div class="art"><img src="'+doc.art+'" alt=""></div>':'';
 body.innerHTML='<div class="intro '+(doc.art?'':'noart')+'">'+art+'<div><strong>'+doc.head+'</strong><p>'+doc.copy+'</p>'+(doc.build?'<p><strong>'+doc.build+'</strong></p>':'')+(doc.note?'<small>'+doc.note+'</small>':'')+toc+'<div class="actions">'+actions+'</div></div></div>';
 paint(key,doc.theme,doc.icon,doc.title);
 const paging=doc.pages>1;
 const options=Array.from({length:doc.pages},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+' / '+doc.pages+'</option>').join('');
 const buttons='<button data-step="-1">上一页</button><select aria-label="选择页码">'+options+'</select><button data-step="1">下一页</button>';
 body.insertAdjacentHTML('beforeend','<div class="reader">'+(paging?buttons:'')+'<button id="smaller" aria-label="缩小页面" title="缩小">－</button><button id="scale" title="恢复原始比例">100%</button><button id="bigger" aria-label="放大页面" title="放大">＋</button></div><div class="page"><img id="sheet" alt=""></div>'+(paging?'<div class="footnav"><button class="btn" data-step="-1">上一页</button><span id="indicator" aria-live="polite"></span><button class="btn" data-step="1">下一页</button></div>':''));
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
 $('#sheet').src=active+'-'+n+'.jpg';$('#sheet').alt=doc.title+' · 第 '+n+' 页';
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
 if(key==='photo'){body.innerHTML='<img src="yaxuan.jpg" alt="毛雅瑄的照片">';paint(key,'blue photo','heart','毛雅瑄 · Yaxuan');return}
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
