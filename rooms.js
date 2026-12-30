'use strict';
// Each exhibit pairs a physical object with evidence from that chapter.
const rooms=[
 ['The workshop',
 ['Tools','hammer','Where I started','In summer 2016, I worked as a carpenter at Skanska in Karlstad. I liked being able to point at what I had made at the end of the day.'],
 ['Plans','plan','From drawings to data','A drawing gives the people doing the work something specific to agree on. These days, I use a sample report in a workshop for the same reason. It’s much easier to spot a missing requirement when you can see the result.'],
 ['Bridge','bridge','Try the crane','This little bridge is an arcade challenge inspired by my time in construction. Choose the final beam and guide it into place.','game']],
 ['The payments desk',
 ['Headset','phones','Listening first','I moved to Sliema and joined Ferratum in 2017. I handled customer questions and transactions in an international team. A payment that looks routine on a screen can be urgent for the person on the phone.'],
 ['Ledger','book','A payment, twice?','I joined Trustly as a Payment Agent in January 2019. Four months later I became a Technical Payment Analyst. In this fictional case, match the order IDs and use the settlement status to work out what happened.','game'],
 ['SQL','monitor','Following the transaction','At Trustly, I used SQL to investigate payment issues. I worked with banks, merchants and developers to reconcile what each party could see. A repeated record is a good reason to investigate before you count it twice.','factory']],
 ['The university library',
 ['Degree','paper','Back to university','I graduated from Luleå University of Technology in 2023 with a bachelor’s degree in Informatics, specialising in Digital Service Innovation. I studied data mining, visualisation and business intelligence.'],
 ['Thesis','book','Who decides what to trust?','Gustav Jönelid and I explored how designers and engineers approach trustworthy AI for autonomous cars. Our research eventually took me to an international conference in Bangkok.','thinking'],
 ['Model','monitor','The cost of a mistake','A threshold trades false alarms against missed cases. Try changing it on eight sample observations. This teaching example uses made-up data.','game']],
 ['The deployment room',
 ['Trophy','cup','Explorer of the Year','Exsitec recognised me for finding new ways to solve problems. I also joined the Qlik Best Practice Group and led internal sessions on Qlik Automate.'],
 ['Server','rack','900+ apps','I maintained and optimised shared Qlik templates in an OEM environment processing hundreds of millions of rows per month. At that scale, reusable patterns matter. Here’s one performance assumption I tested independently.','bench'],
 ['Deploy','console','One click, under a minute','I built a Qlik Automate workflow that installed a complete ETL environment for 20+ customers. In a separate workflow, Qlik and Azure APIs saved about 30 minutes per project.','deploy']],
 ['The conference stage',
 ['Paper','paper','Bridging Perspectives','Our paper, “Bridging Perspectives: Enhancing Trustworthy AI Through Transparency, Reliability, and Safety”, grew out of our work in Luleå. We looked at trust from both design and engineering perspectives.'],
 ['Mic','mic','On stage in Bangkok','In 2024, while working at Exsitec, I presented our research at IEEE IEEM in Bangkok. Try the short rehearsal challenge based on that experience.','game'],
 ['Slides','monitor','From research to practice','When I work with agents today, I ask what evidence someone would need to trust the result. A useful starting point is to make the input, the check and the decision visible.','thinking']],
 ['The automation studio',
 ['Bot','bot','My automation habit','I use Grok Bot for research and routine tasks. I want to know which parts can run unattended and which decisions deserve a second look. Try a simulated research handoff.','bot'],
 ['Factory','rack','The software factory','At Kolibri Vision I work in business intelligence and automation. This personal demo explores a recurring design problem. How do you let automation move quickly without silently counting something twice?','factory'],
 ['Review','monitor','Checks that run on publish','I wrote about combining Qlik Automate, script checks and GitHub issues. Run my local example to see how a repeated failure can be reported once.','review']]
];
let indoor=false,focusItem=-1,roomX=.072;
const examined=new Set(),itemX=i=>.205+.295*i;
function leaveRoom(){
 indoor=false;focusItem=-1;stop();$('main').classList.remove('indoors');
 $('#interior').hidden=$('#roomControls').hidden=true
}
function visit(){
 stop();indoor=true;roomX=.073;face=1;focusItem=-1;y=vy=0;
 $('main').classList.add('indoors');
 $('#interior').hidden=$('#roomControls').hidden=false;
 $('#venue').innerHTML=brand(level);
 $('#roomTitle').textContent=rooms[level][0];
 $('#roomDate').textContent=data.city+' · '+data.date;
 $('#forward').textContent=level===5?'Meet Rikard →':levels[level+1].city+' →';
 $('#objects').innerHTML=rooms[level].slice(1).map(([label],i)=>'<button data-exhibit="'+i+'" style="left:'+itemX(i)*100+'%"><span>'+label+'</span></button>').join('');
 markItems();draw()
}
function markItems(){
 for(const b of document.querySelectorAll('[data-exhibit]')){
 const i=+b.dataset.exhibit;
 b.classList.toggle('seen',examined.has(level*3+i));b.classList.toggle('enroute',i===focusItem)
 }
 $('#counter').textContent=roomCount(level)+' / 3'
}
function selectItem(i){
 if(!indoor||transition||dialog.open)return;
 stop();focusItem=i;markItems();tone(440)
}
function inspect(i){
 focusItem=-1;examined.add(level*3+i);
 try{localStorage.setItem('careerObjects',JSON.stringify([...examined]))}catch{}
 progress();markItems();tone(760);
 const [label,,title,story,link]=rooms[level][i+1];
 panel(doors[level]+'　/　'+label,title,'<p>'+story+'</p>'+
 (link==='game'?'<button class="next" data-game>Arcade · '+data.task+'</button>':link?'<button class="next" data-open="'+link+'">'+({bench:'Compare tests',factory:'Run the factory',thinking:'Explore human review',deploy:'Try deployment',review:'Run checks',bot:'Try the handoff'})[link]+' →</button>':'')+
 '<button data-resume>Back to room</button><button data-open="story">Full chapter</button>')
}
function roomTick(dt){
 clock+=dt;
 let dir=Number(keys.has('right'))-Number(keys.has('left'));
 if(focusItem!==-1){
 const delta=itemX(focusItem)-.042-roomX;
 if(Math.abs(delta)<.009){walk=false;face=1;inspect(focusItem);return}
 dir=Math.sign(delta)
 }
 walk=dir!==0;if(dir)face=dir;
 roomX=Math.min(.945,Math.max(.05,roomX+dir*dt*.87))
}
function roomKey(k){
 focusItem=-1;markItems();
 if(k==='jump')selectItem(Math.max(0,Math.min(2,Math.round((roomX-itemX(0))/.295))));
 else keys.add(k)
}
function exitRoom(){
 leaveRoom();job.outside=true;x=doorX()-7;face=-1;draw()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||transition)return;
 if(b.dataset.exhibit!==undefined)selectItem(+b.dataset.exhibit);
 if(b.id==='outside')exitRoom();
 if(b.id==='forward'){leaveRoom();if(level===5){x=doorX();endingScene()}else travel(level+1)}
});
const palettes=[
 ['#724439','#ad714d','#ffd080','#58352e'],
 ['#23576b','#478496','#ffda7c','#244254'],
 ['#36365a','#565885','#95fce0','#252747'],
 ['#172843','#285175','#61e4fe','#1f3249'],
 ['#57264e','#853563','#ffc15b','#301e43'],
 ['#183657','#23557b','#baff72','#102540']
];
function exhibit(kind,a,b,t,light){
 c.save();c.translate(Math.round(a),Math.round(b));
 const box=(x,y,w,h,col)=>{r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,col)};
 const glow=Math.floor(t*4);
 if(kind==='monitor'||kind==='console'){
 box(-8,-5,16,5,'#7289a1');box(-17,-27,34,23,'#94aec4');r(-15,-25,30,18,'#0c223d');
 if(kind==='monitor'&&level!==1){
 for(let j=0;j<6;j++)r(-12+j*4,-9,3,-(3+j+Math.round(2*Math.sin(t*2+j))),j===4?gold:light)
 }else for(let j=0;j<5;j++)r(-12,-22+j*3,5+(j*7+glow)%18,1,j===2?gold:light);
 box(-14,-3,28,4,'#c7c9d5');r(7,-2,5,2,'#ee694c')
 }else if(kind==='bot'){
 const hover=Math.round(Math.sin(t*3)*2);c.translate(0,hover-3);
 box(-8,-13,16,12,light);box(-14,-27,28,16,cream);r(-11,-24,22,10,ink);
 for(let d of [-1,1]){r(d*5-2,-21,4,glow%11?5:1,light);box(d*12-3,-11,6,9,light)}
 r(-1,-33,2,7,ink);r(-2,-34,5,4,gold)
 }else if(kind==='rack'){
 box(-13,-37,26,38,'#7185a6');
 for(let i=0;i<5;i++){r(-11,-34+i*7,22,5,ink);r(-9,-32+i*7,10,1,'#42658a');r(4,-33+i*7,2,2,(i+glow)%3?mint:gold);r(7,-33+i*7,2,2,blue)}
 }else if(kind==='cup'){
 for(let d of [-1,1]){oval(d*10,-22,5,7,gold);oval(d*10,-22,3,5,ink)}
 r(-2,-16,5,12,gold);box(-11,-6,23,7,'#ad6734');r(-6,-4,12,3,cream);
 for(let j=0;j<16;j++){let w=10-Math.floor(j*j/32);r(-w,-30+j,w*2,1,gold);r(-w+2,-30+j,2,1,cream)}
 r(-11,-31,22,3,cream);star(12,-34+Math.sin(t*4)*2)
 }else if(kind==='phones'){
 for(let i=0;i<30;i++){const u=Math.PI*i/29;r(12*Math.cos(u)-2,-15-13*Math.sin(u),4,4,ink)}
 for(let d of [-1,1])box(d*11-4,-17,9,15,light);r(-10,-3,12,2,ink);box(-2,-5,6,5,cream)
 }else if(kind==='mic'){
 box(-11,-4,22,5,'#8294af');r(-2,-20,4,18,ink);box(-10,-24,20,7,'#798ba2');oval(8,-21,7,8,ink);oval(8,-21,5,6,'#b4cad9');r(6,-24,5,1,cream);r(6,-21,6,1,ink)
 }else if(kind==='bridge'){
 for(let d of [-1,1])box(d*13-2,-22,5,22,'#bb6536');
 for(let i=-16;i<17;i++)r(i,-10-Math.round(i*i*.055),2,2,gold);
 box(-19,-8,38,5,cream)
 }else if(kind==='hammer'){
 box(-14,-15,28,15,'#e35531');box(-8,-20,16,7,'#a1392e');r(-13,-11,26,2,ink);r(-3,-12,6,5,gold);
 c.rotate(.38);box(-9,-30,5,23,'#b87944');box(-17,-33,20,8,'#b8c5c6')
 }else if(kind==='book'){
 for(let j=0;j<3;j++){box(-16+j*2,-9*j-8,30,9,[red,blue,gold][j]);r(-11+j*2,-9*j-6,23,4,cream)}
 }else{
 box(-15,-31,30,32,'#c89460');r(-12,-28,24,25,kind==='plan'?'#317cac':cream);
 if(kind==='plan'){for(let j=-10;j<=10;j+=5){r(j,-26,1,20,blue);r(-10,j-16,21,1,blue)}r(-6,-22,13,2,cream);r(-6,-22,2,14,cream);r(5,-22,2,8,cream)}
 else{for(let j=0;j<4;j++)r(-8,-24+j*4,16,1,ink);oval(6,-7,4,4,red);r(5,-8,3,3,gold)}
 }
 c.restore()
}
function drawRoom(t){
 const [wall,trim,light,wood]=palettes[level],ground=Math.floor(H*.875),desk=Math.floor(H*.695);
 r(0,0,W,H,grad(0,H,[wood,wall,trim]));
 const beam=Math.max(24,Math.floor(W/10));
 for(let j=0;j<W;j+=beam){r(j,0,2,H,wood);r(j+2,0,1,H,trim)}
 for(let j=0;j<H*.8;j+=13)r(0,j,W,1,'#0002');
 // Panoramic view of the current skyline behind the workbenches.
 let top=Math.floor(H*.235),wh=Math.floor(H*.235);
 r(7,top-4,W-14,wh+9,ink);
 for(const layer of [sky,town])c.drawImage(layer,0,floor-wh-1,W,wh,10,top,W-20,wh);
 for(let j=0;j<=6;j++){let u=10+(W-20)*j/6;r(u-2,top,4,wh,ink);r(u,top,1,wh,trim)}
 r(8,top+wh,W-16,4,wood);r(6,top+wh+4,W-12,2,light);
 if(level===4)for(let edge of [0,W-22])for(let i=0;i<22;i++)r(edge+i,0,1,ground,i%6<3?'#7b2442':'#ac3854');
 r(0,ground-14,W,H,wood);
 for(let j=ground-14;j<H;j+=7){r(0,j,W,1,ink);r(0,j+1,W,1,trim);for(let n=(j*31)%47;n<W;n+=47)r(n,j,1,7,ink)}
 const span=Math.min(92,Math.floor(W*.252));
 for(let i=0;i<3;i++){
 const a=Math.round(itemX(i)*W),left=a-Math.floor(span/2);
 r(a-1,0,2,top+3,ink);r(a-8,top-1,16,6,ink);r(a-6,top+4,12,2,light);
 c.fillStyle=grad(top,desk,['#fff9a65a','#fff3b608']);c.beginPath();c.moveTo(a-5,top+6);c.lineTo(left,desk);c.lineTo(left+span,desk);c.lineTo(a+5,top+6);c.fill();
 r(left,desk,span,ground-desk-10,ink);r(left+2,desk+2,span-4,ground-desk-14,wood);
 for(let k=0;k<2;k++){r(left+4+k*(span/2-3),desk+6,span/2-6,ground-desk-21,trim);r(left+span*(.25+.5*k)-3,desk+9,6,2,light)}
 r(left-2,desk,span+4,4,ink);r(left-1,desk+1,span+2,2,light);
 exhibit(rooms[level][i+1][1],a,desk,t,light)
 }
 trimRoom(ground,desk,span,light,t);
 const px=Math.round(roomX*W);oval(px,ground,10,2,'#080e2699');hero(px,ground)
}

