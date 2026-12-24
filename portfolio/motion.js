const $=q=>document.querySelector(q),menu=$('#menu'),links=$('nav')
function toggle(open){
 document.body.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 links.inert=!open
 $('main').inert=open
 if(open)clearEffect();if(open)links.querySelector('.choices a').focus({preventScroll:true})
}
menu.onclick=()=>toggle(links.inert)
links.onclick=e=>{if(e.target.closest('a'))toggle(false)}
addEventListener('keydown',e=>{if(e.key==='Escape'){toggle(false);menu.focus()}})

const clock=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',timeStyle:'medium'})
function time(){$('time').textContent=clock.format(new Date())}
time();setInterval(time,1000)
const examples=[
 [$('#scenario strong').textContent,$('#scenario p').textContent],
 ['You assign a task.','Give an agent a company name. It finds recent reports, compares priorities and drafts a briefing with sources for you to check.'],
 ['You set the ground rules.','An AI teammate monitors your target accounts, flags changes and prepares a weekly shortlist. You review the evidence and decide who to contact.']
]
const stages=document.querySelectorAll('.steps button')
const chart=$('.productivity')
stages.forEach((b,i)=>b.onclick=()=>{
 stages.forEach(a=>a.setAttribute('aria-pressed',String(a===b)))
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches) $('#scenario').animate([{opacity:.25,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:280})
 $('#scenario strong').textContent=examples[i][0]
 $('#scenario p').textContent=examples[i][1]
})
const frame=$('.frame'),face=$('#home .portrait'),dots=$('#dots'),ctx=dots.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=n=>Math.min(1,Math.max(0,n))
const outline=new Path2D($('#profile path').getAttribute('d'))
const meshCanvas=document.createElement('canvas'),mc=meshCanvas.getContext('2d',{willReadFrequently:true})
// Project a moving window of the fitted portrait mesh at double resolution.
const S=2,W=520,H=420
meshCanvas.width=W;meshCanvas.height=H
dots.width=1200;dots.height=1800
const surface=mc.createImageData(W,H),pix=surface.data,depthBuffer=new Float32Array(W*H)
const cols=301,rows=451,count=cols*rows
const z=new Float32Array(count),nx=z.slice(),ny=z.slice(),nz=z.slice(),light=z.slice()
const X=z.slice(),Y=z.slice(),Z=z.slice(),R=z.slice(),G=z.slice(),B=z.slice()
const position={x:300,y:300},target={x:300,y:300}
let ready=false,active=false,amount=0,raf=0,prev=0,angle=0
async function fit(){
 const image=new Image()
 image.src='portfolio/rikard.webp'
 const [buffer]=await Promise.all([fetch('portfolio/face.bin').then(r=>r.arrayBuffer()),image.decode()])
 const data=new Int16Array(buffer)
 if(data.length!==121*181)return
 const tex=document.createElement('canvas');tex.width=cols;tex.height=rows
 const tc=tex.getContext('2d')
 tc.drawImage(image,0,0,cols,rows)
 const rgb=tc.getImageData(0,0,cols,rows).data
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const k=j*cols+i,x=i*2,y=j*2
  // The neckline blends into a shallow curved surface across the shirt.
  const blend=clamp(Math.min((x-180)/16,(420-x)/16,(y-120)/14,(480-y)/31))
  const shirt=-44-.00095*(x-300)**2+5*Math.sin(x*.09+y*.03)
  const fitted=blend>0?data[(j-60)*121+i-90]/100:shirt
  z[k]=shirt+(fitted-shirt)*blend
  light[k]=(rgb[k*4]*.32+rgb[k*4+1]*.6+rgb[k*4+2]*.08)/255
 }
 for(let k=cols+1;k<count-cols-1;k++){
   let a=(z[k-1]-z[k+1])*.25,b=(z[k-cols]-z[k+cols])*.25
   const len=1/Math.hypot(a,b,1)
   nx[k]=a*len;ny[k]=b*len;nz[k]=len
 }
 ready=true;wake();schedule()
}
// Barycentric rasterization keeps the same 3D geometry on devices without WebGL.
function tri(a,b,c){
 const x0=X[a],y0=Y[a],ux=X[b]-x0,uy=Y[b]-y0,vx=X[c]-x0,vy=Y[c]-y0
 const det=ux*vy-uy*vx
 if(det<=.001)return
 const x1=Math.max(0,Math.ceil(Math.min(x0,X[b],X[c]))),x2=Math.min(W-1,Math.max(x0,X[b],X[c]))
 const y1=Math.max(0,Math.ceil(Math.min(y0,Y[b],Y[c]))),y2=Math.min(H-1,Math.max(y0,Y[b],Y[c]))
 for(let j=y1;j<=y2;j++)for(let i=x1;i<=x2;i++){
  const u=((i-x0)*vy-(j-y0)*vx)/det,v=((j-y0)*ux-(i-x0)*uy)/det,w=1-u-v
  if(u<-.00001||v<-.00001||w<-.00001)continue
  let k=j*W+i,d=w*Z[a]+u*Z[b]+v*Z[c]
  if(d<depthBuffer[k])continue
  depthBuffer[k]=d;k*=4
  pix[k]=w*R[a]+u*R[b]+v*R[c]
  pix[k+1]=w*G[a]+u*G[b]+v*G[c]
  pix[k+2]=w*B[a]+u*B[b]+v*B[c]
  pix[k+3]=255
 }
}
function render(t){
 const x=position.x,y=position.y
 const x0=Math.max(0,Math.floor((x-150)/2)),x1=Math.min(cols-1,Math.ceil((x+150)/2))
 const y0=Math.max(0,Math.floor((y-124)/2)),y1=Math.min(rows-1,Math.ceil((y+124)/2))
 const yaw=clamp((x-190)/220)*.21-.105,pitch=clamp((y-200)/190)*.13-.065
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
 const lx=Math.sin(t*.86)*.38+.25,ly=-.48,lz=Math.sqrt(1-lx*lx-ly*ly)
 depthBuffer.fill(-1e4);pix.fill(0)
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
   const k=j*cols+i,a=i*2-300,b=j*2-300,d=z[k]
   const u=a*cy+d*sy,v=d*cy-a*sy
   const depth=v*cp-b*sp,scale=1600/(1600-depth)
   X[k]=(300+u*scale-x)*S+W/2
   Y[k]=(300+(b*cp+v*sp)*scale-y)*S+H/2
   Z[k]=depth
   const A=nx[k]*cy+nz[k]*sy,V=nz[k]*cy-nx[k]*sy
   const C=V*cp-ny[k]*sp,D=ny[k]*cp+V*sp
   const diffuse=clamp(A*lx+D*ly+C*lz),rim=(1-clamp(C))**3
   const gloss=Math.pow(clamp(A*lx*.5+D*ly*.5+C*(.75+lz*.25)),22)
   const mask=clamp(light[k]*1.45)
   const value=mask*(.16+.44*diffuse+.43*gloss)+.35*rim
   R[k]=12+value*94;G[k]=13+value*84;B[k]=14+value*63
 }
 for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
  const k=j*cols+i
  tri(k,k+1,k+cols);tri(k+cols,k+1,k+cols+1)
 }
 mc.putImageData(surface,0,0)
 mc.lineWidth=.85
 for(let j=y0+(3-y0%3)%3;j<=y1;j+=3){
  mc.beginPath()
  for(let i=x0;i<=x1;i++){
   const k=j*cols+i
   mc.lineTo(X[k],Y[k])
  }
  mc.strokeStyle='rgba(255,227,63,'+(.24+.54*Math.exp(-1*(((j-t*26)%100+100)%100-50)**2/18))+')'
  mc.stroke()
 }
 mc.strokeStyle='#ffe13945';mc.beginPath()
 for(let i=x0+(5-x0%5)%5;i<=x1;i+=5){
   mc.moveTo(X[y0*cols+i],Y[y0*cols+i])
   for(let j=y0+1;j<=y1;j++){let k=j*cols+i;mc.lineTo(X[k],Y[k])}
 }
 mc.stroke()
 mc.fillStyle='#ffdf32'
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
   const k=j*cols+i,lum=light[k],sz=.45+lum*2.35
   mc.globalAlpha=.35+lum*.6
   mc.fillRect(X[k]-sz/2,Y[k]-sz/2,sz,sz)
 }
 mc.globalAlpha=1
 mc.fillStyle='#fff6ae'
 for(let j=y0;j<=y1;j+=1)if(j%6===0)for(let i=x0;i<=x1;i++)if(i%10===0){
   const k=j*cols+i
   mc.fillRect(X[k]-1.5,Y[k]-1.5,3,3)
 }
}
function wake(){if(ready&&!raf)raf=requestAnimationFrame(paint)}
function paint(t){
 raf=0
 const dt=Math.min(56,t-prev);prev=t
 const f=reduced?0:t/1000
 const ease=reduced?1:1-Math.exp(-dt/32)
 position.x+=(target.x-position.x)*ease;position.y+=(target.y-position.y)*ease
 amount+=(Number(active)-amount)*(reduced?1:1-Math.exp(-dt/(active?92:72)))
 ctx.setTransform(S,0,0,S,0,0);ctx.clearRect(0,0,600,900)
 if(!active&&amount<.012)return
 render(f)
 const x=position.x,y=position.y
 ctx.save();ctx.clip(outline);ctx.translate(x,y)
 // Tilt the reveal across the face. The edge flexes as the pointer moves.
 angle+=(-.03+clamp(x/600)*.53-angle)*ease
 ctx.beginPath()
 for(let i=0;i<=112;i++){
  const a=i/112*Math.PI*2
  const r=amount*(1+.068*Math.sin(3*a+f*2)+.052*Math.cos(5*a-f*1.6))
  const u=100*r*Math.cos(a),v=62*r*Math.sin(a)
  ctx.lineTo(u*Math.cos(angle)-v*Math.sin(angle),v*Math.cos(angle)+u*Math.sin(angle))
 }
 ctx.closePath();ctx.clip()
 ctx.fillStyle='#151515';ctx.fillRect(-130,-105,260,210)
 ctx.drawImage(meshCanvas,-130,-105,260,210)
 ctx.lineWidth=1.6;ctx.strokeStyle='#ffe123';ctx.stroke()
 ctx.restore()
 if(!reduced||active&&amount<.99)wake()
}
function clearEffect(){active=false;wake()}
function track(e){
 if(e.target.closest('a,button')||e.pointerType==='touch'&&!e.buttons)return clearEffect()
 const bounds=face.getBoundingClientRect()
 const x=600*(e.clientX-bounds.left)/bounds.width,y=900*(e.clientY-bounds.top)/bounds.height
 if(!ctx.isPointInPath(outline,x*S,y*S))return clearEffect()
 if(!active){position.x=x;position.y=y}
 target.x=x;target.y=y;active=true;wake()
}
ctx.setTransform(S,0,0,S,0,0)
frame.addEventListener('pointermove',track)
frame.addEventListener('pointerdown',track)
frame.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')clearEffect()})
for(const event of ['pointerleave','pointercancel'])frame.addEventListener(event,clearEffect)
window.addEventListener('blur',clearEffect)
window.addEventListener('scroll',clearEffect,{passive:true})
window.addEventListener('resize',clearEffect)
fit().catch(()=>{dots.hidden=true})
const lines=[...document.querySelectorAll('#statement h2 span')],statement=$('#statement')
const navPhotos=document.querySelectorAll('.photos img')
document.querySelectorAll('.choices a').forEach((a,i)=>{
 function light(){navPhotos.forEach((img,j)=>img.classList.toggle('lit',j===i%4))}
 a.onmouseenter=a.onfocus=light
})
const intro=$('#intro'), stage=$('.stage'), picture=$('.stage img')
const sections=[...document.querySelectorAll('main section')]
const linksBySection=[...document.querySelectorAll('.choices a')]
linksBySection.forEach((a,i)=>a.style.setProperty('--order',i))
const entrances=[stage,$('#about>div'),$('#work h2'),...document.querySelectorAll('details'),$('.curve-head'),$('footer')]
const shifts=entrances.map(()=>0)
const plot=$('.chart svg'), motionSetting=matchMedia('(prefers-reduced-motion: reduce)')
// Two views of the same point cloud. Keep the face itself pointer-only.
function pointCloud(parent){
 const canvas=document.createElement('canvas')
 canvas.className='cloud'
 canvas.setAttribute('aria-hidden','true')
 parent.append(canvas)
 const pen=canvas.getContext('2d')
 let shown=false
 return function(t,width,height,portrait){
  if(t<=0||t>=1){
   if(shown)pen.clearRect(0,0,width,height)
   shown=false
   return
  }
  shown=true
  const ratio=Math.min(devicePixelRatio||1,2)
  if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)){
   canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
   pen.setTransform(ratio,0,0,ratio,0,0)
  }
  pen.clearRect(0,0,width,height)
  const pw=portrait?.offsetWidth,pt=portrait?.offsetTop
  const n=width<600?720:1500
  const span=Math.min(width,height)
  const sweep=Math.sin(t*Math.PI)
  const spin=t*4.8,cs=Math.cos(spin),sn=Math.sin(spin)
  const blend=t*t*(3-2*t)
  for(let i=0;i<n;i++){
   const u=(i+.5)/n,v=(i*.618034)%1,a=31*u+v*6.283
   const x=u-.5
   const y=.86-.04*u-.78*u*u
   const depth=.32*Math.sin(a)
   const d=(depth*cs-x*sn)*sweep
   const k=1/(1-.72*d)
   let px,py
   if(portrait){
    const sample=Math.round(300*u)
    const row=Math.min(448,Math.floor(255+85*x*x*4+v*82))
    const dz=ready?z[row*cols+sample]/600:0
    const sx=pw*x
    const sy=pt+pw*(row/300-.2175)
    px=sx*(1-blend)+width*.87*x*blend+sweep*span*(depth*sn+x*cs+dz)*.6
    py=sy*(1-blend)+height*(.085+y*.21)*blend
   }else{
    px=width*x*blend+(1-blend)*span*(x*cs+depth*sn)
    py=height*(.5+(y-.5)*blend)
   }
   py+=span*.22*Math.cos(a)*sweep
   const radius=(1.1+v*1.65)*k
   pen.globalAlpha=Math.min(1,sweep*2)*(.48+v*.5)
   pen.fillStyle=i%4?'#ffe123':portrait?'#161715':'#fff'
   pen.fillRect(width*.5+px*k,py+span*.12*d,radius,radius)
  }
 }
}
const shoulders=pointCloud(intro),curvePoints=pointCloud($('.chart'))
const dedication=$('.dedication'), penStrokes=[...dedication.querySelectorAll('path')]
const duration=penStrokes.map(path=>path.getTotalLength())
const fullLength=duration.reduce((sum,n)=>sum+n,0)
const introBits=[$('.foot'),$('.role'),$('.ink')]
function signScene(progress,exit,height,width){
 const t=clamp(progress/.76),ease=t*t*(3-2*t)
 const inset=Math.max(0,50-42*height/width)*ease
 frame.style.clipPath=ease?'inset('+ease*5+'% '+inset+'% round '+ease*12+'px)':''
 frame.style.transform=ease?'scale('+(1-.45*ease)+')':''
 frame.style.filter=ease?'grayscale('+ease+') brightness('+(1-.29*ease)+')':''
 for(const el of introBits){
  el.style.opacity=1-clamp(progress*3.5)
  el.inert=progress>.3
 }
 dedication.style.opacity=clamp((progress-.2)*4)*(1-clamp(exit*1.6))
 let length=clamp((progress-.23)/.69)*fullLength
 penStrokes.forEach((path,i)=>{
  path.style.strokeDashoffset=1-clamp(length/duration[i])
  length-=duration[i]
 })
}
const deck=$('.deck'),fan=$('.fan'),cards=[...fan.children],controls=$('.deckControls')
let selected=2,manual=false,downX=null
function pick(index){
 selected=(index+cards.length)%cards.length
 manual=true
 cards.forEach((card,i)=>{
  const slot=(i-selected+7)%5-2
  card.style.setProperty('--slot',slot)
  card.style.setProperty('--distance',Math.abs(slot))
  card.setAttribute('aria-pressed',String(slot===0))
 })
 controls.querySelector('strong').textContent=cards[selected].getAttribute('aria-label')
 deck.querySelector('p').textContent=cards[selected].dataset.summary
 schedule()
}
cards.forEach((card,i)=>card.onclick=()=>pick(i))
controls.firstElementChild.onclick=()=>pick(selected-1)
controls.lastElementChild.onclick=()=>pick(selected+1)
deck.onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();pick(selected+(e.key==='ArrowRight'?1:-1));cards[selected].focus({preventScroll:true})
 }
}
fan.onpointerdown=e=>{downX=e.clientX}
fan.onpointercancel=()=>{downX=null}
let swipeTime=-1000
fan.onpointerup=e=>{
 if(downX!==null&&Math.abs(e.clientX-downX)>32){
  swipeTime=performance.now();pick(selected+(e.clientX<downX?1:-1))
 }
 downX=null
}
fan.addEventListener('click',e=>{if(e.detail&&performance.now()-swipeTime<350)e.stopPropagation()},true)

