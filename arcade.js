'use strict';
const $=s=>document.querySelector(s), screenCanvas=$('canvas'),ctx=screenCanvas.getContext('2d'),
 title=$('#title'),ink='#191932',lime='#bdff53',cream='#fff0bb';
const letters={R:[62,51,51,62,60,54,51],I:[3,3,3,3,3,3,3],K:[51,54,60,56,60,54,51],A:[30,51,51,63,51,51,51],D:[62,51,51,51,51,51,62],L:[48,48,48,48,48,48,63],S:[31,48,48,30,3,3,62],O:[30,51,51,51,51,51,30],N:[51,59,59,63,55,55,51]};
title.width=48;title.height=15;
['RIKARD','LARSSON'].forEach((word,row)=>{
 let x=0,c=title.getContext('2d');c.fillStyle=ink;
 for(let l of word){
 let w=l==='I'?2:6;
 letters[l].forEach((bits,y)=>{for(let j=0;j<w;j++)if(bits&(1<<(w-1-j)))c.fillRect(x+j,row*8+y,1,1)});
 x+=w+1;
 }
});
const names=['Software Factory','Grok Bot','Data Lab','Tool Shed'];
let W,H,floor,port,centers,cam=0,x=0,y=0,vy=0,face=1,target=null,enter=-1,walk=false,
 clock=0,prev=0,seed=1,scene,sky,dist,near=-1;
