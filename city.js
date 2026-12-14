'use strict';
const $=q=>document.querySelector(q),canvas=$('canvas'),ctx=canvas.getContext('2d'),dialog=$('dialog');
const ink='#142b3c',white='#fffae5',lime='#c6fa47',red='#ff623c',blue='#71ceec';
const sites=[
 ['Software Factory',-6,-6,89,-3,-5],['Databricks',-6,5,52,-3,5],['dbt Studio',5,-6,58,5,-3],['Qlik Lab',0,7,48,0,4],['Grok Bot',7,0,49,4,0]
];
const visited=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let c=ctx,night=false,time=0,seed=1,land,sky;
function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
function xy(u,v,z=0){return [Math.round(240+(u-v)*10),Math.round(201+(u+v)*5-z)]}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function poly(points,color,stroke){
 c.beginPath();for(let point of points)c.lineTo(...point);c.closePath();c.fillStyle=color;c.fill();
 if(stroke){c.lineWidth=1.35;c.lineJoin='round';c.strokeStyle=stroke;c.stroke()}
}
function line(a,b,color,w=1){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function oval(x,y,w,h,col){
 for(let j=-h;j<=h;j++){let t=Math.round(w*Math.sqrt(1-j*j/(h*h)));rect(x-t,y+j,t*2+1,1,col)}
}
const stone=['#fff6d5','#ffcb8b','#c37861'],steel=['#7298a6','#426383','#243e5e'],glass=['#aef8ff','#51c7db','#2c738c'],rust=['#ffac67','#f66034','#b83b35'],green=['#cff572','#8dce44','#468e49'];
function box(u,v,w,d,z,h,pal,edge=ink){
 let a=xy(u,v,z+h),b=xy(u+w,v,z+h),e=xy(u+w,v+d,z+h),f=xy(u,v+d,z+h),
 down=p=>[p[0],p[1]+h];
 if(h){poly([f,e,down(e),down(f)],pal[1],edge);poly([e,b,down(b),down(e)],pal[2],edge)}
 poly([a,b,e,f],pal[0],edge)
}
function cache(fn){
 const tmp=document.createElement('canvas');tmp.width=480;tmp.height=370;c=tmp.getContext('2d');fn();c=ctx;return tmp
}
function backdrop(){
 if(night){
 for(let j=0;j<90;j++)rect(random(470),random(335),1+random(2),1,white);
 }
 oval(345,80,40,40,night?'#fff5b4':'#ffce5b');
 if(night)oval(361,72,37,37,'#303563');
 for(let [x,y,s] of [[85,84,1],[418,144,.72],[103,304,.72],[367,312,1],[172,47,.57]]){
 c.save();c.translate(x,y);c.scale(s,s);
 let light=night?'#616099':white,shade=night?'#48487c':'#d6f3ff';
 for(let j=0;j<2;j++){
 let color=j?light:shade,dy=j?-4:1;
 rect(-46,dy,96,5,color);rect(-34,dy-6,69,7,color);rect(-23,dy-11,49,7,color);
 rect(-12,dy-18,24,10,color);rect(-6,dy-22,12,5,color);rect(21,dy-9,9,5,color)
 }rect(36,9,24,2,light);rect(-56,-11,13,2,light);c.restore();
 }
}
function tree(u,v,h=16){
 let [x,y]=xy(u,v);oval(x+3,y,6,2,'#35764777');rect(x-1,y-9,3,10,ink);
 for(let j=0;j<3;j++){
 let w=7-j*2,b=y-6-j*5;
 poly([[x-w,b],[x,b-h*.65],[x+w,b],[x,b+3]],'#206451',ink);
 poly([[x-w+1,b],[x,b-h*.65+1],[x,b+1]],j===2?'#a7e249':'#50ac49')
 }
}
function ground(){
 box(-10,-10,20,20,-28,24,['#89808a','#946252','#644861']);
 for(let i=-10;i<10;i++){
 for(let side of [0,1]){
 let [x,y]=side?xy(10,i+.5):xy(i+.5,10);
 let h=random(10)+8;
 poly([[x-5,y+14],[x+5,y+14],[x+4,y+h+16],[x,y+h+20],[x-5,y+h+15]],side?'#543854':'#764d49');
 rect(x,y+random(12)+8,3,3,'#f4a35a77')
 }}
 box(-10,-10,20,20,-8,8,green);
 for(let u=-10;u<10;u++)for(let v=-10;v<10;v++){
 let road=Math.abs(u+.5)<1||Math.abs(v+.5)<1||Math.abs(u+.5)<7&&Math.abs(v+.5)<7&&(Math.abs(u+.5)<3||Math.abs(v+.5)<3);
 let col=road?['#ffdf9a','#ffdf9a','#ffe8aa']:['#8fd350','#9ade53','#a2df56'];
 box(u,v,1,1,0,0,[col[random(3)]],false);
 let [x,y]=xy(u+.5,v+.5);rect(x,y,2,1,road?'#eeb877':'#62ad41');
 if(!road&&random(5)===1)rect(x+3,y-1,2,2,random(2)?white:'#ffc446')
 }
 for(let u=-9;u<10;u+=2){
 if(Math.abs(u)>1){tree(u,-9.2);tree(-9.2,u)}
 }
 for(let [x,y] of [[-8,8],[-7,8],[-5,9],[5,7],[7,6],[9,5],[-5,-1.7],[1.8,-6],[8,-8],[9,-7],[-8,-2],[3,8],[-3,8],[8,3],[8,-3]])tree(x,y);
 for(let j=-8;j<9;j+=2){
 if(Math.abs(j)<2)continue;
 for(let side of [0,1]){
 let [x,y]=side?xy(9.8,j):xy(j,9.8);
 rect(x-1,y-4,2,5,ink);line([x,y-4],[x+18,y+(side?-13:5)],ink)
 }}
 for(let j of [-7,6])for(let [u,v] of [[j,-1.6],[-1.6,j]]){
 let [x,y]=xy(u,v);rect(x-1,y-16,2,16,ink);rect(x-3,y-21,6,7,ink);rect(x-2,y-20,4,4,'#ffec76');rect(x-1,y-23,2,3,ink)
 }
}
function tower(i){
 let [,u,v]=sites[i],p=[stone,rust,glass,stone,steel][i],h=[30,22,32,21,19][i];
 let [x,y]=xy(u,v);
 oval(x+7,y+6,44,16,'#2d543d44');
 if(i===0)for(let k of [-1,1]){
 let [a,b]=xy(u+k,v-1.6),height=k===1?61:72;
 rect(a-7,b-height,14,height,ink);rect(a-6,b-height,12,height,'#b63c30');rect(a-6,b-height,7,height,red);
 for(let j=6;j<height;j+=14){rect(a-6,b-height+j,12,6,'#cfb699');rect(a-6,b-height+j,7,6,white)}
 rect(a-8,b-height,16,4,ink);rect(a-7,b-height,14,2,'#959593')
 }
 box(u-2,v-2,4,4,0,h,p);
 for(let j=0;j<4;j++)for(let k=0;k<(h>25?2:1);k++){
 let z=6+k*10;
 box(u-1.85+j,v+2,.65,.08,z,7,night?['#ffcb64','#ffeb78','#fff29a']:steel);
 box(u+2,v-1.85+j,.08,.65,z,7,night?stone:glass)
 }
 box(u-2.15,v-2.15,4.3,4.3,h,3,steel);
 if(i===0){
 for(let j=0;j<3;j++){
 let a=u-2+j*1.35;
 poly([xy(a,v+2,h+3),xy(a+1.35,v+2,h+12),xy(a+1.35,v+2,h+3)],white,ink);
 poly([xy(a,v+2,h+3),xy(a,v-2,h+3),xy(a+1.35,v-2,h+12),xy(a+1.35,v+2,h+12)],'#4b8eaa',ink)
 }
 }
 if(i===1)for(let j=0;j<3;j++)box(u-1.4,v-1.4,2.8,2.8,h+3+j*5,3,rust);
 if(i===2){
 box(u-1.25,v-1.25,2.5,2.5,h+3,7,stone);
 for(let j=0;j<4;j++)line([x,y-49],[x+(j%2?9:-9),y-49+(j<2?-6:6)],red,4)
 }
 if(i===3){
 for(let j=0;j<3;j++)box(u-1.6+j,v-.5,.8,1,h+3,6+6*j,green)
 }
 if(i===4){
 rect(x-17,y-41,34,19,ink);rect(x-15,y-39,30,15,'#486f87');rect(x-12,y-37,24,11,ink);
 rect(x-1,y-48,2,8,ink);rect(x-2,y-49,4,4,red);
 for(let k of [-18,15])rect(x+k,y-37,4,9,white)
 }
 let right=i===0||i===1;
 if(right)box(u+2,v-.6,.2,1.2,0,14,steel);else box(u-.6,v+2,1.2,.2,0,14,steel);
 let door=right?xy(u+2.25,v,0):xy(u,v+2.25,0);
 rect(door[0]-2,door[1]-9,4,4,lime)
}
let pos=[0,0],route=[],goal=null,walking=false,look=1,follow=[-1,1],last=0;
function hero(){
 let [x,y]=xy(...pos),[a,b]=xy(...follow);
 oval(a,b,6,2,'#24355366');b-=11+Math.round(Math.sin(time*4)*2);
 rect(a-6,b-4,12,9,ink);rect(a-5,b-3,10,7,white);rect(a-4,b-2,8,4,ink);
 rect(a-2,b-1,1,2,blue);rect(a+1,b-1,1,2,blue);rect(a,b-7,1,3,ink);rect(a-1,b-8,3,2,red);
 oval(x,y,8,3,'#24355377');
 c.save();c.translate(x,y);c.scale(look,1);
 let step=walking?Math.sin(time*19):0;
 for(let j of [-1,1]){
 let k=j*3+Math.round(step*2),up=Math.min(0,Math.round(j*step*3));
 rect(k-2,-7+up,5,7,ink);rect(k-1,-2+up,4,1,white)
 }
 c.translate(0,Math.round(Math.abs(step)*-2));
 rect(-6,-15,12,10,ink);rect(-5,-14,10,8,lime);rect(-7,-13,4,7,ink);rect(-6,-12,2,4,'#74b942');
 rect(-7,-24,14,11,ink);rect(-5,-26,10,3,ink);rect(-3,-22,9,7,'#ffbd7e');rect(3,-21,2,3,ink);
 rect(-4,-24,11,3,'#804032');rect(-2,-24,10,2,ink);rect(-7,-21,5,7,ink);rect(-6,-20,3,5,lime);c.restore()
}
const pins=sites.map(([name,u,v,h],i)=>{
 let [x,y]=xy(u,v,h),el=document.createElement('button');el.className='pin';
 el.style.left=x/4.8+'%';el.style.top=y/3.7+'%';el.onclick=()=>travel(i);
 $('#pins').append(el);return el
});
function rebuild(){
 seed=24;sky=cache(backdrop);seed=73;land=cache(ground)
}
function draw(){
 c.clearRect(0,0,480,370);c.drawImage(sky,0,0);
 for(let j=0;j<5;j++){
 let x=18+(time*7+j*11)%417,y=132+Math.sin(j*4)*6;
 line([x-3,y-2],[x,y],ink);line([x,y],[x+3,y-2],ink)
 }
 c.drawImage(land,0,0);
 for(let j=0;j<22;j++){
 let x=228+j,y=300-Math.abs(11-j)*.5;
 rect(x,y,1,48+Math.floor(Math.sin(j*5+time*5)*4),['#5cc4e1','#9ee8f6','#56b3da'][j%3]);
 rect(x,y+(time*31+j*19)%44,1,4,white)
 }
 for(let j=0;j<7;j++)oval(214+j*8,350+Math.round(3*Math.sin(time*2+j)),10,6,night?'#786fa5':white);
 for(let k of [-1,1]){
 let [x,y]=xy(-6+k,-7.6,k===1?61:72);
 for(let j=0;j<5;j++){
 let t=(time*11+j*8)%40;
 oval(Math.round(x+t*.58),Math.round(y-t),3+Math.floor(t/6),3+Math.floor(t/10),'#fffbdd99')
 }}
 let painted=false;
 sites.forEach((s,i)=>{
 if(!painted&&pos[0]+pos[1]<s[1]+s[2]){hero();painted=true}
 tower(i);
 if(i===4){let [x,y]=xy(s[1],s[2]);for(let k of [-6,3])rect(x+k,y-34,3,time%3<.15?1:5,lime)}
 });
 if(!painted)hero();
 let [x,y]=xy(...pos,30);$('#hint').style.left=x/4.8+'%';$('#hint').style.top=y/3.7+'%';
 $('#hint').textContent=walking?'':nearest()>=0?'ENTER':visited.size===0?'YOU':'';
 pins.forEach((b,i)=>b.classList.toggle('active',i===goal||nearest()===i))
}
function free(u,v){
 return Math.max(Math.abs(u),Math.abs(v))<=9&&!sites.some(([,a,b])=>Math.abs(u-a)<2.6&&Math.abs(v-b)<2.6)
}
function nearest(){return sites.findIndex(([,a,b])=>Math.hypot(pos[0]-a,pos[1]-b)<4.2)}
function path(u,v){
 const start=pos.map(Math.round),queue=[[start]],seen=new Set();let best=[],score=Infinity;
 for(let seq of queue){
 let [a,b]=seq.at(-1),d=Math.hypot(a-u,b-v);
 if(d<score){score=d;best=seq;if(!d)break}
 for(let [x,y] of [[a-1,b],[a+1,b],[a,b+1],[a,b-1]]){
 let key=x+','+y;
 if(free(x,y)&&!seen.has(key)){seen.add(key);queue.push([...seq,[x,y]])}
 }
 }
 return best
}
let depart=0,steps=0;
let automatic=false,held=new Set(),stick=[0,0],timer;
function stop(){goal=null;route=[];held.clear();stick=[0,0];walking=false;clearTimeout(timer)}
function travel(i,tour=false){
 stop();automatic=tour;if(dialog.open)dialog.close();
 goal=i;route=path(sites[i][4],sites[i][5]);depart=performance.now();steps=route.length;tone(392)
}
function update(dt){
 let [x,y]=stick;
 x+=Number(held.has('right'))-Number(held.has('left'));
 y+=Number(held.has('down'))-Number(held.has('up'));
 let a=x+y,b=y-x;
 walking=false;
 if(a||b){
 route=[];goal=null;automatic=false;
 let scale=dt*6/Math.hypot(a,b);
 if(free(pos[0]+a*scale,pos[1]))pos[0]+=a*scale;
 if(free(pos[0],pos[1]+b*scale))pos[1]+=b*scale;
 walking=true;if(x)look=Math.sign(x)
 }else if(route.length){
 if(goal!==null){
 let progress=reduced?1:Math.min(1,(performance.now()-depart)/(automatic?1250:780));
 let index=progress*(steps-1),from=route[Math.floor(index)],to=route[Math.ceil(index)];
 pos=from.map((n,j)=>n+(to[j]-n)*(index%1));
 walking=true;look=Math.sign(to[0]-from[0]-to[1]+from[1])||look;
 if(progress===1)show(goal)
 }else{
 let [u,v]=route[0],du=u-pos[0],dv=v-pos[1],d=Math.hypot(du,dv),step=dt*(automatic?10:13);
 if(d<step||reduced){pos=route.shift();if(reduced&&route.length){pos=route.at(-1);route=[]}}
 else{pos[0]+=du*step/d;pos[1]+=dv*step/d;look=Math.sign(du-dv)||look}
 walking=true;
 }
 }
 for(let j=0;j<2;j++)follow[j]+=(pos[j]+(j?1:-1)-follow[j])*Math.min(1,dt*6)
}
function frame(now){
 let dt=Math.min(.06,(now-last)/1000);last=now;
 if(!dialog.open){if(!reduced||walking)time+=dt;update(dt);draw()}
 requestAnimationFrame(frame)
}
canvas.onclick=e=>{
 let bounds=canvas.getBoundingClientRect(),x=(e.clientX-bounds.left)/bounds.width*480,y=(e.clientY-bounds.top)/bounds.height*370;
 let i=sites.findIndex(([,a,b,h])=>{let [m,n]=xy(a,b);return Math.abs(m-x)<40&&y>n-h&&y<n+17});
 if(i>=0)return travel(i);
 stop();automatic=false;
 route=path(Math.round((x-240)/20+(y-201)/10),Math.round((y-201)/10-(x-240)/20))
};
const pad=$('#pad'),knob=$('#pad span');
function drag(e){
 let r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.max(16,Math.hypot(x,y));
 stick=[x/d,y/d];knob.style.transform='translate('+x/d*16+'px,'+y/d*16+'px)'
}
pad.onpointerdown=e=>{stop();pad.setPointerCapture(e.pointerId);drag(e)};
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))drag(e)};
pad.onlostpointercapture=()=>{stick=[0,0];knob.style.transform=''};
const controls={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down'};
onkeydown=e=>{
 if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(controls[e.code]){e.preventDefault();held.add(controls[e.code])}
 if(e.code==='KeyE'&&!e.repeat)$('#enter').click()
};
onkeyup=e=>held.delete(controls[e.code]);onblur=()=>{held.clear();stick=[0,0]};
$('#enter').onclick=()=>show(nearest()<0?'map':nearest());
$('#tour').onclick=()=>travel(0,true);
$('#brand').onclick=()=>{stop();pos=[0,0];automatic=false};
$('#time').onclick=e=>{night=!night;document.body.classList.toggle('night',night);e.currentTarget.textContent=night?'☀ Day':'☾ Night';rebuild()};
let audio,sound=false;
function tone(freq){
 if(!audio||!sound)return;
 let o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.value=freq;
 o.connect(g).connect(audio.destination);g.gain.value=.1;g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.24);o.start();o.stop(audio.currentTime+.25)
}
$('#sound').onclick=e=>{
 audio??=new AudioContext();audio.resume();sound=!sound;e.currentTarget.setAttribute('aria-pressed',sound);
 $('#waves').setAttribute('d',sound?'M14 7Q18 11 14 15M17 4Q24 11 17 18':'M14 8l6 6m0-6-6 6');tone(540)
};
function mark(){
 $('#progress span').innerHTML=sites.map((_,i)=>'<i class="'+(visited.has(i)?'done':'')+'"></i>').join('');
 $('#progress b').textContent=visited.size+' / 5';
 pins.forEach((b,i)=>{b.innerHTML='<b>'+(visited.has(i)?'✓':'0'+(i+1))+'</b>'+sites[i][0];b.classList.toggle('done',visited.has(i))})
}
const sample=[{id:1,value:1200},{id:2,value:800},{id:2,value:800},{id:3,value:400}];
let platform='Databricks',dedupe=false,checks=false;
function pipeline(){
 let rows=dedupe?sample.filter((r,i)=>sample.findIndex(s=>s.id===r.id)===i):sample;
 let total=rows.reduce((sum,r)=>sum+r.value,0),duplicate=new Set(rows.map(r=>r.id)).size!==rows.length;
 return {total,duplicate,blocked:checks&&duplicate}
}
const workflow=['<strong>1 · Publish</strong> a sample release. My real Qlik workflow uses a webhook, Qlik Cloud APIs and Python to check published apps. In this game the goal is to catch duplicate orders before a dashboard updates.',
 '<strong>2 · Inspect the feed.</strong> I want the same answer whether the data lives in Databricks or another platform. Switch the simulated compute engine. A duplicate order crosses the boundary with us.',
 '<strong>3 · Define the grain.</strong> One row should represent one order. In this sample the importer replayed an identical event. Use a dbt model to remove the exact repeat and keep a uniqueness test on the order ID.',
 '<strong>4 · Read the dashboard.</strong> A chart can make the wrong number look convincing. I trace it back to the source before trusting it. Change the model upstream and the total here changes too.',
 '<strong>5 · Hand off the repetition.</strong> I use Grok Bot to explore how much of my routine I can automate. In this simulation it prepares a release note. I keep the decision to publish.'];
