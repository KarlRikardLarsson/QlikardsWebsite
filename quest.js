'use strict';
const $=q=>document.querySelector(q),scene=$('#scene'),ctx=scene.getContext('2d'),dialog=$('dialog');
const ink='#141e38',cream='#fff4c9',gold='#ffca44',mint='#bdff6a',reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const levels=[
 {city:'Karlstad',date:'2016',role:'Carpenter',org:'Skanska',task:'Collect 3 planks to build the bridge',item:'Plank',reward:'Tool belt',shirt:'#ff8b27',sky:['#68c4f7','#ade8fc','#fff1be'],hills:['#72afb1','#41848a','#1c545e'],water:'#39a6c2',story:'I started on a building site in Karlstad. I was a carpenter at Skanska from June to October 2016. I still like finishing the day with something I can point to and say I built.'},
 {city:'Malta',date:'2017 – 2020',role:'Payment analyst',org:'Ferratum & Trustly',task:'Trace 3 payments along the harbour',item:'Payment',reward:'SQL scanner',shirt:'#28c3bd',sky:['#298ee5','#68dcff','#ffefbf'],hills:['#5cafd1','#de9c64','#945544'],water:'#08b9bc',story:'In Sliema, I worked in customer support at Ferratum and then joined Trustly as a Payment Agent. Four months later I became a Technical Payment Analyst. I used SQL to investigate payment issues and worked with banks, merchants and developers to resolve them.'},
 {city:'Luleå',date:'2020 – 2023',role:'Informatics student',org:'Luleå University of Technology',task:'Recover 3 field notes in the snow',item:'Field note',reward:'Research kit',shirt:'#ef464e',sky:['#0d1947','#214883','#5de4cd'],hills:['#6594c8','#356699','#16365e'],water:'#83c8ed',story:'I studied Informatics and Digital Service Innovation at Luleå University of Technology. Gustav Jönelid and I explored how designers and engineers approach trustworthy AI for autonomous cars. I graduated in 2023.'},
 {city:'Jönköping',date:'2023 – 2026',role:'BI consultant',org:'Exsitec',task:'Power up 3 deployment stations',item:'Station',reward:'Explorer of the Year',shirt:'#7278ec',sky:['#f19a87','#ffbd7f','#ffec99'],hills:['#c8796e','#93516b','#5e3a65'],water:'#b16c87',story:'At Exsitec, I built a one-click deployment tool that set up a Qlik Cloud ETL environment in under a minute. More than 20 customers used it. I also maintained and optimised reusable templates in an environment with 900+ apps processing hundreds of millions of rows per month. Exsitec named me Explorer of the Year.'},
 {city:'Bangkok',date:'2024',role:'Conference speaker',org:'IEEE IEEM',task:'Gather 3 slides and reach the stage',item:'Slide',reward:'Speaker badge',shirt:'#f2f4ff',sky:['#312565','#a952a2','#ff995e'],hills:['#935185','#532f6b','#2d2457'],water:'#564093',story:'While working at Exsitec, I travelled to Bangkok to present our research at IEEE IEEM 2024. Our paper, “Bridging Perspectives: Enhancing Trustworthy AI Through Transparency, Reliability, and Safety”, brought a design and engineering question to an international audience.'},
 {city:'Stockholm',date:'2026 – NOW',role:'BI consultant',org:'Kolibri Vision',task:'Connect 3 workflows with your bot',item:'Workflow',reward:'Automation companion',shirt:mint,sky:['#14235d','#3866af','#f1989c'],hills:['#53589b','#303e72','#22294c'],water:'#304d94',story:'I joined Kolibri Vision in January 2026. My work spans BI and automation. In my own projects I experiment with AI agents and automate repetitive checks. When the tools change, I want the business definition and tests to survive the move.'}
];
const glyphs={C:[15,16,16,16,16,16,15],A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],G:[14,17,16,23,17,17,14],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],J:[31,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],Å:[14,17,17,31,17,17,17],Ö:[14,17,17,17,17,17,14]};
function title(){
 let word=data.city.toUpperCase(),el=$('#type'),g=el.getContext('2d');
 el.width=word.length*14-3;el.height=19;
 for(let [i,l] of [...word].entries()){
 let x=i*14;
 for(let k of [1,0]){
 g.fillStyle=k?'#17233b55':dark?cream:ink;
 glyphs[l].forEach((bits,j)=>{for(let m=0;m<5;m++)if(bits&(16>>m))g.fillRect(x+2*m,j*2+3+k*2,3,2)});
 if(l==='Ö'){g.fillRect(x+1,0,3,2);g.fillRect(x+7,0,3,2)}
 if(l==='Å'){g.fillRect(x+4,0,3,2)}
 }
 }
 $('h1').setAttribute('aria-label',data.city);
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
 let sx=Math.round(W*.65),sy=Math.round(H*.36),rad=Math.floor(Math.min(W*.088,H*.12));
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
 crane(Math.floor(W*.85),f,Math.round(H*.54));
 crane(629,f,110);
 for(let a of [12,385,688]){
 for(let j=0;j<4;j++)r(a+j*16,f-56,3,56,'#424053');
 for(let j=1;j<4;j++){r(a,f-17*j,54,4,ink);r(a,f-17*j,54,2,'#bc7347')}
 }
 for(let a of [5,23,228,423,584,704]){crate(a,f);if(a===5||a===423)crate(a,f-16)}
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
const blue='#71ddfb',keys=new Set(),done=new Set(),items=[135,340,558],exit=778;
let boosted=false,stars=new Set(),best=Array(6).fill(0);
let x=74,y=0,vy=0,face=1,walk=false,cam=0,got=[],auto=false,transition=false,target=null,toastUntil=0,air=0,vx=0;
let sound=false,audio;
try{
 const saved=JSON.parse(localStorage.getItem('careerQuestV1'));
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
 $('#slots').innerHTML=got.map(v=>'<i class="'+(v?'on':'')+'"></i>').join('');
 $('#task').textContent=got.every(Boolean)?['Cross the bridge →','Catch the flight →','Reach the station →','Claim your award →','Take the stage →','Reach your bot lab →'][level]:data.task;
 $('#score').textContent=done.size+'/6'
}
function stop(){keys.clear();target=null;walk=false;vx=0;air=0;for(let el of document.querySelectorAll('.down'))el.classList.remove('down')}
function setAuto(value){auto=value;$('#auto').textContent=auto?'Take over':'Auto-play';$('#auto').setAttribute('aria-pressed',auto)}
function start(i){
 stop();level=i;data=levels[i];dark=i===2||i===4||i===5;
 stars.clear();boosted=false;
 $('#jump').textContent=level>=2?'Jump ↑↑':'Jump ↑';
 x=74;y=vy=0;face=1;cam=0;got=[false,false,false];clock=0;$('#toast').textContent='';
 $('#stamp').textContent='WORLD 0'+(i+1)+'  /  '+data.date;
 $('#bio').textContent=data.role+' · '+data.org+' →';
 $('#level').textContent='0'+(i+1)+' / 06   '+data.city.toUpperCase()+'　★ 0/3';
 title();progress();resize()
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
function height(i){return i===0?0:i===1?floors()[1][2]:floors()[4][2]}
function collect(i){
 got[i]=true;progress();tone(500+i*130);
 notice(got.every(Boolean)?$('#task').textContent:data.item+' '+got.filter(Boolean).length+' / 3');
}
function tick(dt){
 clock+=dt;
 if(clock>toastUntil)$('#toast').textContent='';
 let dir=Number(keys.has('right'))-Number(keys.has('left'));
 let next=got.indexOf(false),dest=next<0?exit:items[next];
 if(auto)target=dest;
 if(target!==null){
 dir=Math.abs(target-x)<2?0:Math.sign(target-x);
 if(Math.abs(target-x)<3&&!auto)target=null;
 let aim=items.indexOf(target);
 if(aim>0&&Math.abs(x-target)<40&&y<height(aim)-5&&air<=.09)jump()
 }
 walk=dir!==0;if(dir)face=dir;
 vx=dir*(auto?121:110);
 x=Math.max(9,Math.min(!level&&next>=0?636:exit,x+vx*dt));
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
 for(let i=0;i<3;i++)if(!got[i]&&Math.abs(x-items[i])<(level===5?25:15)&&Math.abs(y-height(i))<22)collect(i);
 if(x>=exit-3&&got.every(Boolean)){finish();return}
 if((x>=exit-3||(!level&&x>=635))&&next>=0&&clock>toastUntil)notice('Follow the marker to the missing '+data.item.toLowerCase())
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
function pickup(a,b,i){
 let t=reduced?0:clock;
 let off=Math.round(Math.sin(t*3+i)*2);
 c.save();c.translate(a,b+off);
 if(got[i]){
 if(level===3||level===5){r(-8,-6,16,13,ink);r(-6,-4,12,9,mint);r(-2,-2,4,4,ink)}
 c.restore();return
 }
 oval(0,0,14,14,'#fff38049');
 if(!level){
 r(-12,-5,24,10,ink);r(-11,-4,22,8,'#ff9b45');r(-11,-4,22,2,cream);
 r(-8,-1,6,1,'#c26533');r(3,1,5,1,'#ac4e2d');r(9,-3,1,6,'#a45724')
 }else if(level===1){
 oval(0,0,9,10,ink);oval(0,0,7,9,gold);oval(0,0,5,7,'#ec9023');r(-1,-4,2,9,cream)
 }else if(level===2||level===4){
 r(-8,-9,16,18,ink);r(-6,-7,12,14,cream);for(let j=0;j<3;j++)r(-4,-5+j*4,8-j,2,level===2?'#4b7ed6':red)
 }else{
 r(-11,-8,22,15,ink);r(-9,-6,18,11,blue);r(-2,6,4,4,ink);r(-6,9,12,2,ink);
 r(-5,-1,10,2,ink);r(1,-3,2,6,ink)
 }
 for(let j=0;j<3;j++){let sx=Math.round(Math.cos(t*2+j*2)*16),sy=Math.round(Math.sin(t*2+j*2)*14);r(sx-1,sy,3,1,cream);r(sx,sy-1,1,3,cream)}
 c.restore()
}
function draw(){
 let t=reduced?0:clock;
 cam=Math.round(Math.max(0,Math.min(x-Math.max(74,W*.32),exit-W*.57)));
 c.drawImage(sky,-Math.floor(cam*.18),0);c.drawImage(town,-Math.floor(cam*.4),0);
 for(let i=0;i<6;i++){
 let a=Math.round((W*.54+i*12+t*4)%(W+80)-cam*.22),b=Math.floor(H*.34+Math.sin(i*8)*7);
 let h=Math.round(Math.sin(t*4+i));
 r(a,b,1,1,ink);r(a-2,b-1+h,2,1,ink);r(a+1,b-1+h,2,1,ink)
 }
 c.drawImage(road,-cam,0);
 if(level===0){
 r(648-cam,floor,96,H-floor,'#337b98');
 for(let i=0;i<24;i++)r(648-cam+(i*17+2*t)%89,floor+8+i*7%(H-floor-8),6,1,'#71dce5');
 for(let j=0;j<got.filter(Boolean).length*4;j++){
 r(648+j*8-cam,floor,7,6,'#c9653b');r(648+j*8-cam,floor,7,2,cream)
 }
 }
 for(let [a,w,h] of floors()){
 if(!level&&a>640)continue;
 r(a-cam,floor-h,w,8,ink);r(a-cam+1,floor-h,w-2,3,level===2?cream:gold);
 for(let j=4;j<w-3;j+=8)r(a+j-cam,floor-h+4,3,2,'#826055')
 }
 for(let [i,a] of [215,438,688].entries())if(!stars.has(i))star(a-cam,floor-16-starHeight(i)+Math.sin(t*4)*2);
 if(level===3||level===5){
 for(let j=0;j<3;j++){
 let a=items[j]-cam,b=floor-height(j)-16;
 r(a,b,1,floor-b+9,got[j]?mint:ink);
 r(a,floor+9,(items[j+1]||exit)-items[j],2,got[j]?'#51afb4':'#36436b');
 if(got[j])r(a+(t*80)%196,floor+9,5,2,mint)
 }
}
if(level===4){
 for(let j=0;j<17;j++){
 let a=663+j*5-cam,b=floor-4+Math.round(Math.sin(j+t*4)*2);
 oval(a,b,3,3,ink);r(a-2,b+2,5,6,ink)
 }
 for(let j=0;j<got.filter(Boolean).length;j++){
 r(755-cam+j*15,floor-35,9,-(j+1)*5,[mint,blue,gold][j])
 }
}
let gate=exit-cam;
 r(gate,floor-58,3,58,ink);r(gate+1,floor-58,1,58,cream);
 for(let j=0;j<24;j++)r(gate+3+j,floor-57+Math.sin(t*4+j*.25)*2,1,15,got.every(Boolean)?mint:red);
 for(let i=0;i<3;i++)pickup(items[i]-cam,floor-height(i)-17,i);
 let px=Math.round(x)-cam,py=floor-Math.round(y);
 oval(px,floor,8,1,ink);hero(px,py);
 if(level===5){
 let a=px-face*22,b=py-24+Math.sin(t*5)*3;
 r(a-7,b-4,14,10,ink);r(a-6,b-3,12,8,cream);r(a-4,b-2,8,5,ink);r(a-3,b,2,2,mint);r(a+1,b,2,2,mint);r(a,b-7,1,3,ink);r(a-1,b-8,3,2,red)
 }
 if(level===2)for(let i=0;i<85;i++)r((i*83+t*9)%W,(i*17+t*21)%H,1,1,cream);
 const next=got.indexOf(false),dest=next<0?exit:items[next],tx=dest-cam;
 let pointer=$('#pointer'),tag=$('#tag'),caption=$('#caption');
 tag.hidden=walk||x!==74||y>0;tag.style.left=px/W*100+'%';tag.style.top=(py-41)/H*100+'%';
 let edge=tx<24||tx>W-24;
 pointer.classList.toggle('back',edge);
 pointer.textContent=edge?(tx<24?'←':'→'):(next<0?'EXIT':data.item.toUpperCase());
 pointer.style.left=Math.max(0.13,Math.min(.87,tx/W))*100+'%';
 pointer.style.top=(edge?.56:(floor-(next<0?65:height(next)+39))/H)*100+'%';
 caption.style.opacity=Math.max(0,1-cam/80);caption.inert=cam>65;
 caption.style.transform='translateX('+(-cam/W*100)+'vw)'
}
function frame(now){
 let dt=Math.min(auto?.55:.15,(now-previous)/1000);previous=now;
 if(!dialog.open&&!transition){while(dt>0&&!dialog.open&&!transition){let d=Math.min(dt,.012);tick(d);dt-=d}draw()}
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
const work=`<h3>One click, under a minute</h3><p>At Exsitec I built a Qlik Automate workflow that installed apps, connections, scripts, automations and version control together. More than 20 customers used it.</p>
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
function finish(){
 done.add(level);
 try{localStorage.setItem('careerQuestV1',JSON.stringify({done:[...done],best}))}catch{}
 progress();tone(880);
 let last=level===5;
 panel('PASSPORT STAMP　'+(level+1)+' / 6',data.city+' cleared!',
 '<div class="reward">★ '+data.reward+' · ★ '+stars.size+'/3</div><p><strong>'+data.role+' · '+data.org+'</strong></p><p>'+data.story+'</p>'+
 (last?'<button class="next" data-open="cv">My résumé →</button><button data-open="work">Selected work</button>'+contact:
 '<button class="next" data-go="'+(level+1)+'">Travel to '+levels[level+1].city+' →</button>')+
 '<button data-open="map">Passport</button>'+(auto&&!last?'<button id="pause">Pause tour</button>':''));
 if(auto&&!last)clearTimer=setTimeout(()=>travel(level+1),10500);
 if(last)setAuto(false)
}
function travel(i){
 clearTimeout(clearTimer);stop();transition=true;
 if(dialog.open)dialog.close();
 $('#ticket').textContent=data.city.toUpperCase()+' → '+levels[i].city.toUpperCase();
 $('#flight').hidden=false;tone(659);
 setTimeout(()=>{start(i);draw();if(i===2)notice('Double jump unlocked! Tap Jump twice.');$('#flight').hidden=true;transition=false;tone(784)},reduced?30:1650)
}
function openPage(page){
 if(transition)return;
 setAuto(false);
 const links='<hr><button data-open="cv">Résumé</button><button data-open="work">Work</button><button data-open="contact">Contact</button>';
 if(page==='map')panel('CAREER QUEST　'+done.size+' / 6','My passport',
 '<p>Walk with ← → or A and D. Jump with Space or tap Jump. Tap a collectible to run and jump towards it. Collect all three, then reach the flag. Optional stars reward tricky jumps. From Luleå onward, jump again in midair. Choose a world to restart it.</p>'+
 levels.map((l,i)=>'<button class="pass '+(done.has(i)?'done':'')+'" data-go="'+i+'"><span>'+(done.has(i)?'★ ':'0'+(i+1)+'　')+l.city+'</span><em>'+l.role+(done.has(i)?' · ★ '+best[i]+'/3':'')+'</em></button>').join('')+
 '<button data-tour class="next">Watch the whole tour</button>'+links);
 if(page==='story')panel('WORLD 0'+(level+1)+'　'+data.date,data.city,'<p><strong>'+data.role+' · '+data.org+'</strong></p><p>'+data.story+'</p><button class="next" data-resume>Back to game</button>'+links);
 if(page==='cv')panel('RÉSUMÉ','Rikard Larsson','<button class="next" id="print">Print / Save PDF</button>'+contact+cv+'<button data-open="work">Selected work →</button>');
 if(page==='contact')panel('STOCKHOLM, SWEDEN','Let’s talk.','<p>Have a reporting problem, an automation idea or a role you think I’d enjoy?</p>'+contact);
 if(page==='work')panel('BI · DATA · AUTOMATION','Selected work',work+links);
 if(page==='profile')panel('BI CONSULTANT · STOCKHOLM','Rikard Larsson','<p>I started as a carpenter, investigated payments with SQL in Malta and presented AI research in Bangkok. Today I build data solutions and automate repetitive work.</p><div class="reward">★ Explorer of the Year · Exsitec</div><button data-open="map" class="next">Career passport</button>'+links)
}
function closePanel(){clearTimeout(clearTimer);setAuto(false);dialog.close();if(x>=exit-3)x=exit-32}
$('#close').onclick=closePanel;dialog.oncancel=e=>{e.preventDefault();closePanel()};dialog.onclick=e=>{if(e.target===dialog)closePanel()};
document.addEventListener('click',e=>{
 let button=e.target.closest('button');if(!button||transition)return;
 if(button.dataset.open)return openPage(button.dataset.open);
 if(button.hasAttribute('data-resume'))return closePanel();
 if(button.hasAttribute('data-tour')){setAuto(true);return travel(0)}
 if(button.dataset.go!==undefined)return travel(+button.dataset.go);
 if(button.id==='print')window.print();
 if(button.id==='pause'){clearTimeout(clearTimer);setAuto(false);button.remove()}
});
$('#auto').onclick=()=>{if(!transition){stop();setAuto(!auto)}};
const controls={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump'};
function press(k){
 if(dialog.open||transition)return;
 setAuto(false);target=null;$('#'+k).classList.add('down');
 if(k==='jump')jump();else keys.add(k)
}
function release(k){keys.delete(k);$('#'+k).classList.remove('down')}
onkeydown=e=>{
 let k=controls[e.code];if(!k||e.metaKey||e.ctrlKey||dialog.open)return;
 if(e.code==='Space'&&document.activeElement.matches('button:focus-visible')&&!keys.size)return;
 e.preventDefault();if(!e.repeat)press(k)
};
onkeyup=e=>{if(controls[e.code])release(controls[e.code])};onblur=stop;
for(let b of document.querySelectorAll('#buttons button')){
 b.onpointerdown=e=>{
 e.preventDefault();if(transition)return;b.setPointerCapture(e.pointerId);press(b.id);
 if(b.id!=='jump'){face=b.id==='left'?-1:1;x=Math.max(9,Math.min(!level&&!got.every(Boolean)?636:exit,x+face*4))}
 };
 b.onlostpointercapture=()=>release(b.id);
 b.onclick=e=>{if(e.detail===0){press(b.id);setTimeout(()=>release(b.id),140)}}
}
scene.onclick=e=>{
 if(transition)return;
 let rect=scene.getBoundingClientRect(),at=(e.clientX-rect.left)/rect.width*W+cam;
 stop();setAuto(false);
 let i=items.findIndex((a,k)=>Math.abs(at-a)<23&&!got[k]);
 if(i>=0){target=items[i];if(i>0&&Math.abs(x-target)<43)jump()}
 else target=Math.max(9,Math.min(exit,at))
};
start(0);
new ResizeObserver(()=>{resize();draw()}).observe(scene);
requestAnimationFrame(frame)