const keys=new Set(),visited=new Set(),dialog=$('dialog'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const signs=names.map((name,i)=>{
 const b=document.createElement('button');b.className='sign';b.dataset.page=i;
 $('#signs').append(b);return b;
});
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
let c=ctx;
function r(a,b,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(a),Math.floor(b),w,h)}
function oval(a,b,w,h,color){
 for(let j=-h;j<=h;j++){let v=Math.round(w*Math.sqrt(1-j*j/(h*h)));r(a-v,b+j,2*v+1,1,color)}
}
function grad(a,b,colors){
 let g=c.createLinearGradient(0,a,0,b);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function layer(width,draw){
 const el=document.createElement('canvas');el.width=width;el.height=H;c=el.getContext('2d');draw(width);c=ctx;return el
}
function resize(){
 let old=centers,ratio=innerWidth/innerHeight;port=ratio<=1;
 H=port?Math.max(345,Math.round(184/ratio)):Math.max(282,Math.round(465/ratio));W=Math.round(H*ratio);
 screenCanvas.width=W;screenCanvas.height=H;floor=Math.floor(H*(innerHeight<550?.80:.825));
 dist=Math.max(175,Math.round(W*.61));
 centers=names.map((_,i)=>Math.round(W*(port?.755:.798))+i*dist);
 x=old&&x>old[0]*.63?Math.max(9,centers[0]+(x-old[0])*dist/(old[1]-old[0])):W*(port?.29:.48);
 target=null;enter=-1;seed=58;
 sky=layer(W+dist+200,skyline);scene=layer(W+dist*4+100,street);
}
function skyline(width){
 const sea=floor-Math.floor(H*.091),horizon=sea-(port?14:22);
 r(0,0,width,H,grad(0,sea,['#f49397','#ffae8b','#ffd08c','#ffe59b']));
 let sx=Math.round(W*(port?.858:.618)),sy=Math.round(H*(port?.449:.405)),rad=Math.round(Math.min(W*.095,H*.117));
 let glow=c.createRadialGradient(sx,sy,rad*.8,sx,sy,rad*2.7);glow.addColorStop(0,'#fff78c99');glow.addColorStop(1,'#ffb16400');
 r(0,0,width,sea,glow);oval(sx,sy,rad,rad,'#fffbbe');
 for(let i=0;i<38;i++){
 let a=rand(width),b=rand(sea-24)+12;if(a<W*.51&&b<H*.53)continue;
 let col=b<sy?'#ffcd9b':'#ffe6a3';
 for(let j=0;j<12;j++){let offset=rand(65);r(a+offset,b-rand(3+Math.max(0,23-Math.abs(34-offset))*.45),rand(24)+6,2+rand(3),col)}
 r(a,b,rand(90)+12,2,col);r(a-10,b+4,30,1,col)
 }
 for(let i=0;i<3;i++){
 const col=['#f49a78','#cf7270','#805373'][i],base=sea-11+i*5;
 for(let a=-2;a<width;){
 const w=6+rand(17),b=base-4-rand(port?15:24);
 r(a,b,w,sea-b,col);r(a+2,b-2,w-4,2,col);r(a+3,b-4,2,4,col);
 if(rand(5)===1)for(let k=0;k<6;k++)r(a+k,b-k,w-2*k,1,col);
 if(i)for(let u=a+2;u<a+w-1;u+=4)for(let v=b+3;v<base;v+=5)r(u,v,2,2,rand(4)?'#f5907666':'#ffce87');
 a+=w+rand(4)
 }
 }
 function spire(a,b,col){
 r(a-6,b,13,sea-b,col);r(a-4,b-6,9,7,col);
 for(let j=0;j<19;j++){let t=Math.floor((18-j)/4);r(a-t,b-6-j,2*t+1,1,col)}
 r(a,b-31,1,12,col);r(a-1,b-30,3,1,col);
 for(let j=-3;j<=3;j+=3)r(a+j,b+2,1,4,cream)
 }
 spire(Math.round(W*.54),horizon-14,'#90506a');spire(Math.round(W*.958),horizon-21,'#744866');
 for(let a=W+45;a<width;a+=90)spire(a,horizon-rand(20),'#89536d');
 r(0,sea,width,floor-sea,grad(sea,floor,['#ffb479','#be737b','#63496a']));
 for(let j=0;j<width*2;j++){
 let a=rand(width),b=sea+rand(floor-sea);r(a,b,rand(13)+1,1,Math.abs(a-sx)<rand(rad)?cream:['#ffce88','#734567','#ff9674'][rand(3)])
 }
}
function cable(x1,y1,x2,y2,dip){
 for(let a=x1;a<x2;a++){let t=(a-x1)/(x2-x1);r(a,y1+(y2-y1)*t+4*dip*t*(1-t),1,1,ink)}
}
function street(width){
 const f=floor;
 for(let a=0;a<width;a+=32){
 r(a,f-14,2,14,ink);r(a,f-14,32,1,ink);r(a,f-8,32,1,'#493252');
 r(a,f-15,2,1,cream)
 }
 r(0,f,width,H-f,ink);
 for(let a=0;a<width;a+=24){
 r(a,f,23,3,'#e08365');r(a,f,23,1,'#ffe792');r(a,f+3,23,4,'#604263');
 r(a+2,f+4,2,1,'#a66464');r(a+5,f+8,15,2,'#382b4c')
 }
 for(let j=0;j<width;j++)r(rand(width),f+rand(14)+1,rand(6),1,'#17193155');
 function crate(a,b){
 r(a,b,16,16,ink);r(a+1,b+1,14,14,'#a45149');r(a+2,b+2,12,12,'#603149');
 for(let j=0;j<12;j++){r(a+2+j,b+2+j,1,2,'#ca714b');r(a+2+j,b+13-j,1,2,'#b96049')}
 r(a+1,b+1,14,1,'#ffbf6d')
 }
 function lamp(a){
 r(a,f-51,3,51,ink);r(a-1,f-8,5,8,ink);r(a-3,f-54,9,10,ink);r(a-2,f-53,7,7,cream);r(a,f-57,3,4,ink);r(a-4,f-55,11,2,ink)
 }
 if(W>235)lamp(9);if(W>235){crate(16,f-16);crate(32,f-16);crate(19,f-32);}
 cable(0,f-46,10,f-50,1);
 centers.forEach((a,i)=>{
 c.save();c.translate(a,f);
 let metal='#403756',light='#9b5861',trim='#d37556',accent=[lime,'#74f9ee','#ff82cb','#ffcd59'][i];
 if(!i){
 for(let j=0;j<2;j++){
 let k=29+j*14,h=87-j*13;
 r(k,-h,11,h,ink);r(k+1,-h,6,h,light);r(k+1,-h,2,h,trim);
 for(let z=6;z<33;z+=11){r(k+1,-h+z,9,5,metal);r(k+1,-h+z,5,5,'#ffb378')}
 r(k-1,-h,13,4,ink);r(k-1,-h,13,1,trim)
 }
 cable(52,-65,104,-55,12);cable(52,-68,104,-55,7);
 }else if(i===2){
 for(let j=0;j<5;j++){
 let height=8+j*5;
 r(j*11-27,-52-height,10,height,ink);r(j*11-25,-50-height,6,height-2,accent)
 }
 }else if(i===3){
 for(let j=0;j<22;j++){
 r(-42+j*2,-54-j,84-j*4,2,ink);r(-37+j*2,-54-j,Math.max(0,74-j*4),2,light)
 }
 r(-6,-65,12,10,ink);r(-3,-63,6,6,accent)
 }else{
 oval(0,-48,32,26,ink);oval(0,-48,30,24,metal);
 for(let j=0;j<3;j++)r(-23+j*20,-69+Math.abs(j-1)*6,6,40,light);
 }
 r(-39,-52,79,52,ink);r(-37,-49,74,49,metal);
 for(let j=0;j<9;j++)r(-36+j*8,-48,2,47,'#342943');
 for(let j of [-35,19]){
 r(j,-38,17,28,ink);
 for(let m=0;m<3;m++)for(let n=0;n<4;n++)r(j+2+m*5,-36+n*6,4,5,rand(3)?'#ffad5c':'#bc5a50');
 r(j,-9,16,2,light)
 }
 r(-43,-54,86,6,ink);r(-43,-54,86,1,'#ffb677');r(-42,-53,84,2,light);
 r(-40,-47,80,2,trim);
 r(-17,-39,34,39,ink);r(-15,-37,30,37,accent);r(-14,-36,28,36,ink);
 for(let j=0;j<6;j++)r(-13,-35+j*3,26,2,metal);
 r(-13,-18,26,1,accent);
 for(let j=-11;j<12;j+=5)r(j,-4,2,4,accent);
 for(let j=-39;j<39;j+=7)r(j,-43,3,2,accent);
 if(!i){
 r(-33,-70,24,16,ink);r(-32,-69,22,14,metal);
 for(let j=0;j<5;j++)r(-29,-67+j*2,16,1,ink);
 r(-42,-79,2,26,ink);r(-46,-73,10,1,ink);r(-44,-77,6,1,ink);
 }
 for(let j=0;j<2;j++){
 let k=41+7*j;r(k,-31+j*6,7,31-j*6,ink);r(k+1,-30+j*6,4,30-j*6,light);
 r(k+1,-30+j*6,1,30-j*6,'#ffac69');r(k-1,-12,9,3,ink)
 }
 crate(-54,-16);crate(34,-16);crate(50,-16);
 lamp(103);c.restore();
 });
}
function hero(a,b){
 c.save();c.translate(a,b);c.scale(face,1);
 let step=walk?Math.sin(clock*15):0;
 for(let side of [-1,1]){
 let k=side*4+Math.round(step*3),h=y>0?(side<0?-4:0):Math.round(Math.min(0,side*step*3));
 r(k-3,-9+h,7,9,ink);r(k-2,-8+h,4,5,'#464064');r(k-2,h-3,7,2,cream);
 }
 if(!reduced)c.translate(0,Math.round(Math.sin(clock*3)*.65));
 r(-8,-18,16,11,ink);r(-7,-17,13,9,lime);r(-8,-20,15,4,ink);r(-7,-19,12,4,'#7dc941');
 r(-9,-16,7,9,ink);r(-8,-16,5,6,lime);r(-7,-10,3,2,'#ffb363');
 r(5,-16,4,7,ink);r(5,-15,2,5,'#7cc63d');r(7,-11,2,2,'#ffba6f');
 r(-7,-29,16,12,ink);r(-5,-31,12,4,ink);r(-8,-27,4,7,ink);
 r(-2,-26,10,7,'#ffb571');r(0,-24,8,5,'#ffce87');r(5,-24,2,3,ink);
 r(-6,-29,12,3,'#713c42');r(-3,-30,6,2,'#aa5341');r(2,-28,8,3,ink);r(0,-27,3,3,ink);
 r(-6,-30,2,9,ink);r(-5,-32,8,2,ink);r(-8,-26,7,8,ink);r(-7,-25,5,6,lime);r(-6,-24,3,4,'#5e9850');
 c.restore()
}
function draw(now){
 let dt=Math.min(.04,(now-prev)/1000);prev=now;
 if(!dialog.open){
 clock+=dt;
 let dir=Number(keys.has('right'))-Number(keys.has('left'));
 if(target!==null){
 let d=target-x;
 if(Math.abs(d)<=Math.max(2,dt*Math.max(108,W*.54))){x=target;target=null;if(enter>=0)openPage(enter);enter=-1}
 else dir=Math.sign(d)
 }
 walk=dir!==0;
 if(dir)face=dir;
 x=Math.max(9,Math.min(centers[3]+50,x+dir*dt*(target!==null?Math.max(108,W*.54):95)));
 y=Math.max(0,y+vy*dt);vy=y?vy-375*dt:0;
 }
 cam=Math.round(Math.max(0,x-W*(port?.39:.48)));
 c.drawImage(sky,-Math.floor(cam*.23),0);
 let t=reduced?0:clock;
 for(let i=0;i<6;i++){
 let a=Math.round((W*.54+i*12+t*4)%(W+80)-cam*.31),b=Math.floor(H*(port?.492:.258)+Math.sin(i*8)*7);
 let h=Math.round(Math.sin(t*4+i));
 r(a,b,1,1,ink);r(a-2,b-1+h,2,1,ink);r(a+1,b-1+h,2,1,ink)
 }
 for(let i=0;i<16;i++){
 let n=(t*7+(i>>1)*5)%40;
 oval(centers[0]-cam+34+i%2*14+n*.65+Math.sin(i+n*.2)*2,floor-86+i%2*13-n,3+Math.floor(n/5),3+Math.floor(n/8),'#fff4c34d')
 }
 if(night){
 r(0,0,W,floor,grad(0,floor,['#101735','#3c287ddf','#78269788']));
 oval(Math.floor(W*.62),Math.floor(H*.4),17,17,cream);
 oval(Math.floor(W*.62)+6,Math.floor(H*.4)-4,15,15,'#443576');
 for(let i=0;i<70;i++){
 let a=(W+i*87-Math.floor(cam*.1))%W,b=(i*i*31)%Math.floor(H*.57);
 r(a,b,1,1,Math.sin(t*2+i)>.2?cream:'#ffffff55')
 }
 }
 c.drawImage(scene,-cam,0);
 if(visited.size===4&&!reduced){
 for(let j=0;j<3;j++){
 let phase=(t+j*.7)%2, a=(j+1)*W/4,b=H*(.24+j*.075);
 if(phase<1.3)for(let k=0;k<23;k++){
 let radius=phase*(22+k%3*12);
 r(a+radius*Math.cos(k*11),b+radius*Math.sin(k*11)+phase*phase*18,2,2,[lime,cream,'#f195ab'][j])
 }
 }
 }
 near=-1;
 centers.forEach((v,i)=>{
 let a=v-cam,b=floor-28;
 if(Math.abs(v-x)<23)near=i;
 if(i===1){r(a-9,b-35,18,10,ink);for(let z of [-5,3])r(a+z,b-32,3,3,'#74f9ee')}
 
 
 if(i===0)r(a-42,floor-80,2,2,t%1<.5?'#ff3e42':cream);
 let s=signs[i];s.hidden=a<15||a>W-15;
 if(!s.hidden){
 let margin=s.offsetWidth/2+6;
 s.style.left=Math.max(margin,Math.min(innerWidth-margin,a/W*innerWidth))+'px';
 s.style.top=(floor-(port?83:95))/H*100+'%';
 s.classList.toggle('active',near===i);
 }
 });
 const px=Math.round(x)-cam;
 oval(px,floor,10,1,ink);hero(px,floor-Math.round(y));
 $('#player').style.left=px/W*100+'%';$('#player').style.top=(floor-y-36)/H*100+'%';
 $('#player').hidden=near>=0||walk||y>0;
 $('#intro').style.transform='translateX('+(-cam/W*125)+'vw)';
 $('#intro').style.opacity=Math.max(0,1-cam/(W*.23));
 $('#intro').inert=cam>W*.22;
 requestAnimationFrame(draw)
}
let audio;
let night=false;
function toggleNight(){
 night=!night;
 document.body.classList.toggle('night',night);
 $('#night').textContent=night?'☀':'☾';
 $('#night').setAttribute('aria-pressed',night);
}
$('#night').onclick=toggleNight;
function beep(freq){
 if(!audio||!soundOn)return;
 let o=audio.createOscillator(),g=audio.createGain();o.type='square';o.frequency.value=freq;
 o.connect(g).connect(audio.destination);g.gain.value=.035;g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.19);o.start();o.stop(audio.currentTime+.2)
}
let soundOn=false;
$('#sound').onclick=e=>{
 audio??=new AudioContext();audio.resume();soundOn=!soundOn;
 e.currentTarget.setAttribute('aria-pressed',soundOn);
 $('#waves').setAttribute('d',soundOn?'M14 7Q18 11 14 15M17 4Q24 11 17 18':'M14 8l6 6m0-6-6 6');beep(660)
};
function stop(){keys.clear();target=null;enter=-1;walk=false}
function go(i){
 stop();if(dialog.open)dialog.close();
 if(reduced||Math.abs(x-centers[i])>W||Math.abs(x-centers[i])<2){x=centers[i];openPage(i)}
 else{target=centers[i];enter=i}
}
function move(k){
 if(document.activeElement.matches('button,a'))document.activeElement.blur();
 target=null;enter=-1;
 if(k==='up'){if(y===0){vy=151;beep(440)}}
 else keys.add(k)
}
const controls={ArrowRight:'right',ArrowLeft:'left',KeyA:'left',KeyD:'right',Space:'up',ArrowUp:'up',KeyW:'up'};
onkeydown=e=>{
 if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.code==='Space'&&document.activeElement.matches('button:focus-visible,a:focus-visible'))return;
 if(controls[e.code]){e.preventDefault();move(controls[e.code])}
 if(e.code==='KeyE'&&!e.repeat)openPage(near<0?'work':near)
};
onkeyup=e=>keys.delete(controls[e.code]);onblur=stop;
for(let el of document.querySelectorAll('#pad button')){
 el.onpointerdown=e=>{
  el.setPointerCapture(e.pointerId);
  move(el.id);
  if(el.id!=='up'){
   face=el.id==='left'?-1:1;
   x=Math.max(9,Math.min(centers[3]+50,x+face*5));
  }
 };
 el.onlostpointercapture=()=>keys.delete(el.id);
}
screenCanvas.onclick=e=>{
 let a=cam+e.clientX*W/innerWidth;
 let i=centers.findIndex(v=>Math.abs(a-v)<44&&e.clientY/innerHeight*H>floor-73);
 if(i>=0)go(i);else{stop();target=Math.max(9,Math.min(centers[3]+50,a))}
};
$('#home').onclick=()=>{stop();x=W*(port?.29:.48);face=1;y=vy=0};
$('#start').onclick=()=>go(0);
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
const contact='<a href="mailto:rikard.larsson@kolibrivision.se">Email Rikard ↗</a><a href="https://www.linkedin.com/in/kr-larsson/">LinkedIn ↗</a>';
const exhibits=[
 '<p>What if publishing a dashboard kicked off its own code review? My Qlik Automate workflow uses a webhook, Qlik Cloud APIs and Python to check each release. Failures become GitHub issues.</p><p>Try a sample release. The size limit here is 100 MB.</p><button data-test="0">Ship 82 MB</button><button data-test="1">Ship 140 MB</button><output aria-live="polite"></output><a href="posts/cicd-checks-qlik-automate.html">Read the implementation ↗</a>',
 '<p>I try to automate everything I possibly can. With Grok Bot, I’m exploring how much of the repetitive work around consulting I can hand off. My rule of thumb? Give each flow one job.</p><p>Pick a sample task to see how I’d split up the work. This is a simulation.</p><button data-task="0">Prep a meeting</button><button data-task="1">Research a prospect</button><button data-task="2">Review a PR</button><output aria-live="polite"></output>',
 '<p>10 million rows. 45 timed runs. Three ways to filter a Qlik table. Which one do you think finished first on average?</p><button data-guess="0">Match()</button><button data-guess="1">=</button><button data-guess="2">MixMatch()</button><output aria-live="polite"></output><a href="posts/match-vs-equals-benchmark.html">See my experiment ↗</a>',
 '<p>I got tired of making Qlik thumbnails by hand. So I built a browser tool that turns a logo into a reusable template for app and sheet covers. Your files stay on your machine.</p><a href="tools.html">Try the icon generator ↗</a>'
];
function update(){
 $('#track span').innerHTML=names.map((_,i)=>'<i class="'+(visited.has(i)?'on':'')+'"></i>').join('');
 $('#track b').textContent=visited.size+' / 4';
 signs.forEach((s,i)=>s.innerHTML='<b>'+(visited.has(i)?'✓':'0'+(i+1))+'</b>'+names[i]+' ↗')
}
function openPage(page){
 stop();beep(523);
 let head,body,label='QLIKARD / STOCKHOLM';
 if(typeof page==='number'){
 if(visited.size===3&&!visited.has(page)){
 $('#night').hidden=false;
 toggleNight()
 }
 visited.add(page);update();label='EXHIBIT 0'+(page+1)+' / 04';
 head=names[page];body=exhibits[page]+(night?' <p>★ Night mode unlocked. Use the sun in the header to bring back the sunset.</p>':'')+'<hr><button data-page="'+(page===3?'contact':page+1)+'">'+(page===3?'Get in touch':names[page+1])+' →</button><button data-page="work">Map</button>';
 }else if(page==='work'){
 head='Explore my work';body=names.map((n,i)=>'<button class="row" data-page="'+i+'"><span>0'+(i+1)+'　'+n+'</span>'+(visited.has(i)?'✓':'→')+'</button>').join('')+'<p>Walk with ← → or tap the street. Select a building or press E at its door.</p><button data-page="about">About Rikard</button><button data-page="resume">Résumé</button><a href="writing.html">Writing</a>';
 }else if(page==='about'){
 head='Rikard Larsson';body='<p>I’m a business intelligence consultant at <a style="all:revert" href="https://www.kolibrivision.se/">Kolibri Vision</a> in Stockholm. Online, I go by Qlikard.</p><p>I started out building Qlik dashboards and data models. These days I’m just as interested in the work around them. Can a dashboard flag its own problems? What can an AI agent take off my plate before a meeting?</p><p><strong>My toolkit</strong><br>Qlik Cloud, data modeling, Python, APIs, Qlik Automate and AI agents.</p><button data-page="work">Selected work</button><button data-page="resume">Résumé</button>'+contact;
 }else{
 if(page==='resume'){
 head='Rikard Larsson';
 body='<p><strong>Business intelligence consultant</strong><br>Kolibri Vision · Stockholm, Sweden</p><p>I build Qlik data models, dashboards and automation workflows. I also experiment with Grok Bot for research and meeting prep.</p><p><strong>Selected work</strong></p><p>Automated app reviews with Qlik Cloud APIs, Python and GitHub. Each failed check opens an issue for follow-up.</p><p>Benchmarked Qlik filters over 10 million rows and published all three results, including the 0.27-second spread.</p><p>Built an in-browser tool for creating consistent Qlik thumbnails without uploading a logo.</p>'+contact+'<button id="print">Print / Save PDF</button>';
 }else{
 head='Let’s talk.';body='<p>Have a stubborn data problem or a workflow you’d love to automate? Tell me what you’re doing by hand today.</p>'+contact;}
 }
 $('article').innerHTML='<div class="mono">'+label+'</div><h2 id="heading">'+head+'</h2>'+body;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;$('#close').focus()
}
document.addEventListener('click',e=>{
 let button=e.target.closest('button');if(!button)return;
 if(button.id==='print'){window.print();return}
 let {page,test,task,guess}=button.dataset;
 if(page!==undefined){if(isNaN(+page))openPage(page);else go(+page);return}
 let out=$('output');if(!out)return;
 if(test)out.textContent=+test?'Publish → Size check failed → GitHub issue preview: Reduce app by at least 40 MB.':'Publish → 82 MB is within budget → Size check passed. No issue needed.';
 if(task)out.textContent=['Calendar event → Gather notes from the last meeting → Draft an agenda for me to review.','Company website → Extract public facts with links → Draft three questions for me to verify.','Code changes → Check against acceptance criteria → Suggest tests. I decide what to merge.'][task];
 if(guess)out.textContent=(+guess?'Close! ':'You got it! ')+'Match() 8.13 s · = 8.33 s · MixMatch() 8.40 s. Just 0.27 s apart. I’d choose based on the matching rules I need.';
 beep(784)
});
update();resize();onresize=resize;requestAnimationFrame(draw);