const lessons=[
 'I’d run checks on every change and send failures to the people who can fix them. My Qlik implementation opens GitHub issues.',
 'Storage, permissions and SQL syntax can change in a migration. The definition of an order and the expected total should survive it.',
 'In production I’d check the source first. Two legitimate line items can share an order ID. Removing them blindly would lose revenue.',
 'My rule for adapting quickly is to test the assumption. When I benchmarked three Qlik filters on 10 million rows, just 0.27 seconds separated them.',
 'The most useful automation often ends with a question. Does the person responsible have enough evidence to approve this change?'];
function panel(i){
 let {total,duplicate,blocked}=pipeline(),sum=total.toLocaleString('en-US')+' SEK';
 let options=[
 '<button data-action="check" aria-pressed="'+checks+'">'+(checks?'Disable':'Enable')+' quality gate</button><button data-action="run">Test release</button>',
 ['Databricks','Snowflake'].map(n=>'<button data-engine="'+n+'" aria-pressed="'+(platform===n)+'">'+n+'</button>').join(''),
 '<button data-action="dedupe" aria-pressed="'+dedupe+'">'+(dedupe?'Restore raw rows':'Remove identical replay')+'</button>',
 '<button data-go="2">Edit dbt model</button><button data-action="quiz">Try my benchmark quiz</button>',
 '<button data-action="draft">Draft release note</button><button data-action="reset">Reset sample</button>'
 ][i];
 let result=[
 checks?(blocked?'STOP · Order 2 appears twice.':'PASS · Order IDs are unique.'):'Gate off · No checks running.',
 platform+' · Input rows<br>#1　1,200　 #2　800　 #2　800　 #3　400<br>Expected total　2,400 SEK',
 (dedupe?'SELECT DISTINCT *':'SELECT *')+' FROM orders<br>unique(order_id) → '+(duplicate?'FAIL · Order 2 repeats':'PASS · 3 orders'),
 blocked?'Refresh blocked · Duplicate order ID.':sum+(duplicate?' · 800 SEK too high':' · Reconciled ✓'),
 (duplicate?'One duplicate remains.':'All three orders reconcile.')+' '+(checks?'Quality gate on.':'Quality gate off.')
 ][i];
 return '<p>'+workflow[i]+'</p><div id="options">'+options+'</div><output aria-live="polite">'+result+'</output><p>'+lessons[i]+'</p>'+(['<a href="posts/cicd-checks-qlik-automate.html">My Qlik CI/CD workflow →</a>','','','<a href="posts/match-vs-equals-benchmark.html">Read the benchmark →</a>',''][i])
}
const contact='<a href="mailto:rikard.larsson@kolibrivision.se">Email Rikard →</a><a href="https://www.linkedin.com/in/kr-larsson/">LinkedIn →</a>';
const shorts=[
 'A release is about to go out. My bot turns on the quality gate. Something fails. Let’s follow the numbers.',
 'Order 2 arrived twice. Switching engines leaves the duplicate intact. Tools change quickly. The meaning of an order has to travel with the data.',
 'The two events are identical replays. My bot removes one and checks that every order ID is unique.',
 'Three orders. 2,400 SEK. The result now agrees with the source. That’s the test I want to keep when the stack changes.',
 'Grok Bot prepares the release summary. I review it before anything goes out. That’s my approach to automation in miniature.'
];
let current=null;
function show(page){
 stop();current=page;tone(523);let title,body,label='RIKARD LARSSON / STOCKHOLM';
 if(typeof page==='number'){
 visited.add(page);mark();title=sites[page][0];
 label=(automatic?'BOT TOUR':'SIMULATION')+'　0'+(page+1)+' / 05';
 if(automatic){
 checks=true;dedupe=page>=2;
 body='<p>'+shorts[page]+'</p><output>'+['Quality gate → Failed','4 rows → 3 unique IDs','dbt model → Test passed','Qlik → 2,400 SEK','Draft ready → Awaiting review'][page]+'</output><button data-action="pause">Explore this stop</button>';
 timer=setTimeout(()=>page===4?show('finish'):travel(page+1,true),7400)
 }else body=panel(page);
 body+='<hr><button class="next" data-action="next">'+(page===4?'See result':sites[page+1][0])+' →</button><button data-page="map">City map</button>'
 }else{
 automatic=false;
 if(page==='map'){
 title='Qlikard City';body='<p>Follow one order feed through five buildings. Find the duplicate, fix the total and prepare a release.</p>'+sites.map(([n],i)=>'<button class="row" data-go="'+i+'"><span>0'+(i+1)+'　'+n+'</span>'+(visited.has(i)?'✓':'→')+'</button>').join('')+'<hr><button data-page="cv">Résumé</button><button data-page="notes">Field notes</button><button data-action="tour">Bot tour</button>'
 }else if(page==='cv'){
 title='Rikard Larsson';body='<p><strong>Business intelligence consultant · Kolibri Vision</strong><br>Stockholm, Sweden</p><p>I build Qlik data models, dashboards and automation workflows. I started in Qlik and now use AI agents to tackle repetitive work around development and consulting.</p><p><strong>How I adapt</strong><br>I keep the business rules and tests independent of the tools where possible. My city demo uses Databricks, dbt and Qlik to illustrate how I’d carry a metric across platforms.</p><p><strong>Selected work</strong></p><p>Automated Qlik app checks with Python, Qlik Cloud APIs and GitHub issue creation.</p><p>Benchmarked three filter expressions over 45 runs on 10 million rows. The spread was only 0.27 seconds.</p><p>Built a browser-based thumbnail generator that keeps user files local.</p>'+contact+'<button id="print" data-action="print">Print / Save PDF</button>'
 }else if(page==='notes'){
 title='Field notes';body='<p>Experiments I ran and tools I built. These are the details I’d want to see before adopting someone else’s advice.</p><a class="row" href="posts/match-vs-equals-benchmark.html">45 runs, 10 million rows and a near tie →</a><a class="row" href="posts/cicd-checks-qlik-automate.html">Automated quality gates for Qlik apps →</a><a class="row" href="tools.html">My thumbnail generator →</a><a href="writing.html">Open the archive →</a>'
 }else if(page==='finish'){
 let {duplicate}=pipeline();title=duplicate?'One more check.':checks?'Ready for review.':'Protect the next run.';
 body='<p>'+(duplicate?'The sample still counts order 2 twice. Open dbt Studio and remove the identical replay.':checks?'Your pipeline caught the duplicate, and the total is now 2,400 SEK. You’ve just explored how I work. Keep the tests, adapt the tools, automate the repetition.':'The total reconciles. Switch on the quality gate to catch a future replay.')+'</p>'+(duplicate?'<button data-go="2">Fix the model</button>':checks?'<button data-page="cv">My résumé</button>':'<button data-go="0">Enable checks</button>')+contact
 }else{title='Let’s talk.';body='<p>What still takes you two hours every Monday? I’d love to hear what you’ve already tried.</p>'+contact}
 }
 $('article').innerHTML='<div class="tag">'+label+'</div><h2 id="heading">'+title+'</h2>'+body;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;$('#close').focus()
}
function closePanel(){stop();automatic=false;dialog.close()}
$('#close').onclick=closePanel;dialog.oncancel=()=>{stop();automatic=false};
dialog.onclick=e=>{if(e.target===dialog)closePanel()};
document.addEventListener('click',e=>{
 let button=e.target.closest('button');if(!button)return;
 let {page,go,engine,action}=button.dataset;
 if(page)return show(page);
 if(go!==undefined)return travel(+go);
 if(!action&&!engine)return;
 tone(660);
 if(engine){platform=engine;return show(1)}
 let state=pipeline(),out=$('output');
 switch(action){
 case 'tour':return travel(0,true);
 case 'pause':automatic=false;return show(current);
 case 'print':return window.print();
 case 'next':return current===4?show('finish'):travel(current+1,automatic);
 case 'check':checks=!checks;return show(0);
 case 'dedupe':dedupe=!dedupe;return show(2);
 case 'reset':checks=dedupe=false;platform='Databricks';return show(4);
 case 'run':out.textContent=state.blocked?'Issue preview → Duplicate order 2. Refresh stopped.':!checks?'Unchecked release → '+state.total+' SEK. Are you sure?':'Passed → 2,400 SEK ready for review.';break;
 case 'draft':out.textContent='Grok Bot · Sample draft — '+platform+' / '+(state.duplicate?'Hold release. Order 2 repeats and overstates revenue by 800 SEK.':checks?'Three unique orders. Total 2,400 SEK. Please approve the refresh.':'Total 2,400 SEK. Enable checks before release.');break;
 case 'quiz':out.innerHTML='Which filter was fastest on average?<br>'+['Match()','=','MixMatch()'].map((l,i)=>'<button data-action="answer" data-id="'+i+'">'+l+'</button>').join('');break;
 case 'answer':out.textContent=(button.dataset.id==='0'?'Correct! ':'Close! ')+'Match() 8.13 s · = 8.33 s · MixMatch() 8.40 s.';break
 }
});
rebuild();mark();requestAnimationFrame(frame)
