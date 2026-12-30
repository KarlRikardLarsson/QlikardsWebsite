'use strict';
// This workbench runs entirely in the browser. No customer data or external writes.
const experiments=[
 ['factory','Software factory','Sample data','A report can run perfectly and still count a sale twice. I give the agent a check it can run, then let a person decide what the two records mean.',['Orders','Check ID','Review','Report']],
 ['deploy','One-click deployment','Exsitec · case study','I built a Qlik Automate workflow that installed a complete ETL environment in under a minute. More than 20 customers used it. Try a simulated installation below.',['Connect','Install','Automate','Verify']],
 ['review','Auto-review a Qlik app','Local script check','My published workflow runs checks when an app is published. Try the early-exit rule twice to see how duplicate GitHub issues are avoided.',['Publish','Inspect','Dedupe','Issue']],
 ['bench','Which filter wins?','Measured results','I timed three Qlik filters on ten million rows. The difference between the fastest and slowest average was just 0.27 seconds.',['10M rows','3 filters','45 runs','Compare']],
 ['bot','Grok Bot','Personal experiment','I use Grok Bot for research and routine tasks. This handoff exercise shows where I want human judgment. It uses a prepared brief and makes no live AI calls.',['Brief','Evidence','Review','Draft']],
 ['site','Behind the scenes','This website','I used AI to help turn a technical blog into this walkable portfolio. One phone test caught a crane running through my surname. Try a few layout checks on the page you’re visiting.',['Scene','Resize','Inspect','Result']]
];
const descriptions=[
 ['Four sample records arrive from a sales system.','The check groups records by order ID.','A person checks whether the pair represents one sale or two.','Only the reviewed records contribute to the total.'],
 ['Create a data connection before the apps that depend on it.','Install the application templates and their ETL scripts.','Set up the automations and version control.','Check that every required component is present.'],
 ['A publish event starts the workflow.','Find standalone EXIT SCRIPT lines in the sample.','Look for an existing issue before reporting.','Record a new finding only when needed.'],
 ['Use the same ten million rows for each test.','Match, equality and MixMatch are compared.','Fifteen runs per expression, 45 runs in all.','Averages are close enough that I favour readability here.'],
 ['Ask a specific question.','Pair each claim with a source.','Read the source before deciding what can be shared.','Only approved claims go into the local draft.'],
 ['The world is drawn on a low-resolution canvas.','The scene adjusts when the controls change height.','Check touch targets and the visible page width.','Flag a layout problem for a human to inspect.']
];
let experiment=0,stage=0,labTimer,labState;
function labButton(action,label,main=false){
 return '<button data-test="'+action+'" class="'+(main?'primary':'')+'">'+label+'</button>'
}
function studio(id){
 clearTimeout(labTimer);
 experiment=Math.max(0,experiments.findIndex(row=>row[0]===id));stage=0;labState={};
 const [key,name,kind,copy,steps]=experiments[experiment];
 const nav=experiments.map(([k,n],i)=>'<button data-open="'+k+'" aria-pressed="'+(i===experiment)+'"><small>0'+(i+1)+'</small>'+n+'</button>').join('');
 const flow=steps.map((s,i)=>'<button data-node="'+i+'"><i></i>'+s+'</button>').join('');
 panel('RIKARD LARSSON　/　INTERACTIVE PORTFOLIO','The Lab',
 '<div class="labGrid"><div class="directory">'+nav+'</div><section class="bench"><small>'+kind+'</small><h3>'+name+'</h3><p>'+copy+'</p><div class="track">'+flow+'</div><div id="legend"></div><div id="experiment"></div><div id="verdict" aria-live="polite"></div><div id="labLinks"></div></section></div>');
 dialog.classList.add('studio');
 $('#legend').textContent='Select any stage to see how it works.';
 const links=[['thinking','Why I keep a human in the loop'],['work','See my results'],null,null,['thinking','How I think about agents'],['map','Explore the world']][experiment];
 $('#labLinks').innerHTML=(links?'<button data-open="'+links[0]+'">'+links[1]+' →</button>':'<a href="posts/'+(experiment===2?'cicd-checks-qlik-automate':'match-vs-equals-benchmark')+'.html" target="_blank" rel="noopener">Read my full article →</a>')+'<button id="copyLab">Copy project link</button><button data-resume>'+(indoor?'Back to room':'Close Lab')+'</button>';
 labAction('init')
}
function highlight(n,detail=false){
 stage=n;
 for(const el of document.querySelectorAll('[data-node]')){
 const i=+el.dataset.node;el.classList.remove('pickedNode');
 el.classList.toggle('live',i===n);el.classList.toggle('passed',i<n)
 }
 $('#legend').textContent=detail?descriptions[experiment][n]:'Select any stage to see how it works.'
}
function feedbackLab(msg,ok=false){
 $('#verdict').textContent=msg;$('#verdict').classList.toggle('good',ok)
}
function sales(action){
 const s=labState;
 if(action==='init'||action==='reset'){s.extra=120;s.mode='raw'}
 if(action==='change'){s.extra=s.extra===120?95:120;s.mode='raw'}
 if(action==='run')s.mode='hold';
 if(action==='merge'||action==='keep')s.mode=action;
 const rows=[['A12','Shop',120],['B07','Shop',80],['A12','Import',s.extra],['C24','Shop',50]];
 const hold=s.mode==='hold',raw=s.mode==='raw',merge=s.mode==='merge';
 const sum=rows.reduce((total,row,i)=>total+(merge&&i===2?0:row[2]),0);
 $('#experiment').innerHTML='<div class="ledgerLab">'+rows.map(([id,src,n],i)=>'<div class="'+(hold&&id==='A12'?'flag':merge&&i===2?'removed':'')+'">'+id+'<span>'+src+'</span><b>€'+n+'</b></div>').join('')+'</div><div class="sum">'+(raw?'Raw total':hold?'On hold':'Reviewed total')+' <strong>€'+sum+'</strong></div>'+
 (raw?labButton('run','Run checks →',true)+labButton('change',s.extra===120?'Change import to €95':'Restore €120'):hold?labButton('merge','Count shop entry only',true)+labButton('keep','Both are sales')+labButton('reset','Reset'):labButton('reset','Try another decision'));
 highlight(raw?0:hold?2:3);
 feedbackLab(raw?'Can you spot the repeated order?':hold?(s.extra===120?'Same ID and amount. Was it imported twice? Decide which records to count.':'Same ID, different amounts. Confirm the source before deciding which to keep.'):(merge?'Import excluded. Total reduced by €'+s.extra+'.':'Both entries retained after review.')+' No data was sent.',!raw&&!hold)
}
function deployment(action){
 const s=labState;
 if(action==='init'||action==='reset'){clearTimeout(labTimer);s.step=0;s.missing=false}
 if(action==='fail'){s.missing=true;s.step=0}
 if(action==='fix')s.missing=false;
 const run=['run','fix','advance'].includes(action);
 if(run&&!s.missing)s.step++;
 const steps=['Data connection','Apps + ETL scripts','Automation + version control','Environment checks'];
 $('#experiment').innerHTML='<div class="install">'+steps.map((n,i)=>'<div><b>'+(i<s.step?'✓':i===0&&s.missing?'!':'·')+'</b>'+n+'</div>').join('')+'</div>'+
 (s.step===4?labButton('reset','Restart simulation'):s.missing?labButton('fix','Restore connection & retry',true):s.step===0?labButton('run','Deploy →',true)+labButton('fail','Simulate missing connection'):labButton('reset','Stop & reset'));
 highlight(Math.min(3,s.step));
 feedbackLab(s.missing?'Stopped before installation. The app needs a data connection.':s.step===4?'All four stages passed in this simulation.':'Simulation · '+s.step+' of 4 stages complete.',s.step===4);
 if(run&&s.step<4&&!s.missing)labTimer=setTimeout(()=>{tone(350+s.step*100);deployment('advance')},550)
}
function scriptCheck(action){
 if(action==='init'){
 $('#experiment').innerHTML='<label for="scriptBox">Editable reload script</label><textarea id="scriptBox" spellcheck="false">Sales: LOAD * FROM Sales.qvd (qvd);\nEXIT SCRIPT;\nCustomers: LOAD * FROM Customers.qvd (qvd);</textarea>'+labButton('check','Run check →',true)+labButton('fix','Remove exit & retry');
 highlight(0);return feedbackLab('Local text check only. No script execution or GitHub writes.')
 }
 const box=$('#scriptBox'),pattern=/^[ \t]*EXIT[ \t]+SCRIPT[ \t]*;[ \t]*$/im;
 if(action==='fix')box.value=box.value.replace(new RegExp(pattern,'gim'),'');
 const line=box.value.split('\n').findIndex(v=>pattern.test(v));
 const repeat=labState.issue&&line>=0;
 highlight(line<0?1:repeat?2:3);
 feedbackLab(!box.value.trim()?'Add a script first.':line<0?'No standalone EXIT SCRIPT line found.':repeat?'Already reported · No duplicate created':'Line '+(line+1)+' stops the reload. Mock issue #1 opened. Run again to check for duplicates.',line<0&&!!box.value.trim());
 if(line>=0)labState.issue=true
}
function benchmark(action){
 const zoom=action==='zoom',base=zoom?8:0;
 $('#experiment').innerHTML='<div class="chart">'+[['Match',8.13],['Equals',8.33],['MixMatch',8.4]].map(([k,v])=>'<div>'+k+'<span><i style="width:'+((v-base)/(8.5-base)*100)+'%"></i></span>'+v.toFixed(2)+' s</div>').join('')+'</div><small>Axis · '+base+' to 8.5 seconds</small><br>'+labButton(zoom?'full':'zoom',zoom?'Restore zero baseline':'Zoom in on the gap',true);
 highlight(3);feedbackLab(zoom?'Starting at 8 seconds exaggerates a small gap. The measurements have not changed.':'The spread was about 3%. On this workload I’d pick the clearest expression.',!zoom)
}
function briefing(action){
 const facts=['The fastest average was 8.13 s.','Match is always faster in every Qlik app.','The test included 45 runs.'];
 const s=labState;if(action==='init'||action==='reset')s.approved=new Set();
 if(action.startsWith('claim')){const i=+action.slice(-1);if(s.approved.has(i))s.approved.delete(i);else s.approved.add(i)}
 const draft=action==='write'&&s.approved.size&&!s.approved.has(1);
 $('#experiment').innerHTML='<div class="evidence">Source · 15 runs each for Match (8.13 s), equality (8.33 s) and MixMatch (8.40 s).</div>'+
 (draft?'<p>'+[...s.approved].map(i=>facts[i]).join(' ')+'</p>'+labButton('reset','Review again'):facts.map((f,i)=>'<button class="claim" aria-pressed="'+s.approved.has(i)+'" data-test="claim'+i+'">'+(s.approved.has(i)?'✓ ':'+ ')+f+'</button>').join('')+labButton('write','Build draft →',true));
 highlight(draft?3:s.approved.size?2:1);
 feedbackLab(draft?'Local draft ready. Nothing has been posted.':action==='write'&&s.approved.has(1)?'That universal claim goes beyond this test. Remove it before drafting.':'Select the claims the source supports.',draft)
}
function diagnostics(action){
 const rect=scene.getBoundingClientRect();
 const rows=[['Canvas visible',rect.height>0&&rect.width>0],['No page overflow',document.documentElement.scrollWidth<=innerWidth],['Portrait loaded',$('#headshot').naturalWidth>0],['Reduced motion',reduced]];
 $('#experiment').innerHTML='<div class="install">'+rows.map(([name,yes],i)=>'<div><b>'+(yes?'✓':i===3?'–':'!')+'</b>'+name+' · '+(yes?'Yes':'No')+'</div>').join('')+'</div>'+labButton('run','Check again →',true);
 highlight(3);feedbackLab('Scene · '+Math.round(rect.width)+' × '+Math.round(rect.height)+' CSS pixels. Resize or rotate and check again.')
}
function labAction(action){
 [sales,deployment,scriptCheck,benchmark,briefing,diagnostics][experiment](action)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='copyLab')return shareLab(b);
 if(b.dataset.node!==undefined){
 $('#legend').textContent=descriptions[experiment][+b.dataset.node];
 for(const item of document.querySelectorAll('[data-node]'))item.classList.toggle('pickedNode',item===b)
 }
 if(b.dataset.test){tone(490);labAction(b.dataset.test)}
});

// Share only the experiment identifier. Edited inputs never leave the browser.
function followLabLink(){
 const key=location.hash.slice(5);
 if(location.hash.startsWith('#lab-')&&experiments.some(e=>e[0]===key))openPage(key)
}
function clearLabLink(){
 if(typeof location!=='undefined'&&location.hash.startsWith('#lab-'))history.replaceState(null,'',location.pathname+location.search)
}
if(typeof window!=='undefined'){
 window.addEventListener('hashchange',followLabLink);
 window.addEventListener('DOMContentLoaded',followLabLink)
}
async function shareLab(button){
 const link=location.origin+location.pathname+'#lab-'+experiments[experiment][0];
 try{
  await navigator.clipboard.writeText(link);
  button.textContent='Link copied ✓'
 }catch{
  const field=document.createElement('input');field.value=link;field.readOnly=true;
  field.setAttribute('aria-label','Project link');button.replaceWith(field);field.focus();field.select()
 }
}
