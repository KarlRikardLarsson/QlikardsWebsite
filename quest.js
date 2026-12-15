'use strict';
const $=q=>document.querySelector(q),scene=$('#scene'),ctx=scene.getContext('2d'),dialog=$('dialog');
const ink='#141e38',cream='#fff4c9',gold='#ffca44',mint='#bdff6a',reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const levels=[
 {city:'Karlstad',date:'2016',role:'Carpenter',org:'Skanska',task:'Build the bridge',reward:'Tool belt',shirt:'#ff8b27',sky:['#68c4f7','#ade8fc','#fff1be'],hills:['#72afb1','#41848a','#1c545e'],water:'#39a6c2',story:'I started on a building site in Karlstad. I was a carpenter at Skanska from June to October 2016. I still like finishing the day with something I can point to and say I built.'},
 {city:'Malta',date:'2017 – 2020',role:'Payment analyst',org:'Ferratum & Trustly',task:'Investigate payments',reward:'SQL scanner',shirt:'#28c3bd',sky:['#298ee5','#68dcff','#ffefbf'],hills:['#5cafd1','#de9c64','#945544'],water:'#08b9bc',story:'In Sliema, I worked in customer support at Ferratum and then joined Trustly as a Payment Agent. Four months later I became a Technical Payment Analyst. I used SQL to investigate payment issues and worked with banks, merchants and developers to resolve them.'},
 {city:'Luleå',date:'2020 – 2023',role:'Informatics student',org:'Luleå University of Technology',task:'Tune the classifier',reward:'Research kit',shirt:'#ef464e',sky:['#0d1947','#214883','#5de4cd'],hills:['#6594c8','#356699','#16365e'],water:'#83c8ed',story:'I studied Informatics and Digital Service Innovation at Luleå University of Technology. Gustav Jönelid and I explored how designers and engineers approach trustworthy AI for autonomous cars. I graduated in 2023.'},
 {city:'Jönköping',date:'2023 – 2026',role:'BI consultant',org:'Exsitec',task:'Connect the pipeline',reward:'Explorer of the Year',shirt:'#7278ec',sky:['#f19a87','#ffbd7f','#ffec99'],hills:['#c8796e','#93516b','#5e3a65'],water:'#b16c87',story:'At Exsitec, I built a one-click deployment tool that set up a Qlik Cloud ETL environment in under a minute. More than 20 customers used it. I also maintained and optimised reusable templates in an environment with 900+ apps processing hundreds of millions of rows per month. Exsitec named me Explorer of the Year.'},
 {city:'Bangkok',date:'2024',role:'Conference speaker',org:'IEEE IEEM',task:'Rehearse the talk',reward:'Speaker badge',shirt:'#f2f4ff',sky:['#312565','#a952a2','#ff995e'],hills:['#935185','#532f6b','#2d2457'],water:'#564093',story:'While working at Exsitec, I travelled to Bangkok to present our research at IEEE IEEM 2024. Our paper, “Bridging Perspectives: Enhancing Trustworthy AI Through Transparency, Reliability, and Safety”, brought a design and engineering question to an international audience.'},
 {city:'Stockholm',date:'2026 – NOW',role:'BI consultant',org:'Kolibri Vision',task:'Program the bot',reward:'Automation companion',shirt:mint,sky:['#14235d','#3866af','#f1989c'],hills:['#53589b','#303e72','#22294c'],water:'#304d94',story:'I joined Kolibri Vision in January 2026. My work spans BI and automation. In my own projects I experiment with AI agents and automate repetitive checks. When the tools change, I want the business definition and tests to survive the move.'}
];
const glyphs={C:[15,16,16,16,16,16,15],A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],G:[14,17,16,23,17,17,14],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],J:[31,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],Å:[14,17,17,31,17,17,17],Ö:[14,17,17,17,17,17,14]};
function title(){
 const cover=level===0&&speaking;
 $('main').classList.toggle('cover',cover);

 let word=cover?'RIKARDLARSSON':data.city.toUpperCase(),el=$('#type'),g=el.getContext('2d');
 el.width=word.length*14-3;el.height=19;if(cover){el.width=95;el.height=39}
 for(let [i,l] of [...word].entries()){
 let x=(cover&&i>=6?i-6:i)*14; if(cover&&i===6)g.translate(0,20);
 for(let k of [1,0]){
 g.fillStyle=k?'#17233b55':dark?cream:ink;
 glyphs[l].forEach((bits,j)=>{for(let m=0;m<5;m++)if(bits&(16>>m))g.fillRect(x+2*m,j*2+3+k*2,3,2)});
 if(l==='Ö'){g.fillRect(x+1,0,3,2);g.fillRect(x+7,0,3,2)}
 if(l==='Å'){g.fillRect(x+4,0,3,2)}
 }
 }
 $('h1').setAttribute('aria-label',cover?'Rikard Larsson':data.city);
 $('h1').style.maxWidth=word.length*(innerWidth<700?10:6.6)+'vw';
 $('#caption').style.color=dark?cream:ink;
}
let W,H,floor,c=ctx,level=0,data,dark,seed,sky,town,road,clock=0,previous=0,drift=0;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
function r(a,b,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(a),Math.floor(b),Math.round(w),Math.round(h))}
function oval(a,b,w,h,color){for(let j=-h;j<=h;j++){let v=Math.round(w*Math.sqrt(1-j*j/(h*h)));r(a-v,b+j,2*v+1,1,color)}}
function grad(a,b,colors){let g=c.createLinearGradient(0,a,0,b);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function layer(width,draw){let el=document.createElement('canvas');el.width=width;el.height=H;c=el.getContext('2d');draw(width);c=ctx;return el}
function tree(a,b,h,col){
 r(a-1,b-h,3,h,col);
 for(let j=0;j<h-4;j++){let k=Math.floor((j%9*.42+j*.16));r(a-k,b-h+j,k*2+1,1,col);if(level===2&&j%9<2)r(a-k,b-h+j,k+1,1,'#a4dbfc')}
}
function palm(a,b,h){
 for(let j=0;j<h;j++){let x=a+Math.floor(Math.sin(j/h*3)*4);r(x,b-j,4,2,ink);r(x+1,b-j,2,1,j%4?'#a25341':'#754444')}
 for(let f of [-1,1])for(let n=0;n<3;n++)for(let j=0;j<20-n*3;j++){
 let t=b-h+n*3-j*(1.9-n*.49)+j*j*.1;
 r(a+j*f,t,3,4,ink);r(a+j*f,t+1,2,j%3?3:6,n%2?'#218375':'#20515a')
 }
}
function background(width){
 let sea=floor-24;
 r(0,0,width,H,grad(0,sea,data.sky));
 if(dark)for(let k=0;k<200;k++)r(rand(width),rand(sea),1,1,cream);
 if(level===2)for(let a=0;a<width;a++){
 let b=H*.37+Math.sin(a*.026)*14+Math.cos(a*.07)*4;
 r(a,b-60,1,62,grad(b-60,b,['#5affac00','#52ffaf33','#57ffca99']))
 }
 let sx=Math.round(W*(!level&&W<1.38*H?.87:.65)),sy=Math.round(H*.36),rad=Math.floor(Math.min(W*.088,H*.12));
 oval(sx,sy,rad,rad,dark?'#ffebcc':'#ffe36e');
 if(dark&&level!==4)oval(sx+rad*.37,sy-rad*.29,rad-2,rad-2,data.sky[1]);
 if(!dark)for(let k=0;k<24;k++){
 let a=rand(width),b=rand(sea-14)+7;if(a<W*.55&&b<H*.47)continue;
 for(let j=0;j<6;j++){let x=rand(48),h=2+rand(5)+Math.max(0,6-Math.abs(x-22)*.35);r(a+x,b-h,rand(14)+9,h,'#fff9e0')}
 r(a-5,b,63,2,'#fff9e0');r(a+7,b+4,14,1,'#fff9e0')
 }
 for(let n=0;n<2;n++)for(let i=0;i<width;i++){
 let h=Math.floor((Math.sin(i*.029+n*3)+1)*8+6+Math.cos(i*.068)*4+(1-n)*12);
 r(i,sea-h,1,h,data.hills[n]);if(i%5===0&&[0,2,3].includes(level))tree(i,sea-h+3,rand(8)+6,data.hills[n])
 }
 r(0,sea,width,25,grad(sea,floor,[data.water,data.hills[1]]));
 for(let j=0;j<width*2;j++){let a=rand(width);r(a,sea+rand(24),rand(11)+2,1,Math.abs(a-sx)<rand(34)?cream:'#ffffff4f')}
}
function house(a,b,w,h,color,roof){
 let y=b-h;r(a,y,w,h,ink);r(a+1,y+1,w-2,h-1,color);r(a+w-6,y+1,5,h-1,'#15183450');
 if(roof)for(let j=0;j<9;j++){r(a-2+j,y-j,w+4-j*2,1,ink);if(j>1)r(a+j,y-j,w-j*2,1,level===2?'#e7fcff':'#8c3939')}
 else r(a-1,y-2,w+2,3,ink);
 for(let j=3;j<w-5;j+=7)for(let k=4;k<h-4;k+=9){
 r(a+j,y+k,4,6,dark?ink:'#ffe3ae');r(a+j+1,y+k+1,2,4,dark?(rand(3)?gold:'#4a6395'):'#294869')
 }
}
function spire(a,b){
 r(a-5,b-35,11,35,ink);r(a-3,b-42,7,9,ink);
 for(let j=0;j<21;j++){let w=Math.floor(j/5);r(a-w,b-62+j,1+2*w,1,ink)}
 r(a-1,b-57,3,1,gold);oval(a,b-30,3,3,cream);r(a,b-32,1,3,ink)
}
function townscape(width){
 const b=floor-24;
 for(let a=-10;a<width;){
 let w=20+rand(16),h=11+rand(16);
 if(level===0||level===2){
 if(rand(4)===1)house(a,b,w,15+rand(6),rand(2)?'#ce4340':'#e89743',true);
 else for(let j=0;j<6;j++)tree(a+j*5,b,15+rand(30),data.hills[2]);
 }else if(level===1){
 house(a,b,w,h+6,rand(2)?'#f2b971':'#e89155',false);
 r(a+3,b-14,10,8,ink);r(a+4,b-13,8,6,rand(2)?'#128671':'#be3c41');
 if(rand(4)===1){oval(a+8,b-h-8,8,10,'#b95445');r(a+7,b-h-24,2,9,ink)}
 }else{
 let tall=level===4?rand(43):rand(16);
 house(a,b,w,h+tall,level===3?['#b44846','#efa756','#d87b60'][rand(3)]:data.hills[rand(2)+1],level!==4);
 if(level===4){
 r(a+3,b-h-tall-9,1,7,ink);r(a+3,b-h-tall-10,1,1,red);
 if(rand(3)===0)r(a+1,b-h-tall+2,w-2,1,'#f77fff')
 }else if(rand(5)===1)spire(a,b)
 }
 a+=w+rand(5)
 }
 if(level===4)for(let a=80;a<width;a+=192){
 r(a-14,b-28,28,28,'#db7953');
 for(let k=0;k<3;k++)for(let j=0;j<12;j++){let w=18-k*3-j;r(a-w,b-24-k*9-j,2*w,1,j===0?gold:'#712f46')}
 r(a,b-65,1,15,gold)
 }
 if(level===5)spire(99,b);
}
const red='#ee594b';
function crane(a,b,h){
 let y=b-h;
 r(a-6,y,12,h,ink);r(a-4,y,8,h,'#f2a228');r(a-2,y,4,h,'#84432d');
 for(let j=0;j<h;j++)r(a-3+Math.abs(j%12-6),y+j,2,1,gold);
 for(let j=-78;j<40;j++){let k=y-5-21*(1-Math.abs(j)/(j<0?78:40));r(a+j,k,1,2,ink)}
 r(a-4,y-28,8,26,ink);r(a-2,y-26,4,22,gold);
 r(a-84,y-6,130,9,ink);r(a-83,y-5,128,7,'#ad6128');
 for(let j=0;j<126;j++)r(a-82+j,y-4+Math.abs(j%10-5),1,2,gold);
 r(a-83,y-5,128,1,cream);r(a-82,y+1,126,1,gold);
 r(a+26,y+2,18,10,ink);r(a+27,y+3,16,6,'#596076');
 r(a-15,y,20,18,ink);r(a-13,y+2,16,14,gold);r(a-12,y+3,11,9,ink);r(a-11,y+4,8,6,'#91dce7');
 r(a-62,y+2,1,27,ink);r(a-58,y+2,1,27,ink);r(a-63,y+27,7,6,ink);r(a-62,y+28,5,3,gold);
 r(a-60,y+32,1,5,ink);r(a-63,y+36,4,2,ink);r(a-63,y+34,1,2,ink)
}
function crate(a,b){
 r(a,b-16,16,16,ink);r(a+1,b-15,14,14,'#bd6f3a');r(a+2,b-14,12,12,'#874631');
 for(let j=0;j<12;j++){r(a+2+j,b-14+j,1,2,'#df9654');r(a+2+j,b-3-j,1,2,'#d78945')}
 r(a+1,b-15,14,1,'#ffc177')
}
function terrain(width){
 let f=floor;
 if(!level){
 if(W<1.38*H){
 c.save();c.translate(Math.floor(W*.93),f);c.scale(.65,.65);crane(0,0,Math.round(H*.38));c.restore()
 }else crane(Math.floor(W*.85),f,Math.round(H*.54));
 crane(629,f,110);
 for(let a of [12,385,753]){
 for(let j=0;j<4;j++)r(a+j*16,f-56,3,56,'#424053');
 for(let j=1;j<4;j++){r(a,f-17*j,54,4,ink);r(a,f-17*j,54,2,'#bc7347')}
 }
 for(let a of [5,23,228,423,584,754]){crate(a,f);if(a===5||a===423)crate(a,f-16)}
 }else for(let a=14;a<width;a+=110+rand(48)){
 if(level===1||level===4)palm(a,f,37+rand(27));
 else if(level===2)tree(a,f,48+rand(26),ink);
 else{r(a,f-44,3,44,ink);r(a-3,f-48,9,10,ink);r(a-2,f-47,7,7,cream);r(a-1,f-51,5,3,ink)}
 }
 if(level===2)house(469,f,85,42,'#ad4e4c',true);
 for(let a=0;a<width;a+=24){
 if(!level&&a>=648&&a<744)continue;
 r(a,f,24,H-f,ink);r(a,f,23,4,level===2?'#d9faff':level===1?'#f7b76c':'#d08b52');r(a,f,23,1,cream);
 r(a,f+4,23,6,data.hills[2]);r(a+3,f+5,3,1,'#ffffff50');
 for(let k=0;k<6;k++)r(a+rand(19),f+10+rand(10),rand(6),2,'#43507966')
 }
 if(level===4){r(745,f-60,65,60,ink);r(748,f-57,59,39,'#b793ff');r(751,f-54,53,33,'#42346a');r(766,f-16,22,16,'#853b47')}
}
function resize(){
 let rect=scene.getBoundingClientRect(),ratio=rect.width/Math.max(1,rect.height);
 H=Math.max(201,Math.min(371,Math.round(422/ratio)));W=Math.max(170,Math.round(H*ratio));
 if(ratio<1){W=Math.max(186,Math.round(316*ratio));H=Math.round(W/ratio)}
 floor=Math.round(H*.864);scene.width=W;scene.height=H;
 seed=127+level;sky=layer(W+180,background);town=layer(W+400,townscape);road=layer(W+900,terrain)
}
function hero(a,b){
 c.save();c.translate(a,b);c.scale(face,1);
 let step=walk?Math.sin(clock*15):0;
 for(let side of [-1,1]){
 let k=side*4+Math.round(step*3),h=y>0?(side<0?-4:0):Math.round(Math.min(0,side*step*3));
 r(k-3,-9+h,7,9,ink);r(k-2,-8+h,4,5,'#464064');r(k-2,h-3,7,2,cream);
 }
 if(!reduced)c.translate(0,Math.round(Math.sin(clock*3)*.65));
 r(-8,-18,16,11,ink);r(-7,-17,13,9,data.shirt);r(-8,-20,15,4,ink);r(-7,-19,12,4,data.shirt);
 r(-9,-16,7,9,ink);r(-8,-16,5,6,data.shirt);r(-7,-10,3,2,'#ffb363');
 r(5,-16,4,7,ink);r(5,-15,2,5,data.shirt);r(7,-11,2,2,'#ffba6f');
 r(-7,-29,16,12,ink);r(-5,-31,12,4,ink);r(-8,-27,4,7,ink);
 r(-2,-26,10,7,'#ffb571');r(0,-24,8,5,'#ffce87');r(5,-24,2,3,ink);
 r(-6,-29,12,3,'#713c42');r(-3,-30,6,2,'#aa5341');r(2,-28,8,3,ink);r(0,-27,3,3,ink);
 if(level===0){
 r(-8,-32,16,6,ink);r(-5,-35,10,5,ink);r(-7,-31,14,5,gold);r(-4,-34,8,4,gold);
 r(-9,-28,20,3,ink);r(-8,-28,18,2,'#ffb222');r(-1,-33,2,5,'#ffeb89');
 r(-7,-11,14,3,'#793926');r(-1,-11,3,2,gold);
 r(8,-18,2,10,'#824430');r(6,-20,7,4,ink);r(7,-19,5,2,'#8ea5b7')
 }else if(level===1){
 r(-6,-26,15,2,ink);r(1,-25,6,4,ink);r(2,-24,4,2,blue);
 r(-6,-22,4,6,ink);r(-4,-17,8,1,ink);r(-2,-15,2,5,cream)
 }else if(level===2){
 r(-9,-32,17,6,ink);r(-6,-35,12,5,ink);r(-7,-31,14,5,red);r(-5,-34,10,4,red);r(-1,-37,4,4,cream);
 r(-8,-28,16,3,cream);r(-11,-17,5,11,ink);r(-10,-16,3,8,gold);r(-7,-19,15,3,'#66c7e9')
 }else if(level===3||level===4){
 r(-6,-17,13,9,level===3?'#3d4898':'#273453');r(0,-17,5,7,cream);r(2,-16,2,5,level===3?red:gold);
 if(level===3){r(7,-10,10,7,ink);r(8,-9,8,4,'#748aa5')}
 else{r(8,-19,2,10,ink);r(7,-21,4,4,'#535675');r(-3,-13,4,4,cream)}
 }else{r(-6,-30,2,9,ink);r(-5,-32,8,2,ink);r(-8,-26,7,8,ink);r(-7,-25,5,6,mint);r(-6,-24,3,4,'#5e9850')}
 c.restore()
}
const blue='#71ddfb',keys=new Set(),done=new Set(),exit=778;
let boosted=false,stars=new Set(),best=Array(6).fill(0);
let x=74,y=0,vy=0,face=1,walk=false,cam=0,auto=false,transition=false,target=null,toastUntil=0,air=0,vx=0;
let sound=false,audio;
try{
 const saved=JSON.parse(localStorage.getItem('careerQuestV2'));
 if(saved&&Array.isArray(saved.best)&&saved.best.length===6&&Array.isArray(saved.done)){
  best=saved.best.map(v=>Number.isInteger(v)&&v>=0&&v<=3?v:0);
  saved.done.filter(i=>Number.isInteger(i)&&i>=0&&i<6).forEach(i=>done.add(i))
 }
}catch{}
function tone(freq){
 if(!audio||!sound)return;
 let o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.value=freq;o.connect(g).connect(audio.destination);g.gain.value=.18;g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.28);o.start();o.stop(audio.currentTime+.29)
}
$('#sound').onclick=e=>{
 audio??=new AudioContext();audio.resume();sound=!sound;
 e.currentTarget.setAttribute('aria-pressed',sound);
 $('#waves').setAttribute('d',sound?'M14 7Q18 11 14 15M17 4Q24 11 17 18':'M14 8l6 6m0-6-6 6');tone(523)
};
function notice(t){$('#toast').textContent=t;toastUntil=clock+1.85}
function progress(){
 $('#task').textContent=job.dash?'✓ '+data.reward:job.won?'Reach the flag →':data.task+' →';
 if(touring)$('#task').textContent='Enter '+doors[level]+' →';
 $('#task').classList.toggle('ready',job.won);
 $('#score').textContent=done.size+'/6'
}
function stop(){keys.clear();target=null;walk=false;vx=0;air=0;for(let el of document.querySelectorAll('.down'))el.classList.remove('down')}
function setAuto(value){if(value&&!auto)automate();auto=value;$('#auto').textContent=auto?'Take over':touring?'Watch arcade ▶':speaking?'Watch my story ▶':'Auto-play';$('#auto').setAttribute('aria-pressed',auto)}
function start(i){
 approach=false;stop();level=i;data=levels[i];dark=i===2||i===4||i===5;
 stars.clear();boosted=false;
 $('#jump').textContent=level>=2?'Jump ↑↑':'Jump ↑';
 x=74;y=vy=0;face=1;cam=0;resetJob();clock=0;$('#toast').textContent='';
 $('#stamp').textContent=i===0?'6 WORLDS  ·  2016 – TODAY':'WORLD 0'+(i+1)+'  /  '+data.date;
 $('#bio').textContent=(i?'':'Karlstad · ')+data.role+' · '+data.org+' →';
 $('#level').textContent='0'+(i+1)+' / 06   '+data.city.toUpperCase()+'　★ 0/3';
 ending=false;$('main').classList.remove('ending');$('#outro').hidden=$('#finalActions').hidden=true;
 $('#door').innerHTML=brand(i)+'<span aria-hidden="true">→</span>';
 $('#door').setAttribute('aria-label','Enter '+doors[i]);
 $('#explore').textContent=touring?'The Lab →':'Explore on foot';
 progress();speak();title();resize()
}
function floors(){
 const layouts=[
 [24,45,24,43,68,24],[12,33,60,37,48,20],[33,56,30,51,75,38],
 [29,62,42,19,58,25],[18,44,68,49,32,14],[34,68,39,58,74,40]
 ];
 return [[188,77],[297,88],[413,67],[501,62],[540,77],[663,50]].map(([a,w],j)=>[a,w,layouts[level][j]]).map(([a,w,h],j)=>[a,w,h+(level===2&&j===1&&!reduced?Math.round(Math.sin(clock*1.6)*7):0)])
}
function jump(){
 if(air<=.09){vy=256;air=.2;tone(347)}
 else if(level>=2&&!boosted){boosted=true;vy=215;tone(620)}
}
function tick(dt){
 if(touring)return stroll(dt);
 clock+=dt;
 if(clock>toastUntil)$('#toast').textContent='';
 if(touring&&approach)target=doorX();let dir=Number(keys.has('right'))-Number(keys.has('left'));
 const dest=job.won?exit:worksite();
 if(auto||job.dash)target=dest;
 if(target!==null){
 dir=Math.abs(target-x)<2?0:Math.sign(target-x);
 if(Math.abs(target-x)<3&&!auto)target=null;
 }
 walk=dir!==0;if(dir)face=dir;
 vx=dir*(job.dash?380:auto?245:155);
 x=Math.max(9,Math.min(job.won?exit:dest,x+vx*dt));
 const lastY=y;
 vy-=430*dt;y+=vy*dt;air+=dt;
 if(vy<=0){
 for(let [a,w,h] of floors())if((level||a<640)&&x>=a-4&&x<=a+w+4&&lastY>=h-1&&y<=h){
 y=h;vy=0;air=0;
 }
 }
 if(y<=0){y=vy=air=0}
 if(air===0)boosted=false;
 for(let [i,a] of [215,438,688].entries()){
 if(!stars.has(i)&&Math.abs(x-a)<12&&Math.abs(y-starHeight(i))<17){
 stars.add(i);best[level]=Math.max(best[level],stars.size);
 $('#level').textContent='0'+(level+1)+' / 06   '+data.city.toUpperCase()+'　★ '+stars.size+'/3';
 tone(980)
 }
 }
 if(!job.won&&x>=dest-2){
  if(!job.dismissed||auto)beginJob();
  else if(dir>0&&clock>toastUntil)notice('Tap '+data.task+' below');
 }else if(x<dest-15)job.dismissed=false;
 if(x>=exit-3&&job.won)finish()
}
function starHeight(i){return (level>=2?[103,117,91]:[57,73,53])[i]}
function star(a,b){
 for(let j=0;j<2;j++){
 c.beginPath();
 for(let i=0;i<10;i++){
 const angle=Math.PI*i/5-Math.PI/2,len=(i%2?5:10)-j*2;
 c.lineTo(Math.round(a+len*Math.cos(angle)),Math.round(b+len*Math.sin(angle)))
 }
 c.closePath();c.fillStyle=j?gold:ink;c.fill()
 }
 r(a-1,b-3,2,3,cream)
}
function draw(){
 let t=reduced?0:clock;
 cam=touring?0:Math.round(Math.max(0,Math.min(x-Math.max(74,W*.32),exit-W*.57)));
 if(building)cam=Math.round(696-W*.5);
 c.drawImage(sky,-Math.floor(cam*.18),0);if(!level)for(let j=0;j<4;j++){let cx=(j*W/4+t*4)%(W+58)-48,cy=H*(.07+j*.049);r(cx,cy,33,3,cream);r(cx+6,cy-3,13,4,cream)}c.drawImage(town,-Math.floor(cam*.4),0);
 for(let i=0;i<6;i++){
 let a=Math.round((W*.54+i*12+t*4)%(W+80)-cam*.22),b=Math.floor(H*.34+Math.sin(i*8)*7);
 let h=Math.round(Math.sin(t*4+i));
 r(a,b,1,1,ink);r(a-2,b-1+h,2,1,ink);r(a+1,b-1+h,2,1,ink)
 }
 c.drawImage(road,-cam,0);
 if(level===0){
 r(648-cam,floor,96,H-floor,'#337b98');
 for(let i=0;i<24;i++)r(648-cam+(i*17+2*t)%89,floor+8+i*7%(H-floor-8),6,1,'#71dce5');
 for(let j=0;j<job.built/8;j++){
 r(648+j*8-cam,floor,7,6,'#c9653b');r(648+j*8-cam,floor,7,2,cream)
 }
 }
 for(let [a,w,h] of floors()){
 if(touring||!level&&a>640||building)continue;
 r(a-cam,floor-h,w,8,ink);r(a-cam+1,floor-h,w-2,3,level===2?cream:gold);
 for(let j=4;j<w-3;j+=8)r(a+j-cam,floor-h+4,3,2,'#826055')
 }
 for(let [i,a] of [215,438,688].entries())if(!touring&&!building&&!stars.has(i))star(a-cam,floor-16-starHeight(i)+Math.sin(t*4)*2);
 $('#door').hidden=!touring||ending||transition;
 if(touring&&!ending)drawHouse(t);
 if(!touring&&!job.won&&!building)drawStation(worksite()-cam,floor);
 if(building){ if(clock>toastUntil)$('#toast').textContent='';drawCrane()}
if(!touring&&level===4){
 for(let j=0;j<17;j++){
 let a=663+j*5-cam,b=floor-4+Math.round(Math.sin(j+t*4)*2);
 oval(a,b,3,3,ink);r(a-2,b+2,5,6,ink)
 }
 for(let j=0;j<job.round;j++){
 r(755-cam+j*15,floor-35,9,-(j+1)*5,[mint,blue,gold][j])
 }
}
if(!touring){let gate=exit-cam;
 r(gate,floor-58,3,58,ink);r(gate+1,floor-58,1,58,cream);
 for(let j=0;j<24;j++)r(gate+3+j,floor-57+Math.sin(t*4+j*.25)*2,1,15,job.won?mint:red);
 }
 let px=Math.round(x)-cam,py=floor-Math.round(y);
 if(job.dash&&!reduced){
 const age=clock-job.launch;
 for(let j=0;j<52;j++){
 const u=age-j*.012;
 if(u<0||u>.64)continue;
 r(px-380*u+(j%5)*3,py-16-(90+j*23%185)*u+300*u*u,2+j%3,3,[gold,mint,cream,red][j%4])
 }
 }
 oval(px,floor,8,1,ink);hero(px,py);
 special(t);
 if(level===5||done.has(5)){
 let a=px-face*22,b=py-24+Math.sin(t*5)*3;
 r(a-7,b-4,14,10,ink);r(a-6,b-3,12,8,cream);r(a-4,b-2,8,5,ink);r(a-3,b,2,2,mint);r(a+1,b,2,2,mint);r(a,b-7,1,3,ink);r(a-1,b-8,3,2,red)
 }
 if(level===2)for(let i=0;i<85;i++)r((i*83+t*9)%W,(i*17+t*21)%H,1,1,cream);
 const tx=(job.won?exit:worksite())-cam;
 let pointer=$('#pointer'),tag=$('#tag'),caption=$('#caption');
 tag.hidden=walk||x!==74||y>0;tag.style.left=px/W*100+'%';tag.style.top=(py-41)/H*100+'%';
 pointer.hidden=touring||building||speaking||job.dash;$('#craneHelp').hidden=!building;
 pointer.classList.toggle('back',tx>W-45);
 pointer.textContent=job.won?'EXIT →':data.task+' →';
 pointer.style.left=Math.max(.24,Math.min(.73,tx/W))*100+'%';
 pointer.style.top=(tx>W-45?.62:(floor-65)/H)*100+'%';
 caption.style.opacity=Math.max(0,1-cam/80);caption.inert=cam>65;
 caption.style.transform='translateX('+(-cam/W*100)+'vw)'
}
function frame(now){
 let dt=Math.min(auto?.55:.15,(now-previous)/1000);previous=now;
 if(!dialog.open&&!transition){if(building||speaking||ending)clock+=dt;while(!ending&&!speaking&&dt>0&&!dialog.open&&!transition&&!building){let d=Math.min(dt,.012);tick(d);dt-=d}draw()}
 requestAnimationFrame(frame)
}
const contact='<a href="mailto:rikard.larsson@kolibrivision.se">Email Rikard →</a><a href="https://www.linkedin.com/in/kr-larsson/">LinkedIn →</a>';
const cv=`<p><strong>Business intelligence consultant · Stockholm, Sweden</strong></p>
<p>I help teams turn business requirements into data models, dashboards and automated workflows. I lead workshops, develop integrations and work with sales, delivery and product teams.</p>
<h3>Experience</h3>
<p><strong>Kolibri Vision · Business Intelligence Consultant</strong><br>Stockholm · Jan 2026 – present</p>
<p><strong>Exsitec · Business Intelligence Consultant</strong><br>Aug 2023 – Jan 2026</p>
<ul><li>Built a one-click Qlik Cloud deployment that set up a complete ETL environment in under a minute. Used by 20+ customers.</li>
<li>Maintained and optimised reusable templates in a Qlik OEM environment with 900+ apps processing hundreds of millions of rows per month.</li>
<li>Used Qlik and Azure APIs to automate project setup, saving about 30 minutes per project.</li>
<li>Received Exsitec’s Explorer of the Year award for innovation. Joined the Qlik Best Practice Group and led internal Qlik Automate sessions.</li></ul>
<p><strong>Trustly · Technical Payment Analyst</strong><br>Sliema, Malta · May 2019 – Mar 2020<br>Investigated complex payments with SQL and coordinated with banks, merchants and developers. Promoted from Payment Agent, Jan – May 2019.</p>
<p><strong>Ferratum Group · Customer Support Officer</strong><br>Sliema, Malta · Oct 2017 – Dec 2018</p>
<p><strong>Skanska · Carpenter</strong><br>Karlstad · Jun – Oct 2016</p>
<h3>Research and education</h3>
<p>Presented collaborative research on trustworthy AI for autonomous cars at IEEE IEEM in Bangkok, 2024.</p>
<p>Bachelor’s degree in Informatics, Digital Service Innovation · Luleå University of Technology, 2023<br>Google Advanced Data Analytics Certificate</p>
<h3>Technical skills and languages</h3>
<p>Qlik Sense and Cloud · SQL · PostgreSQL · Azure SQL · Microsoft Fabric · dbt · Python · REST APIs · Azure DevOps · Qlik Automate<br>Swedish and English, fluent</p>`;
$('#paper').innerHTML='<h1>Rikard Larsson</h1>rikard.larsson@kolibrivision.se · linkedin.com/in/kr-larsson · qlikard.com'+cv;
const work=`<div class="numbers"><b>900+<small>apps in one environment</small></b><b>100M+<small>rows per month</small></b><b>&lt;60s<small>for ETL setup</small></b><b>20+<small>customers using it</small></b></div><div class="reward">★ Explorer of the Year · Exsitec<br>★ AI research speaker · Bangkok 2024</div><button data-open="lab" class="next">Explore The Lab →</button><h3>One click, under a minute</h3><p>At Exsitec I built a Qlik Automate workflow that installed apps, connections, scripts, automations and version control together. More than 20 customers used it.</p>
<h3>900+ apps</h3><p>I maintained reusable templates for a Qlik OEM environment processing hundreds of millions of rows per month. A change to a shared template could affect many apps.</p>
<h3>What I build independently</h3><p>I write about automated app reviews and run performance experiments. In 45 timed tests on 10 million rows, just 0.27 seconds separated three Qlik filters.</p>
<a href="posts/match-vs-equals-benchmark.html">Benchmark →</a><a href="posts/cicd-checks-qlik-automate.html">App reviews →</a>
<h3>AI and automation</h3><p>I experiment with Grok Bot for research and routine tasks. My approach is to give each workflow one clear job and decide where a person should review the result.</p><a href="writing.html">Field notes →</a>`;
let clearTimer;
function panel(label,title,body){
 stop();clearTimeout(clearTimer);
 $('article').innerHTML='<div class="kicker">'+label+'</div><h2 id="heading">'+title+'</h2>'+body;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;$('#close').focus()
}
function afterStamp(go,delay){
 let timer;
 function skip(){clearTimeout(timer);$('#flight').onclick=null;go()}
 $('#flight').onclick=skip;timer=setTimeout(skip,delay)
}
function finish(){
 done.add(level);
 try{localStorage.setItem('careerQuestV2',JSON.stringify({done:[...done],best}))}catch{}
 progress();tone(880);
 if(level<5)return travel(level+1,true);
 transition=true;stop();$('#flight').hidden=false;$('#award').innerHTML='<small>★ ACHIEVEMENT UNLOCKED</small><h2>'+medals[level]+'</h2>'+records[level];$('#ticket').textContent='STOCKHOLM  /  TODAY';
 afterStamp(()=>{transition=false;$('#flight').hidden=true;endingScene()},reduced?800:1650)
}
function travel(i,earned=false){
 if(!earned)runStart=null;
 $('#award').innerHTML=earned?'<small>★ ACHIEVEMENT UNLOCKED</small><h2>'+medals[level]+'</h2>'+records[level]+(level===3?'<div class="stream">Hundreds of millions of rows / month → 900+ apps</div>':''):'';
 dismissSpeech();leaveJob();clearTimeout(clearTimer);stop();transition=true;
 if(dialog.open)dialog.close();
 $('#ticket').textContent=(i===level?'PLAY':data.city.toUpperCase())+' → '+levels[i].city.toUpperCase();
 $('#flight').hidden=false;tone(659);
 afterStamp(()=>{start(i);draw();$('#flight').hidden=true;transition=false;tone(784)},earned?(level===3?2400:1650):reduced?30:480)
}
function openPage(page){
 if(transition)return;
 leaveJob();setAuto(false);
 if(page==='inside')return visit();
 if(page==='lab')return showLab();
 if(page==='review')return review();
 if(Object.hasOwn(essays,page)){const [name,intro,detail,extra]=essays[page];return panel('THE LAB　/　RIKARD LARSSON',name,'<p>'+intro+'</p><p>'+detail+'</p>'+extra+backLab)}
 const links='<hr><button data-open="cv">Résumé</button><button data-open="work">Work</button><button data-open="contact">Contact</button>';
 if(page==='interview')interviewPanel();
 if(page==='cellar')panel('SECRET ROOM  /  BELOW STREET LEVEL','The archives','<div class="library">▥ ▤ ▥ ▥ ▤ ▥ ▥ ▤</div><p>Before this was a game, I wrote about Qlik. Here are a few notes from the workshop.</p><a href="posts/match-vs-equals-benchmark.html">Filter benchmark</a><a href="posts/cicd-checks-qlik-automate.html">Automated reviews</a><a href="writing.html">All writing</a><button data-resume>Back upstairs ↑</button>');
 if(page==='factory')factory();
 if(page==='map')panel('CAREER QUEST　'+done.size+' / 6','My passport',
 '<button data-open="lab" class="next">The Lab</button><button data-go="0">Restart from Karlstad</button><p>Tap a company sign to walk inside. For a timed run, choose Arcade. '+(pb?'Personal best '+seconds(pb):'The clock starts when you play.')+(hiddenBot?' · ★ I automated myself':'')+'</p><p>Walk with ← → or A and D. Press E to enter. Skip to any chapter below.</p>'+
 levels.map((l,i)=>'<button class="pass '+(done.has(i)?'done':'')+'" data-go="'+i+'"><span>'+(done.has(i)?'★ ':'0'+(i+1)+'　')+l.city+'</span><em>'+(done.has(i)?medals[i]:l.role)+(done.has(i)?' · ★ '+best[i]+'/3':'')+'</em></button>').join('')+
 '<button data-tour class="next">Watch arcade</button><button data-arcade>Play arcade</button>'+links);
 if(page==='story')panel('WORLD 0'+(level+1)+'　'+data.date,data.city,'<p><strong>'+data.role+' · '+data.org+'</strong></p><p>'+data.story+'</p><button class="next" data-resume>Back to game</button>'+links);
 if(page==='cv')panel('RÉSUMÉ','Rikard Larsson',downloadCV+'<button id="print">Print</button>'+contact+cv+'<button data-open="work">Selected work →</button>');
 if(page==='contact')panel('STOCKHOLM, SWEDEN','Let’s talk.','<p>Have a reporting problem, an automation idea or a role you think I’d enjoy?</p>'+contact);
 if(page==='work')panel('BI · DATA · AUTOMATION','Selected work',work+links);
 if(page==='profile')panel('BI CONSULTANT · STOCKHOLM','Rikard Larsson','<p>I started as a carpenter, investigated payments with SQL in Malta and presented AI research in Bangkok. Today I build data solutions and automate repetitive work.</p><div class="reward">★ Explorer of the Year · Exsitec</div><button data-open="map" class="next">Career passport</button>'+links)
}
function closePanel(){leaveJob();clearTimeout(clearTimer);setAuto(false);dialog.close();if(x>=exit-3){job.dash=false;progress();x=exit-32}}
$('#close').onclick=closePanel;dialog.oncancel=e=>{e.preventDefault();closePanel()};dialog.onclick=e=>{if(e.target===dialog)closePanel()};
document.addEventListener('click',e=>{
 let button=e.target.closest('button');if(!button||transition)return;
 if(button.dataset.open)return openPage(button.dataset.open);
 if(button.hasAttribute('data-resume'))return closePanel();
 if(button.hasAttribute('data-tour')){touring=false;setAuto(true);return travel(0)}
 if(button.dataset.go!==undefined){touring=true;return travel(+button.dataset.go)}
 if(button.id==='print')window.print();
 if(button.id==='pause'){clearTimeout(clearTimer);setAuto(false);button.remove()}
});
$('#auto').onclick=()=>{if(!transition){if(touring){touring=false;setAuto(true);return travel(0)}stop();setAuto(!auto);if(speaking)cueStory();else if(building)guide()}};
const controls={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump'};
function press(k){
 if(ending||dialog.open||transition||building)return;
 approach=false;dismissSpeech();setAuto(false);job.dash=false;progress();target=null;$('#'+k).classList.add('down');
 if(k==='jump')jump();else keys.add(k)
}
function release(k){keys.delete(k);$('#'+k).classList.remove('down')}
onkeydown=e=>{
 if(dialog.open)return;
 if(speaking&&!dialog.open&&!transition&&['Space','Enter'].includes(e.code)&&!e.target.matches('button:focus-visible')){
 e.preventDefault();if(!e.repeat)$('#speech').click();return
 }
 let k=controls[e.code];if(building&&!dialog.open){
 if(e.code==='Escape'){leaveJob();setAuto(false);return}
 if(e.target.matches('button:focus-visible')&&e.code==='Space')return;
 if(k){setAuto(false);clearTimeout(guideTimer);e.preventDefault();if(!e.repeat||k!=='jump')operate(k==='jump'?'drop':k)}
 return
 }
 if(!ending&&e.code==='KeyE'&&!dialog.open&&!transition){$('#task').click();return}
 if(!k||e.metaKey||e.ctrlKey||dialog.open)return;
 if(e.code==='Space'&&document.activeElement.matches('button:focus-visible')&&!keys.size)return;
 e.preventDefault();if(!e.repeat)press(k)
};
onkeyup=e=>{if(controls[e.code])release(controls[e.code])};onblur=stop;
for(let b of document.querySelectorAll('#buttons button')){
 b.onpointerdown=e=>{
 e.preventDefault();if(transition)return;b.setPointerCapture(e.pointerId);press(b.id);
 if(b.id!=='jump'){face=b.id==='left'?-1:1;x=Math.max(9,Math.min(job.won?exit:worksite(),x+face*4))}
 };
 b.onlostpointercapture=()=>release(b.id);
 b.onclick=e=>{if(e.detail===0){press(b.id);setTimeout(()=>release(b.id),140)}}
}
scene.onclick=e=>{
 if(ending||transition)return;
 let rect=scene.getBoundingClientRect(),at=(e.clientX-rect.left)/rect.width*W+cam;
 dismissSpeech();stop();setAuto(false);job.dash=false;
 if(building){setHook(at);return}
 if(touring){if(at>=doorX()-41)return enter();target=Math.max(12,at);return}
 if(!job.won&&Math.abs(at-worksite())<32){beginJob();return}
 target=Math.max(9,Math.min(job.won?exit:worksite(),at))
};
$('#task').onclick=$('#pointer').onclick=()=>{
 if(transition||building||dialog.open)return;
 if(touring)return enter();
 stop();setAuto(false);
 if(job.won)target=exit;
 else beginJob()
};
const lines=[
 'I’m Rikard. I started out building houses. Today I build intelligent systems. Walk with me from Karlstad to Stockholm.',
 'I moved to Malta for a support job. Four months into my time at Trustly, I was investigating payments with SQL.',
 'I headed north to study informatics. My thesis partner and I wanted to know how people build AI we can trust.',
 'At Exsitec, I built a tool that set up a data environment in under a minute. Over 20 customers used it.',
 'Remember my thesis? In 2024, I flew to Bangkok to present our AI research. One last rehearsal!',
 'Today I’m a BI consultant at Kolibri Vision. I love automating things. Even this tour can play itself.'
];
let speaking=false;
function cueStory(){
 clearTimeout(clearTimer);
 if(auto)clearTimer=setTimeout(()=>{if(speaking&&auto&&!dialog.open)beginJob()},4200)
}
function dismissSpeech(){
 if(!speaking)return;
 if(!level)$('#stamp').textContent='WORLD 01  /  2016';
 speaking=false;title();clearTimeout(clearTimer);
 $('#speech').hidden=$('#explore').hidden=true;
 $('footer').classList.remove('telling');setAuto(auto)
}
function speak(){
 speaking=true;
 $('#speech').hidden=$('#explore').hidden=false;
 $('footer').classList.add('telling');
 $('#speaker').textContent='RIKARD  /  '+['CARPENTER','ANALYST','STUDENT','CONSULTANT','SPEAKER','AUTOMATOR'][level];
 $('#line').textContent=lines[level];
 $('#nextLine').textContent=touring?'Walk into '+doors[level]+' →':level===0?'Play my story':'Tap to '+data.task.toLowerCase();
 c=$('#portrait').getContext('2d');r(0,0,30,30,data.sky[1]);r(0,24,30,6,data.hills[1]);hero(13,39);c=ctx;
 setAuto(auto);cueStory()
}
$('#speech').onclick=()=>{if(speaking&&!transition){if(touring)return enter();if(!level&&!auto)runStart=performance.now();tone(524);beginJob()}};
$('#explore').onclick=()=>{if(touring)return openPage('lab');if(!level&&!auto)runStart=performance.now();dismissSpeech();setAuto(false)};
const medals=['Built from scratch','Promoted in four months','Bachelor’s degree','Explorer of the Year','International AI speaker','Automation architect'];
const records=['I worked as a carpenter at Skanska.','At Trustly, I moved from payment support to SQL investigations.','I graduated in Informatics from Luleå University of Technology.','Exsitec recognised my work on new ways to solve problems.','I presented our research at IEEE IEEM in Bangkok.','I build BI solutions and experiment with AI agents.'];
const downloadCV='<a class="next" download="Rikard-Larsson-CV.pdf" href="data:application/pdf;base64,JVBERi0xLjQKJZOMi54gUmVwb3J0TGFiIEdlbmVyYXRlZCBQREYgZG9jdW1lbnQgKG9wZW5zb3VyY2UpCjEgMCBvYmoKPDwKL0YxIDIgMCBSIC9GMiAzIDAgUgo+PgplbmRvYmoKMiAwIG9iago8PAovQmFzZUZvbnQgL0hlbHZldGljYSAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyAvTmFtZSAvRjEgL1N1YnR5cGUgL1R5cGUxIC9UeXBlIC9Gb250Cj4+CmVuZG9iagozIDAgb2JqCjw8Ci9CYXNlRm9udCAvSGVsdmV0aWNhLUJvbGQgL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcgL05hbWUgL0YyIC9TdWJ0eXBlIC9UeXBlMSAvVHlwZSAvRm9udAo+PgplbmRvYmoKNCAwIG9iago8PAovQSA8PAovUyAvVVJJIC9UeXBlIC9BY3Rpb24gL1VSSSAobWFpbHRvOnJpa2FyZC5sYXJzc29uQGtvbGlicml2aXNpb24uc2UpCj4+IC9Cb3JkZXIgWyAwIDAgMCBdIC9SZWN0IFsgNDQgNzI3IDE5MyA3NDMgXSAvU3VidHlwZSAvTGluayAvVHlwZSAvQW5ub3QKPj4KZW5kb2JqCjUgMCBvYmoKPDwKL0EgPDwKL1MgL1VSSSAvVHlwZSAvQWN0aW9uIC9VUkkgKGh0dHBzOi8vd3d3LmxpbmtlZGluLmNvbS9pbi9rci1sYXJzc29uLykKPj4gL0JvcmRlciBbIDAgMCAwIF0gL1JlY3QgWyAxOTQgNzI3IDM0OSA3NDMgXSAvU3VidHlwZSAvTGluayAvVHlwZSAvQW5ub3QKPj4KZW5kb2JqCjYgMCBvYmoKPDwKL0EgPDwKL1MgL1VSSSAvVHlwZSAvQWN0aW9uIC9VUkkgKGh0dHBzOi8vcWxpa2FyZC5jb20vKQo+PiAvQm9yZGVyIFsgMCAwIDAgXSAvUmVjdCBbIDM1MCA3MjcgNDIwIDc0MyBdIC9TdWJ0eXBlIC9MaW5rIC9UeXBlIC9Bbm5vdAo+PgplbmRvYmoKNyAwIG9iago8PAovQW5ub3RzIFsgNCAwIFIgNSAwIFIgNiAwIFIgXSAvQ29udGVudHMgMTEgMCBSIC9NZWRpYUJveCBbIDAgMCA1OTUgODQyIF0gL1BhcmVudCAxMCAwIFIgL1Jlc291cmNlcyA8PAovRm9udCAxIDAgUiAvUHJvY1NldCBbIC9QREYgL1RleHQgL0ltYWdlQiAvSW1hZ2VDIC9JbWFnZUkgXQo+PiAvUm90YXRlIDAgCiAgL1RyYW5zIDw8Cgo+PiAvVHlwZSAvUGFnZQo+PgplbmRvYmoKOCAwIG9iago8PAovUGFnZU1vZGUgL1VzZU5vbmUgL1BhZ2VzIDEwIDAgUiAvVHlwZSAvQ2F0YWxvZwo+PgplbmRvYmoKOSAwIG9iago8PAovQXV0aG9yIChSaWthcmQgTGFyc3NvbikgL0NyZWF0aW9uRGF0ZSAoRDoyMDI2MTIxNDIxMzEyOCswMScwMCcpIC9DcmVhdG9yIChhbm9ueW1vdXMpIC9LZXl3b3JkcyAoKSAvTW9kRGF0ZSAoRDoyMDI2MTIxNDIxMzEyOCswMScwMCcpIC9Qcm9kdWNlciAoUmVwb3J0TGFiIFBERiBMaWJyYXJ5IC0gXChvcGVuc291cmNlXCkpIAogIC9TdWJqZWN0ICh1bnNwZWNpZmllZCkgL1RpdGxlIChSaWthcmQgTGFyc3NvbiB8IEJ1c2luZXNzIGludGVsbGlnZW5jZSBhbmQgYXV0b21hdGlvbikgL1RyYXBwZWQgL0ZhbHNlCj4+CmVuZG9iagoxMCAwIG9iago8PAovQ291bnQgMSAvS2lkcyBbIDcgMCBSIF0gL1R5cGUgL1BhZ2VzCj4+CmVuZG9iagoxMSAwIG9iago8PAovRmlsdGVyIFsgL0FTQ0lJODVEZWNvZGUgL0ZsYXRlRGVjb2RlIF0gL0xlbmd0aCAxODQwCj4+CnN0cmVhbQpHYXVISzlsbyZJJkFANy5tJzA4cj4sNF07Z2FeTFNVSU1bMztzcSJLXFxKbikwbktCLyE5TC9vXigxNDc7Oz0uNlZqXmUhUjVANHJnWUs+VyhHVz5mTT5fWS8rWmMrP2tzXDljNkYtajdCcEAlXjZNXXRCZUYnYE5JXDM+b21XSHUiNzdrcUxPb2FoLylpN1hDRUNTVihfZz1QcFMvLSYjYCJXWmJZaGMuU08kQiU+bD8/IzBtcFlyYylZS1RVbmMtKiJQLD9hcEIvSkFpOlVlbENrckRKKjJGYmZcQyVkQnFEciNJI2gmQFZaayRXPCRkbFoyRE5dbHIuUF5JdUxYUTAlPV0uOm5RR3U7cmBIQnE+UmozLkBIUGdfJmptcTElTGlHOldpYF9BMVdObyVPPzo5TT05bTY2VSlpWVYhKUpoUGpUJnJHUGlZQTVHYUhYNiJnO15pUyU6ODNuZTUtSktyV20sNig6WTVIPT1cR0FVR1NhLWNFO1VoJXJzaTJAVDZiJFhIO0pvXiYhXkdKSTtMSVVOP1FLdSMyYjtTWFgsYTY8U0NKbzhZOWQ5LzBHbjMsYkU7TEFbRzxVL2tjWDNBcCg7LWUuQGdiQF5UMlRCKTI/KW9GaEFAW1JdOUIwOCtYKiZXS0EkMllXJE84bztJQHBON2VFYzYtSi8oOUZpPy5nTC43YW0+I0shNSU/LS5sXThXWiw8L0pfa1krZ2BMVT11QUpEIS5jNixcLGw/KXBaajsjVnRWTF5gJisjaiNfZldqTlFhaFs8Yl5PJGA9XlY7aVFcX1otSj9JOC80KG5mZz9AbitJVz9caUk9QV1cWT4odD9EWEJvZ0RtRzNoTC88Z0UhOSZ0OVhPJXQpWUtJOCFJSV5HL2tJXXIuWnNGUW5JZVJOKTVVISYkZWJsXD9uTD9WRyRWcSoyS2BGVzomY0hsZ2teZzAhTlkjOy4pZmkyRHNqaTplK0ZETWFMPXIxayQsXFlfQ0UkRlNiNmM2dS4uKjMycEklYCdldCFoJWJdbUUzR0M0SCppPGklWkgpIlxRVU9xPmZjUU9ca11qN09RTHRAWz9aIkk0ZmAvPG1tSy9IR0hzbidSJElPako9TkIoN0EnJT5EbkU6Xi1hb1Q4cDxQWzMvYzxmIik5LV1RPzAzW0IyY3ErSVRxajQzRnFOLkxPQCg2JGkiam4iLCxDXkMvX1ljUjIrM0ciKTZCcFcwIV4sRV9xLU9WWUx1Kl9xLjBuMG0qdFlmcj4yPFRRZV5PLzAranI/Ym8wdTByLFRTJmQzQClecFNvYzYnNCJCOzswUHQ0XHBFMURnTTJXWTdDIktqRysvUW9lbmVpaC9pWjhyYCxeOCVyXUg/Rl9wNHRTREM3IjtRJj9ILS9gVjUzJWUpY0JdJGpVYWZDdCojMzdpRiFfLXMtNyRRTCpUOkAmWCYkRjxsJHJwMypTUyhyXDR0MysqXCciU2hMPkc5VlJYcD4tSlAzLSdYbixFZlRaPGpmQ3FLLC8sbmpeYmE0UU8paS9TMiZFPSMvKz81JWkqb2RsKCk4UzhzPC5lXzVxKV0iPFZcLXNaWDFMQDRwPDxDaCk3bU1vc0cwRT9yIywvYT07PVAqMmQxcTpZNHImM0o0aSVlO1krMzU2Tyh1RUdpYyhbQzdRSkpvImdXXSxmMWdmVSQnUkcwPXRCY042UyZYK3EtUiVpQEglc2ZgV0E3M1VDKjMjRSNTUlNZKmBGTiJqYUtJZGdiRCJrO3Q6MXEhTWM2MWJeNSFdVExBajwmMV05UGx1PW0tVTRsKkw2Y2tyMigiWjlkdWE5ZjdaRFJpOy9iOSw3RlQzV1V0LyVxSDRpSC9va0EtajRmZm1vNF80TDIiaEpGOXFhXj1vKj8mLmVCJSFjS0YuREpIR0k7Wmg6UW9DLkdnRWBeKFMhXlg+QUQ6PWpGUFk1QGgrN11BTyFQbGhpNUxoQDxkMnFbcz0pSERiJzhWbD1Rcl5mXmgzUUhzTy9ETjYxMGJYXXFyPTtsOzlXLXBzK1ZuWys+OWdtOWk5WlpSYU4nIWVRJCVFRy5hNjNlZk9aOE5pP0lNTVRhN043LG05UFZDLkcxKT87QUVARyxdNkR1dEtoaSNfZ3BiLkZLamgvNWg6Ky1FSkVBMjonKHBaWi9NIyUmPCxmTmxXXiRMOistKTE4KmVeLDJXUk1Qbkx1RWElMFBBXHFnbXJBcis/TUQ6aV0lKzg6OChQKkE1TSZ1ZztKKG8uNk1yKF9zPkxYaUZRPThlXUJYaSFUKm5jL29nL3VVP11lOmYhZyg0aldxPCgycDBkTGs1SUNNJylxSSVFaTFSdVldUl4jPT1KN15dPTFuVVtrImlRQjE0ZHRrX21sVnEyKzA/NVdTIz5rbltSXzZJYC5DSmQmPC8vJG5lXkVrKW1vNSw5Uj5xJjlxbUlUdX4+ZW5kc3RyZWFtCmVuZG9iagp4cmVmCjAgMTIKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDYxIDAwMDAwIG4gCjAwMDAwMDAxMDIgMDAwMDAgbiAKMDAwMDAwMDIwOSAwMDAwMCBuIAowMDAwMDAwMzIxIDAwMDAwIG4gCjAwMDAwMDA0OTAgMDAwMDAgbiAKMDAwMDAwMDY2MSAwMDAwMCBuIAowMDAwMDAwODEzIDAwMDAwIG4gCjAwMDAwMDEwMzggMDAwMDAgbiAKMDAwMDAwMTEwNyAwMDAwMCBuIAowMDAwMDAxNDE4IDAwMDAwIG4gCjAwMDAwMDE0NzggMDAwMDAgbiAKdHJhaWxlcgo8PAovSUQgCls8NjM5NjA2NDEyZTIxMGVhMjc5N2E2N2QyNTgzZDA0MDE+PDYzOTYwNjQxMmUyMTBlYTI3OTdhNjdkMjU4M2QwNDAxPl0KJSBSZXBvcnRMYWIgZ2VuZXJhdGVkIFBERiBkb2N1bWVudCAtLSBkaWdlc3QgKG9wZW5zb3VyY2UpCgovSW5mbyA5IDAgUgovUm9vdCA4IDAgUgovU2l6ZSAxMgo+PgpzdGFydHhyZWYKMzQxMAolJUVPRgo=">Download CV ↓</a>';
let ending=false,runStart=null,pb=0,hiddenBot=false,factoryTimer,interview=0;
try{pb=Number(localStorage.getItem('questPB'))||0;hiddenBot=localStorage.getItem('botMedal')==='yes'}catch{}
const seconds=n=>(n/1000).toFixed(1)+'s';
function automate(){
 runStart=null;
 if(!hiddenBot){
 hiddenBot=true;
 try{localStorage.setItem('botMedal','yes')}catch{}
 $('#secret').hidden=false;setTimeout(()=>$('#secret').hidden=true,2400)
 }
}
function endingScene(){
 stop();setAuto(false);ending=true;
 let result='';
 if(runStart!==null){
 const time=performance.now()-runStart,record=!pb||time<pb;
 if(record){pb=time;try{localStorage.setItem('questPB',pb)}catch{}}
 result=' · '+seconds(time)+(record?' ★ Personal best':' · Best '+seconds(pb))
 }
 runStart=null;
 $('#watch').hidden=true;
 $('main').classList.add('ending');
 $('#endStamp').textContent='2026  /  STOCKHOLM'+result;
 $('#outro').hidden=false;
 $('#finalActions').hidden=false;
 $('#finalActions').innerHTML='<a href="mailto:rikard.larsson@kolibrivision.se">Hire Rikard →</a>'+downloadCV+'<button data-go="0">Replay ↺</button><button data-open="map">Awards ★</button>';
 $('#toast').textContent='';$('#pointer').hidden=true;
 $('#finalActions a').focus({preventScroll:true})
}
function special(t){
 $('#watch').hidden=runStart===null||ending;
 if(runStart!==null)$('#watch').textContent='◷ '+seconds(performance.now()-runStart);
 for(let [id,pos] of [['mentor',158],['hatch',303]]){
 const el=$('#'+id),a=pos-cam;
 el.hidden=ending||touring||speaking||building||job.won||a<13||a>W-12;
 if(el.hidden)continue;
 el.style.left=a/W*100+'%';el.style.top=(floor-(id==='mentor'?32:0))/H*100+'%';
 if(id==='mentor'){
 r(a-6,floor-22,13,22,ink);r(a-5,floor-17,11,12,'#b456ad');r(a-7,floor-29,15,12,ink);
 r(a-6,floor-26,9,7,'#ed9966');r(a-4,floor-25,2,3,ink);r(a-2,floor-6,3,6,data.hills[2]);
 r(a+3,floor-12,7,9,cream);r(a+4,floor-9,5,1,ink)
 }
 }
 if(!touring&&!ending&&level===3&&(job.dash||speaking)){
 const ax=W*.7,ay=floor-41;
 for(let j=0;j<3;j++){
 let a=ax+j*15;
 r(a,ay,13,13,ink);r(a+1,ay+1,11,9,cream);
 for(let k=0;k<3;k++)r(a+2+k*3,ay+9,2,-(k+1+j),[red,blue,'#519969'][j])
 }
 for(let i=0;i<55;i++){
 let u=(i*.137+t*.8)%1;
 r(ax-64+64*u,ay+6+(i%13-6)*4*(1-u),3,2,[gold,cream,mint,blue][i%4])
 }
 }
}
function interviewPanel(){
 const qa=[
 ['Which task would you happily never do by hand again?','My favourite example is project setup. I used the Qlik and Azure APIs to save about half an hour on each project.'],
 ['What would you keep if the tools changed tomorrow?','The business definitions and the tests. If we switch platforms, I still want to know whether our numbers agree.'],
 ['What connects carpentry and data?','I like being able to point to a finished thing. Sometimes that’s a physical structure. Sometimes it’s a button that sets up a data environment.']
 ];
 const [q,a]=qa[interview++%qa.length];
 panel('SIDE QUEST  /  RECRUITER',q,'<p><b>Rikard</b></p><p>'+a+'</p><button class="next" data-open="interview">Another question →</button><button data-resume>Back outside</button>')
}
const samples=[
 {title:'Sales report',input:[['A',120],['B',80],['A',120],['C',50]],unit:'€',label:'Order'},
 {title:'Support queue',input:[['X',6],['Y',12],['X',6],['Z',3]],unit:'min',label:'Case'}
];
function factory(index=0,step=0){
 clearTimeout(factoryTimer);
 const model=samples[index],unique=[...new Map(model.input)],total=unique.reduce((s,[id,n])=>s+n,0);
 const value=n=>index?n+' min':'€'+n;
 const info=['Choose a brief, then start the agents.','The data agent reads four records.','The review agent spotted a repeated ID.','Keep one copy of '+model.input[0][0]+'? The second copy would add '+value(model.input[0][1])+'.','The reporting agent is building your chart.',index?'Average handling time is '+value(total/unique.length)+'.':'Three orders total '+value(total)+'.'];
 const button=(i,n,s)=>'<button class="next" data-factory="'+i+'-'+n+'">'+s+'</button>';
 const chips=['Data','Review','Report'].map((name,i)=>'<div class="'+(step>=[1,2,4][i]?'online':'')+'"><i></i>'+name+'</div>').join('');
 const rows=(step<4?model.input:unique).map(([id,n],i)=>'<div class="sample '+(step>=2&&step<4&&i===2?'repeat':'')+'">'+model.label+' '+id+'<span style="width:'+n/Math.max(...unique.map(row=>row[1]))*48+'%"></span><b>'+value(n)+'</b></div>').join('');
 const body='<div class="agents">'+chips+'</div><div class="report"><b>'+model.title+'</b>'+rows+'</div><p role="status">'+info[step]+'</p>'+
 (step===0?button(index,1,'Run '+model.title.toLowerCase())+button(1-index,0,'Switch brief'):step===3?button(index,4,'Keep one copy'):step===5?button(1-index,0,'Try another brief')+(job.factory?button(index,6,'Finish story →'):backLab):'')+
 (job.factory?'<button data-assist>'+(auto?'Take over':'Auto-play')+'</button>':step===0?'<button data-open="thinking">Why human review?</button>':'');
 panel('STOCKHOLM  /  SIMULATION WITH SAMPLE DATA','Software factory',body);
 if([1,2,4].includes(step)||auto&&job.factory){
 factoryTimer=setTimeout(()=>advanceFactory(index,step+1),step===3||step===5?1550:650)
 }
 job.factoryStage=[index,step]
}
function advanceFactory(i,n){
 if(n===6){job.factory=false;return win('Report deployed!')}
 tone(380+n*84);factory(i,n)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||transition)return;
 if(b.dataset.factory){setAuto(false);advanceFactory(...b.dataset.factory.split('-').map(Number))}
 if(b.hasAttribute('data-assist')){setAuto(!auto);factory(...job.factoryStage)}
});

