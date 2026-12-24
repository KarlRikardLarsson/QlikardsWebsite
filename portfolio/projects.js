(()=>{
 const get=id=>document.getElementById(id)
 function choose(selector,callback){
  const buttons=[...document.querySelectorAll(selector+' button')]
  buttons.forEach((b,i)=>b.onclick=()=>{
   buttons.forEach(node=>node.setAttribute('aria-pressed',String(node===b)))
   callback(i,b)
  })
 }
 choose('.picker',(_,button)=>{
  for(const panel of document.querySelectorAll('.lab article'))panel.hidden=panel.id!==button.getAttribute('aria-controls')
 })
 const tasks=[...get('pipeline').children]
 get('run').onclick=async function(){
  this.disabled=true
  tasks.forEach(t=>t.className='')
  for(const [i,t] of tasks.entries()){
   t.className='running'
   get('status').textContent=(i+1)+' / 5 · '+t.textContent
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)await new Promise(resolve=>setTimeout(resolve,560))
   t.className='done'
  }
  get('status').textContent='5 / 5 · Environment ready'
  this.textContent='Replay demo ↻'
  this.disabled=false
 }
 choose('.flow',i=>get('explain').textContent=[
 'Define gross profit once as revenue minus cost of goods sold.',
 'A workflow syncs the saved expression to the master measures in the connected Qlik apps.',
 'Sales and finance use the same measure. With SEK 80,000 in revenue and SEK 52,000 in costs, both show SEK 28,000 in gross profit.'
 ][i])
 const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
 const runs=[[24,23,24,17,22,24,24],[12,10,9,12,12,12,11]]
 let day=3
 function dashboard(env){
  const values=runs[env],total=env?12:24
  const bars=get('bars')
  bars.replaceChildren()
  function select(index){
   day=index
   const count=values[index]
   get('rate').textContent=(100*count/total).toFixed(1)+'%'
   get('report').textContent=days[index]+' · '+count+' of '+total+' succeeded · '+(total-count)+' failed'
   Array.from(bars.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
  }
  values.forEach((count,i)=>{
   const b=document.createElement('button')
   b.textContent=days[i];b.style.setProperty('--share',count/total)
   b.setAttribute('aria-label',days[i]+', '+count+' of '+total+' succeeded')
   b.onclick=()=>select(i)
   bars.append(b)
  })
  select(day)
 }
 choose('.filter',dashboard)
 dashboard(0)
 // Replay measured load times. Each lane fills over its own time, four times faster.
 const lanes=[...document.querySelectorAll('.lanes button')]
 const speed=4
 lanes.forEach(pick=>pick.onclick=async()=>{
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches
  lanes.forEach(l=>{l.disabled=true;l.classList.remove('won','ran');l.setAttribute('aria-pressed',String(l===pick));l.lastElementChild.textContent=''})
  get('verdict').textContent='You picked '+pick.firstElementChild.textContent+'. Loading 15 million rows…'
  const best=lanes.reduce((a,b)=>+a.dataset.time<+b.dataset.time?a:b)
  await Promise.all(lanes.map(async l=>{
   const seconds=+l.dataset.time
   if(!still)await l.children[1].animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:seconds*1000/speed}).finished
   l.classList.add('ran')
   l.lastElementChild.textContent=seconds+' s'
   if(l!==best)return
   l.classList.add('won')
   get('verdict').textContent=pick===best?'You called it. Nested If() takes it in 1.5 seconds.':'Nested If() wins in 1.5 seconds. You picked '+pick.firstElementChild.textContent+', which took '+pick.dataset.time+' seconds.'
  }))
  lanes.forEach(l=>l.disabled=false)
 })
})()