function roomCount(i){return rooms[i].slice(1).filter((_,j)=>examined.has(i*3+j)).length}
function tourCount(){return rooms.filter((_,i)=>roomCount(i)>0).length}
try{for(const n of JSON.parse(localStorage.getItem('careerObjects')||'[]'))if(Number.isInteger(n)&&n>=0&&n<18)examined.add(n)}catch{}

// Distinct furniture and wall details for each location.
function trimRoom(ground,desk,span,light,t){
 const left=Math.round(itemX(0)*W-span/2),right=W-left;
 for(const edge of [left/2,right+left/2]){
 const a=Math.round(edge),b=ground-12;
 if(level===0){
 for(let j=0;j<3;j++){
 let n=a+j*5-7;r(n,b-42-j*8,5,42+j*8,ink);r(n+1,b-41-j*8,3,40+j*8,j===1?'#c87632':'#e69b4c');
 r(n+2,b-33,1,18,'#8e412a')
 }
 }else if(level===1||level===5){
 r(a-7,b-9,15,10,ink);r(a-6,b-8,13,7,'#cb6245');r(a-8,b-11,17,4,cream);
 for(let j=-2;j<=2;j++)for(let k=0;k<15;k++){
 r(a+j*k*.31,b-11-k,2,2,j%2?'#4a9654':'#93ce60');
 if(k===14)oval(a+j*4,b-26,3,5,j%2?'#4a9654':'#93ce60')
 }
 }else if(level===2){
 r(a-10,desk-26,20,b-desk+26,ink);
 for(let j=0;j<4;j++)for(let n=0;n<4;n++){
 let h=8+(n+j)%4,u=a-8+n*4,v=desk-12+j*14;
 r(u,v-h,3,h,[red,blue,cream,gold][(j+n)%4]);r(u,v-h+2,3,1,ink)
 }
 }else if(level===3){
 for(let j=0;j<5;j++){
 const z=b-j*10;
 r(a-9,z-10,18,10,ink);r(a-7,z-7,14,4,'#405681');
 r(a-6,z-6,6,1,light);r(a+4,z-6,2,2,(Math.floor(t*4)+j)%3?mint:red)
 }
 }else{
 r(a-9,b-40,18,40,ink);for(let n=0;n<2;n++){oval(a,b-30+n*20,7,8,'#51315c');oval(a,b-30+n*20,4,4,ink);oval(a,b-30+n*20,2,2,light)}
 }
 }
}