let touring=true,approach=false;
const doors=['Skanska','Ferratum · Trustly','Luleå University','Exsitec','IEEE IEEM','Kolibri Vision'];
const accents=['#255aac','#008983','#255584','#6253ac','#bd4560','#e38922'];
const marks=[['skanska'],['ferratum','trustly'],['ltu'],['exsitec'],['ieee'],['kolibri']];
function brand(i){
 return '<span class="marks m'+i+'" aria-hidden="true">'+marks[i].map(m=>'<img alt="" src="assets/'+m+(m==='trustly'?'.avif':'.svg')+'">').join('')+(i===5?'Kolibri Vision':i===4?'IEEM':'')+'</span>'
}
const doorX=()=>Math.round(Math.max(150,W*.77));
function drawHouse(t){
 const a=doorX()-cam,b=floor,color=accents[level],h=[43,55,52,54,49,56][level];
 c.save();c.translate(a,b);
 r(-40,-h,80,h,ink);r(-37,3-h,74,h-4,level===1?'#ffd397':cream);
 for(let i=0;i<5;i++)r(-37,-6-i*8,74,1,'#c79973');
 if(level===0||level===2||level===4){
 for(let j=0;j<20;j++){r(-45+2*j,-h-j,91-4*j,1,ink);if(j>2)r(-43+2*j,-h-j+2,87-4*j,1,level===0?'#c95439':color)}
 r(-44,-h-3,89,3,level===2?cream:gold)
 }else{
 r(-43,-h-4,86,8,ink);r(-41,-h-2,82,4,color);r(-33,-h-10,15,6,ink);r(-31,-h-8,11,4,'#8199ba')
 }
 for(let side of [-1,1]){
 let n=side*24;
 for(let j=0;j<(h>47?2:1);j++){
 let m=-26-j*19;r(n-8,m,16,16,ink);r(n-6,m+2,12,12,dark?gold:blue);r(n-1,m,2,16,ink);r(n-8,m+7,16,2,ink);r(n-9,m+15,18,2,color)
 }
 r(n-10,-9,20,6,'#25745e');r(n-7,-11,11,5,'#58ae5e');r(n-9,-4,18,4,ink)
 }
 r(-11,-31,22,31,ink);r(-9,-29,18,29,Math.abs(doorX()-x)<23?gold:color);r(-6,-26,12,11,cream);r(5,-11,2,3,ink);
 r(-14,-35,28,5,ink);r(-12,-34,24,2,gold);r(-14,-2,28,3,ink);
 c.restore();
 const sign=$('#door');
 sign.style.left=Math.min(.762,a/W)*100+'%';sign.style.top=((b-h-25+Math.sin(t*3)*2)/H*100)+'%';
 sign.style.setProperty('--brand',color)
}
function stroll(dt){
 clock+=dt;
 if(touring&&approach)target=doorX();let dir=Number(keys.has('right'))-Number(keys.has('left'));
 if(target!==null){dir=Math.sign(target-x);if(Math.abs(target-x)<3){target=null;dir=0}}
 walk=!!dir;if(dir)face=dir;
 x=Math.max(12,Math.min(doorX(),x+dir*dt*188));vy-=455*dt;y=Math.max(0,y+vy*dt);if(!y)vy=air=0;
 if(x<doorX()-8)job.outside=false;
 if(x>=doorX()-3&&(!job.outside||approach)){
 approach=false;job.outside=true;y=0;stop();tone(655);openPage('inside')
 }
}
function enter(){
 if(transition||ending||dialog.open)return;
 dismissSpeech();stop();setAuto(false);approach=true;target=doorX()
}
$('#door').onclick=enter;
function visit(){
 const proof=['My first summer on site','A promotion after four months','From a thesis to an international conference','Explorer of the Year · Exsitec','Bangkok · IEEE IEEM 2024','BI, AI and automation'][level];
 panel('0'+(level+1)+' / 06　'+data.city.toUpperCase()+'　'+data.date,doors[level],
 '<div class="room">'+brand(level)+data.role+'</div><h3>'+proof+'</h3><p>'+data.story+'</p>'+
 '<button class="next" data-next>'+ (level===5?'Finish the walk': 'Walk to '+levels[level+1].city)+' →</button>'+
 (level===3?'<button data-open="deploy">Deployment case study</button>':'')+
 '<button data-open="lab">The Lab</button><button data-game>Arcade · '+data.task+'</button>')
}
const projects=[
 ['review','Auto-review a Qlik app','Published method','Run checks and prevent duplicate issues.'],
 ['deploy','One-click deployment','Exsitec · 20+ customers','Set up a Qlik Cloud environment in under a minute.'],
 ['factory','Software factory','Interactive model','Catch a duplicate before it reaches a report.'],
 ['bot','My automation bot','Personal experiment','Decide which tasks to delegate and which to review.'],
 ['site','Behind this world','Live project','See how I test an AI-assisted build.'],
 ['bench','What runs faster?','45 timed tests','Compare filters across 10 million rows.']
];
function showLab(){
 panel('RIKARD LARSSON　/　PROJECTS','The Lab','<p>I start with a task I keep repeating. Then I decide what a machine can check and where I still want a person involved.</p><div class="projects">'+projects.map(([id,name,kind,desc],i)=>'<button data-open="'+id+'"><small>0'+(i+1)+'　'+kind+'</small><strong>'+name+' →</strong>'+desc+'</button>').join('')+'</div><button data-open="thinking">How I think about agents →</button><button data-open="work">Career highlights</button>')
}
const backLab='<button data-open="lab">← The Lab</button>';
const note='<a href="https://grok.com/news/reinvent-the-sdlc-around-superintelligence" target="_blank" rel="noopener">Read the Grok article →</a>';
const essays={
 thinking:['What should an agent own?','Grok’s article on rethinking software development made me think about a familiar data problem. A report can run perfectly and still count an order twice.','I’d put the definition of a sale next to the code, give the agent a sample with a duplicate, and make it show the result. A person still has to decide whether two similar orders really are the same sale.','<button class="next" data-open="factory">Try the example →</button>'+note],
 deploy:['One click, under a minute','Every new customer needed a working data environment. At Exsitec I built a Qlik Automate workflow to set up the parts together.','More than 20 customers used it. In a separate automation I connected Qlik and Azure APIs to save about 30 minutes per project.','<div class="reward">Connections → apps → ETL scripts → automations → version control</div>'],
 bot:['What I give Grok Bot','I experiment with Grok Bot for research and routine tasks. My rule is to start with one small job I can check.','For a research brief, I want source links next to each claim. I’d automate gathering and grouping them, then read the original sources before sharing a conclusion.','<button data-open="thinking">My approach to agents →</button>'],
 site:['A portfolio you can walk through','I used AI to help turn my old technical blog into this pixel world. The interesting challenge was making it useful even if you have no time to play.','I test the journey at multiple screen sizes and simulate the game from start to finish. A real example of why visual checks matter? On the first phone layout the crane ran right through my surname.','<button data-open="map">Explore the worlds</button>'],
 bench:['A quarter of a second','I tried three Qlik filters on ten million rows. After 45 timed tests, the difference was just 0.27 seconds.','For that workload, I’d choose the version the next developer can understand. A different dataset deserves its own test.','<a href="posts/match-vs-equals-benchmark.html">Read the benchmark →</a>']
};
let issue=false;
function review(){
 panel('THE LAB　/　LOCAL SIMULATION','Check a published app','<p>Publishing triggers a review. Edit the sample script, then run a check for an early exit. Run it twice to see how I handle repeat findings.</p><label for="scriptBox">Sample reload script</label><textarea id="scriptBox" spellcheck="false">Sales: LOAD * FROM Sales.qvd (qvd);\nEXIT SCRIPT;\nCustomers: LOAD * FROM Customers.qvd (qvd);</textarea><button class="next" id="checkApp">Run check →</button><button id="repair">Remove exit</button><div class="reward" role="status" id="finding">Waiting for a run</div><p>This checks a standalone EXIT SCRIPT line locally. It never publishes an app or writes to GitHub.</p><a href="posts/cicd-checks-qlik-automate.html">My full workflow →</a>'+backLab);
 issue=false;
 $('#checkApp').onclick=()=>{
 const failed=/^\s*EXIT\s+SCRIPT\s*;\s*$/im.test($('#scriptBox').value);
 $('#finding').textContent=failed?(issue?'Already reported · No duplicate created':'Early exit detected · Mock issue #1 opened'):'Check passed · No early exit found';
 if(failed)issue=true;tone(failed?240:740)
 };
 $('#repair').onclick=()=>{$('#scriptBox').value=$('#scriptBox').value.replace(/^[ \t]*EXIT\s+SCRIPT[ \t]*;[ \t]*$/gim,'');$('#checkApp').click()}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||transition)return;
 if(b.hasAttribute('data-next')){dialog.close();if(level===5){endingScene();return}travel(level+1)}
 if(b.hasAttribute('data-game')){dialog.close();touring=false;$('#door').hidden=true;progress();beginJob()}
 if(b.hasAttribute('data-arcade')){touring=false;travel(0)}
});

start(0);
new ResizeObserver(()=>{resize();draw()}).observe(scene);
requestAnimationFrame(frame)