let queued=false, lastSection
function scrollStudio(){
 queued=false
 // A stable svh measurement avoids jumps as Safari retracts its toolbar.
 const height=intro.offsetHeight,width=intro.offsetWidth
 const runway=$('.runway').offsetHeight
 const systemsTop=$('#systems').getBoundingClientRect().top
 const tops=sections.map(el=>el.getBoundingClientRect().top)
 const entries=entrances.map((el,i)=>el.getBoundingClientRect().top-shifts[i])
 const chartTop=chart.getBoundingClientRect().top
 const sectionAt=y=>sections[tops.reduce((last,top,i)=>top<=y?i:last,0)].id
 document.body.classList.toggle('away',scrollY>60)
 document.body.classList.toggle('night',!['intro','ai','systems','contact'].includes(sectionAt(55)) || scrollY>height*.26&&sectionAt(55)==='intro')
 const current=sectionAt(height*.45)
 if(current!==lastSection){
  lastSection=current
  const hash=['intro','statement'].includes(current)?'#home':'#'+current
  for(const a of linksBySection)if(a.hash===hash)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
 }
 const still=motionSetting.matches
 const progress=still?0:clamp(1-tops[1]/height)
 const signedProgress=still?0:clamp((height+runway-tops[1])/Math.max(1,runway))
 signScene(signedProgress,progress,height,width)
 const compact=width<=760||width/height<=.96
 const open=still||manual?1:clamp((height*.48-systemsTop)/(height*.72))
 fan.style.setProperty('--spread',(compact ? .455 : .89)*open*open*(3-2*open))
 if(signedProgress>0&&signedProgress<.55)shoulders(signedProgress/.55,width,height,face)
 else shoulders(0,innerWidth,height)
 intro.style.transform=progress?'translateY('+(-progress*9)+'%) scale('+(1-.13*progress)+')':''
 intro.style.setProperty('--shade',progress*.72)
 statement.style.setProperty('--round',still?'0px':(1-clamp(progress*1.6))*36+'px')
 lines.forEach((line,i)=>line.style.setProperty('--cover',still?0:1-clamp((progress-.14-i*.115)/.25)))
 entrances.forEach((el,i)=>{
  const left=still?0:clamp((entries[i]/height-.66)/.34)
  shifts[i]=left*left*32
  el.style.transform=left?'translateY('+shifts[i]+'px)':''
  if(el===stage){
   picture.style.transform=still?'':'scale(1.16) translateY('+((clamp(entries[i]/height)-.45)*10)+'%)'
   stage.style.clipPath=left?'inset(0 '+left*17+'% 0 0)':''
  }
 })
 const draw=still?1:clamp((.98-chartTop/height)/.44)
 if(draw>0&&draw<1)curvePoints(draw,plot.clientWidth,plot.clientHeight)
 else curvePoints(0,innerWidth,height)
 plot.style.clipPath=draw<1?'inset(-5px '+(100-100*draw)+'% -5px -5px)':''
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(scrollStudio)}}
for(const event of ['scroll','resize','pageshow','load'])addEventListener(event,schedule,{passive:true})
motionSetting.addEventListener('change',schedule)
new ResizeObserver(schedule).observe($('main'))
scrollStudio()
