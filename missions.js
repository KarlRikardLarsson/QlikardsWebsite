'use strict';
// Each mission owns its puzzle state. The side-scroller resumes after a solve.
let job,building=false,playing=false,robotTimer,guideTimer,showTimer;
const worksite=()=>[615,388,470,504,696,477][level];
const beamWidths=[24,40,32];
const cases=[
 {ticket:'Mira sees two €48 charges for order A12.',rows:[['A12','€48','Settled'],['A12','€48','Reversed'],['A21','€48','Settled']],ids:'01',answer:1,why:'The second entry was reversed. Only one €48 payment settled.'},
 {ticket:'Leo paid €72 once for order B07. His bank lists two charges.',rows:[['B07','€72','Settled'],['B70','€72','Pending'],['B07','€72','Settled']],ids:'02',answer:0,why:'Two payments settled for the same order. Flag the extra one for review.'},
 {ticket:'Ava’s €35 order C24 still shows as unpaid.',rows:[['C42','€35','Settled'],['C24','€35','Pending'],['C24','€35','Declined']],ids:'12',answer:2,why:'One attempt failed and the other is still pending. No settlement yet.'}
];
const slides=['Problem','Evidence','Takeaway'];
const patterns=[[0,2,1]];
const solution=[10,12,6,12,6,9,5,5,3,10,9,3];
const initial=[5,6,6,12,6,9,5,5,3,5,9,3];
const lab=[[12,0],[28,0],[42,0],[54,0],[61,1],[74,1],[83,1],[98,1]];
const moves={U:-5,D:5,L:-1,R:1};
const arrows={U:'↑',R:'→',D:'↓',L:'←'};
const walls=[1,3,5,11,13,16,19];
const routeCode='RRUUURRU';
function resetJob(){
 cancelTimers();building=playing=false;
 job={won:false,dismissed:false,round:0,built:level===0?64:0,hook:716,beam:0,msg:'',caseIndex:Math.floor(Math.random()*cases.length),sel:[],matched:false,threshold:35,
 tiles:initial.slice(),step:0,busy:false,program:['R','R','U','U'],bot:20,visited:[],pc:0}
}
function cancelTimers(){
 clearTimeout(robotTimer);clearTimeout(guideTimer);clearTimeout(showTimer)
}
function leaveJob(){
 clearTimeout(factoryTimer);if(job)job.factory=false;
 cancelTimers();
 if(!job)return;

 if(playing||building){
 job.lowering=false;job.dismissed=true;job.observed=false;job.busy=false;job.step=0;job.msg='';
 $('#rig').hidden=true;$('#buttons').hidden=false;$('#mission').hidden=false;
 dialog.classList.remove('play');playing=building=false;
 }
}
function beginJob(){
 dismissSpeech();
 if(job.won||transition||playing||building)return;
 stop();x=worksite();y=vy=0;face=1;$('#toast').textContent='';
 if(level===0){
 building=true;$('#rig').hidden=false;$('#buttons').hidden=true;$('#mission').hidden=true;
 rigUI()
 }else{
 playing=true;dialog.classList.add('play');renderJob()
 }
 guide()
}
function drawStation(a,b){
 r(a-17,b-28,34,28,ink);r(a-15,b-26,30,18,cream);
 r(a-13,b-24,26,14,'#2c4667');r(a-12,b-5,24,2,gold);
 for(let j=0;j<3;j++)r(a-8+j*6,b-13,4,-3-j*3,mint);
 r(a,b-36,2,8,ink);r(a-1,b-39,4,4,red)
}
function complete(message){
 leaveJob();job.won=true;
 if(dialog.open)dialog.close();
 target=exit;job.dash=true;job.launch=clock;
 progress();tone(930);notice(message)
}
const beamAim=()=>728;
function rigUI(){
 const rig=$('#rig');
 rig.innerHTML='<div><small>FINAL SPAN</small><strong id="readout"></strong></div>'+
 '<div class="wood">'+[24,32,40].map(n=>'<button data-op="beam'+n+'" aria-pressed="'+(beamWidths[job.beam]===n)+'">'+n/8+' m</button>').join('')+'</div>'+
 '<div class="drive"><button data-op="left" aria-label="Crane left">←</button><button data-op="right" aria-label="Crane right">→</button><button class="drop" data-op="drop">Drop ↓</button><button data-op="exit" aria-label="Leave crane">×</button></div>';
 readout()
}
function readout(){
 let delta=beamAim()-job.hook;
 $('#readout').textContent='Fit 4 m  ·  '+(delta?(delta<0?'← ':'→ ')+Math.abs(delta)/8+' m':'Aligned ✓')
}
function setHook(n){
 if(job.lowering)return;
 job.hook=Math.min(744,Math.max(648,Math.round(n/4)*4));readout()
}
function drawCrane(){
 const rail=floor-103,hook=job.hook-cam,beam=beamWidths[job.beam],aim=beamAim()-cam,goalWidth=32;
 r(632-cam,rail,129,8,ink);r(633-cam,rail+1,127,5,gold);
 for(let i=0;i<15;i++)r(636-cam+i*8,rail+2,4,3,'#d37631');
 r(hook-9,rail-2,18,13,ink);r(hook-7,rail,14,9,red);
 const dy=job.lowering?Math.min(46,Math.round((performance.now()-job.startDrop)/6)):0;
 for(let offset of [-4,4])r(hook+offset,rail+10,1,32+dy,ink);
 c.save();c.translate(0,dy);
 r(hook-6,rail+40,13,6,ink);r(hook-5,rail+41,11,3,gold);
 for(let j=0;j<11;j++)for(let dir of [-1,1])r(hook+dir*Math.round(j*(beam/2-2)/10),rail+46+j,1,2,ink);
 r(hook-beam/2,rail+56,beam,9,ink);r(hook-beam/2+1,rail+57,beam-2,6,'#eb8736');
 for(let a=1;a<beam;a+=8)r(hook-beam/2+a,rail+57,6,2,cream);
 c.restore();
 const good=aim===hook&&beam===goalWidth;
 for(let j=0;j<35;j+=4)r(hook,floor-35+j,1,2,good?mint:cream);
 r(aim-goalWidth/2,floor-2,goalWidth,10,ink);
 r(aim-goalWidth/2+1,floor,goalWidth-2,6,good?mint:'#379cae');
 for(let j=0;j<goalWidth;j+=4)r(aim-goalWidth/2+j,floor-2,2,2,mint);
 for(let side of [-1,1])r(aim+side*goalWidth/2-1,floor-5,2,15,mint)
}
function operate(action){
 if(action==='exit'){leaveJob();setAuto(false);return}
 if(job.lowering)return;
 if(action.startsWith('beam')){job.beam=beamWidths.indexOf(+action.slice(4));rigUI()}
 if(action==='left'||action==='right')setHook(job.hook+(action==='left'?-4:4));
 if(action!=='drop')return;
 if(job.beam!==2){notice('Choose the matching beam length');tone(160);return}
 if(job.hook!==beamAim()){notice('Line the cable up with the gap');tone(160);return}
 job.lowering=true;job.busy=true;job.startDrop=performance.now();
 showTimer=setTimeout(()=>{
 job.lowering=false;job.busy=false;
 job.built=96;complete('Bridge complete!');
 },reduced?30:300)
}
function pressBtn(action,label,cls=''){
 return '<button class="'+cls+'" data-act="'+action+'">'+label+'</button>'
}
function payment(){
 const item=cases[job.caseIndex];
 return '<p>'+item.ticket+'</p><div class="ledger"><small>ORDER　 /　 VALUE　 /　 STATUS</small>'+
 item.rows.map(([id,n,status],i)=>pressBtn('row'+i,'<b>'+id+'</b><span>'+n+'</span><span>'+status+'</span>',job.sel.includes(i)?'picked':'')).join('')+'</div>'+
 (!job.matched?'<p>Mark both entries for the customer’s order, then choose how to resolve it.</p>':
 '<div class="choices">'+['Flag duplicate settlement','Confirm one payment','Monitor pending payment'].map((v,i)=>pressBtn('resolve'+i,v)).join('')+'</div>')
}
function research(){
 const th=job.threshold;
 let fp=0,fn=0;
 const dots=lab.map(([score,actual])=>{
 const flag=score>=th; if(flag&&!actual)fp++;if(!flag&&actual)fn++;
 return '<span class="'+(flag===!!actual?'correct':'wrong')+'" style="height:'+Math.max(20,score)+'%">'+score+'</span>'
 }).join('');
 
 return '<p>Flag images that need a human review. A score at or above the line triggers a flag. The last four images need review.</p>'+
 '<div class="bars">'+dots+'<i style="bottom:'+th+'%"></i></div>'+
 '<label for="threshold">Review threshold　<b>'+th+'</b></label><input id="threshold" type="range" min="0" max="100" value="'+th+'">'+
 '<div class="stats"><b>'+fp+' false alarms</b><b>'+fn+' missed</b></div>'+
 '<p>Find a setting with zero errors on this sample.</p>'+pressBtn('validate','Test model','next')
}
function network(){
 // N E S W are bits 1 2 4 8. Input and output sit on opposite corners.
 let live=new Set(),stack=(job.tiles[0]&8)?[0]:[];
 while(stack.length){
 let i=stack.pop();if(live.has(i))continue;
 live.add(i);
 for(let [bit,opposite,delta] of [[1,4,-4],[2,8,1],[4,1,4],[8,2,-1]]){
 if((bit===2&&i%4===3)||(bit===8&&i%4===0))continue;
 if((job.tiles[i]&bit)&&(job.tiles[i+delta]&opposite))stack.push(i+delta)
 }
 }
 return live
}
function pipelineBoard(){
 const live=network();
 return '<p>Rotate the cable tiles to connect the source at the top left to the cloud at the bottom right. Green means live.</p><div class="ports">→ SOURCE</div><div class="tiles">'+job.tiles.map((bits,i)=>{
 const paths=['M25 25V0','M25 25H50','M25 25V50','M25 25H0'].filter((_,j)=>bits&(1<<j)).join(' ');
 return '<button aria-label="Rotate cable '+(i+1)+'" data-act="tile'+i+'" class="'+(live.has(i)?'live':'')+'"><svg viewBox="0 0 50 50"><path d="'+paths+'" fill="none" stroke="currentColor" stroke-width="7"/><circle cx="25" cy="25" r="6" fill="currentColor"/></svg></button>'
 }).join('')+'</div><div class="ports end">CLOUD →</div>'+pressBtn('deploy','Deploy','next')+pressBtn('reset','Reset')
}
function talk(){
 return '<p>Watch the slide cues, then replay them in order. </p><div class="stage">'+slides.map((s,i)=>'<button data-act="cue'+i+'" '+(job.busy?'disabled':'')+'><b>0'+(i+1)+'</b>'+s+'</button>').join('')+'</div>'+
 '<div class="beats">'+patterns[job.round].map((n,i)=>'<i class="'+(i<job.step?'hit':'')+'"></i>').join('')+'</div>'+pressBtn('watch',job.busy?'Showing cues…':'Watch cues','next')
}
function watch(){
 if(job.busy)return;
 job.busy=true;job.step=0;job.msg='Watch the highlighted slides.';renderJob();
 const steps=patterns[job.round];let index=0;
 function pulse(){
 if(index===steps.length){job.busy=false;job.observed=true;job.msg='Your turn. Repeat the sequence.';renderJob();guide();return}
 let n=steps[index++],btn=$('[data-act=cue'+n+']');
 btn.classList.add('lit');tone(320+n*132);
 $('#feedback').textContent=index+' / '+steps.length+'　'+slides[n];
 showTimer=setTimeout(()=>{btn.classList.remove('lit');showTimer=setTimeout(pulse,145)},480)
 }
 showTimer=setTimeout(pulse,190)
}
function robot(){
 let ghost=20,trail=[];
 if(!job.busy)for(const d of job.program){
 let to=ghost+moves[d];
 if(walls.includes(to)||to<0||to>24||(d==='L'&&ghost%5===0)||(d==='R'&&ghost%5===4))break;
 ghost=to;trail.push(ghost)
 }
 return '<p>I wrote the first four moves. Finish the route to the green star, then run it.</p><div class="botmap">'+Array.from({length:25},(_,i)=>'<span class="'+(walls.includes(i)?'wall':job.bot===i?'bot':i===4?'server':(job.visited.includes(i)||trail.includes(i))?'track':'')+'">'+(job.bot===i?'▣':i===4?'★':walls.includes(i)?'×':trail.includes(i)?'·':'')+'</span>').join('')+'</div>'+
 '<div class="code">'+(job.program.map((d,i)=>'<b class="'+(job.pc===i&&job.busy?'hit':'')+'">'+arrows[d]+'</b>').join('')||'Your commands appear here')+'</div>'+
 '<div class="commands">'+Object.entries(arrows).map(([k,v])=>pressBtn('add'+k,v)).join('')+'</div>'+
 pressBtn('run','Run bot','next')+pressBtn('undo','Undo')+pressBtn('clear','Clear')
}
function runBot(){
 if(!job.program.length){feedback('Add some moves first.');return}
 job.busy=true;job.pc=0;job.bot=20;job.visited=[];job.msg='Running…';renderJob();
 function step(){
 let move=job.program[job.pc],next=job.bot+moves[move];
 if(!move||next<0||next>=25||walls.includes(next)||(move==='L'&&job.bot%5===0)||(move==='R'&&job.bot%5===4)){
 job.busy=false;job.msg=move?'Blocked at move '+(job.pc+1)+'. Edit your route and retry.':'Route ended before the server. Add more moves.';
 job.pc=0;tone(166);renderJob();return
 }
 job.visited.push(job.bot);job.bot=next;job.pc++;tone(370+job.pc*22);renderJob();
 if(next===4){robotTimer=setTimeout(()=>{job.factory=true;job.busy=false;factory()},180);return}
 robotTimer=setTimeout(step,155)
 }
 robotTimer=setTimeout(step,155)
}
function renderJob(){
 const view=[null,payment,research,pipelineBoard,talk,robot][level];
 const sub='';
 const body=view()+'<div role="status" id="feedback"></div><div class="support">'+pressBtn('hint','Hint')+pressBtn('demo',auto?'Take over':'Auto-play')+'</div>';
 if(!dialog.open)panel(data.city.toUpperCase()+' · SIMULATION'+sub,data.task,body);
 else{
 let focus=document.activeElement?.dataset.act,top=dialog.scrollTop;
 $('article').innerHTML='<div class="kicker">'+data.city.toUpperCase()+' · SIMULATION'+sub+'</div><h2 id="heading">'+data.task+'</h2>'+body;
 if(focus)$('[data-act="'+focus+'"]')?.focus({preventScroll:true});
 dialog.scrollTop=top
 }
 feedback(job.msg)
}
function feedback(t){job.msg=t;$('#feedback').textContent=t}
function win(message){
 cancelTimers();job.busy=false;job.round=3;
 job.result=message;complete(message)
}
function solveStep(){

 if(level===0){
 if(job.beam!==2)return 'beam32';
 return job.hook===beamAim()?'drop':job.hook<beamAim()?'right':'left'
 }
 if(level===1){
 let t=cases[job.caseIndex];if(job.matched)return 'resolve'+t.answer;
 let wrong=job.sel.find(i=>!t.ids.includes(i));return 'row'+(wrong??[...t.ids].find(i=>!job.sel.includes(+i)))
 }
 if(level===2)return job.threshold>54&&job.threshold<=61?'validate':'tune';
 if(level===3){let i=job.tiles.findIndex((v,j)=>v!==solution[j]);return i<0?'deploy':'tile'+i}
 if(level===4)return !job.observed?'watch':'cue'+patterns[job.round][job.step];
 if(!routeCode.startsWith(job.program.join('')))return 'clear';
 return job.program.length===routeCode.length?'run':'add'+routeCode[job.program.length]
}
function guide(){
 clearTimeout(guideTimer);
 if(job.factory||!auto||(!building&&!playing)||job.busy)return;
 guideTimer=setTimeout(()=>{
 let action=solveStep();
 if(building)operate(action);else actionJob(action);
 guide()
 },building?170:level===1?600:level===2?720:level===4?330:level===5?210:340)
}
function actionJob(a){
 if(a==='demo'){
 setAuto(!auto);if(!job.busy)renderJob();
 else $('[data-act=demo]').textContent=auto?'Take over':'Auto-play';
 guide();return
 }
 if(job.busy)return;
 if(a==='walk'){complete('Mission complete!');target=exit;return}
 if(a==='hint'){
 feedback(['','Select both matching order IDs. Only settled entries count as completed payments.','Move the line above 54 and no higher than 61.','Start with a horizontal cable. Route down through the second tile, then turn left.','Remember the numbers on the slides. Use Watch cues to repeat.','From the centre, add ↑ → → ↑ to reach the star.'][level]);return
 }
 if(level===1){
 let item=cases[job.caseIndex];
 if(a.startsWith('row')){
 let n=+a.at(-1);
 job.sel=job.sel.includes(n)?job.sel.filter(i=>i!==n):[...job.sel.slice(-1),n];
 job.matched=job.sel.slice().sort().join('')===item.ids;
 job.msg=job.matched?'Order matched. Check the two statuses.':job.sel.length===2?'One ID belongs to another order. Tap it to deselect.':'';
 }else if(a.startsWith('resolve')&&job.matched){
 if(+a.at(-1)!==item.answer){feedback('Check how many payments actually settled.');tone(160);return}
 job.msg='✓ '+item.why;job.sel=[];job.matched=false;
 return win(item.why)
 }
 }else if(level===2){
 if(a==='tune')job.threshold=58;
 else if(job.threshold>54&&job.threshold<=61)return win('Zero misses and zero false alarms on this sample.');
 else{feedback(job.threshold<=54?'Raise the threshold to reduce false alarms.':'Lower the threshold to catch missed images.');return}
 }else if(level===3){
 if(a==='reset')job.tiles=initial.slice();
 else if(a==='deploy'){
 if(network().has(11)&&(job.tiles[11]&2))return win('Source connected. Deployment successful.');
 feedback('No path to the cloud yet. Follow the green cable.');return
 }else if(a.startsWith('tile')){
 let i=+a.slice(4),v=job.tiles[i];job.tiles[i]=((v<<1)&15)|(v>>3);job.msg=''
 }
 }else if(level===4){
 if(a==='watch'){watch();return}
 if(!job.observed){feedback('Watch the cues first.');return}
 let seq=patterns[job.round];
 if(+a.at(-1)!==seq[job.step]){job.step=0;feedback('Start this sequence again, or replay the cues.');tone(140);renderJob();return}
 if(++job.step===seq.length){
 job.observed=false;job.step=0;
 return win('Talk rehearsed. You’re ready for the stage!');
 }else job.msg='Good. Next cue?'
 }else if(level===5){
 if(a==='run'){runBot();return}
 if(a==='clear')job.program=[];
 if(a==='undo')job.program.pop();
 if(a.startsWith('add')&&job.program.length<12)job.program.push(a.at(-1));
 job.bot=20;job.pc=0;job.visited=[];job.msg=''
 }
 tone(460);renderJob()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.op&&building){setAuto(false);clearTimeout(guideTimer);operate(b.dataset.op)}
 if(b.dataset.act&&playing){
 if(b.dataset.act!=='demo'){setAuto(false);clearTimeout(guideTimer)}
 actionJob(b.dataset.act)
 }
});
document.addEventListener('input',e=>{
 if(e.target.id!=='threshold')return;
 setAuto(false);clearTimeout(guideTimer);job.threshold=+e.target.value;
 const temp=document.createElement('div');temp.innerHTML=research();
 for(const selector of ['.bars','label','.stats'])$(selector).innerHTML=temp.querySelector(selector).innerHTML;
 $('[data-act=demo]').textContent='Auto-play';feedback('')
});
