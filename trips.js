const party=document.querySelector('#party'),both=document.querySelector('#both'),skipShare=document.querySelector('#skipShare')
let people=1,returnTrip=false
function priceTrip(r,w,n){
 const steps=r.steps.map(s=>({...s,unit:s.c,c:s.c*(s.m==='Auto'?1:n)}))
 const c=steps.reduce((v,s)=>v+s.c,0)
 const x=[c/n/50,...r.x.slice(1)]
 return {...r,steps,c,x,score:x.reduce((v,f,i)=>v+w[i]*f,0)}
}
function compareTrips(a,b){return a.score-b.score||a.t-b.t||a.c-b.c||a.walk-b.walk}
function byPrice(a,b){return a.c-b.c||compareTrips(a,b)}
// Keep the best return for every price threshold. Search by remaining budget.
function combineTrips(out,back,limit){
 const sorted=back.slice().sort(byPrice)
 if(!sorted.length)return []
 let best=sorted[0]
 const prefix=sorted.map(r=>{if(compareTrips(r,best)<0)best=r;return best})
 return out.map(o=>{
 let lo=0,hi=sorted.length
 while(lo<hi){let mid=(lo+hi)>>1;if(sorted[mid].c<=limit-o.c)lo=mid+1;else hi=mid}
 const b=prefix[Math.max(0,lo-1)]
 return {out:o,back:b,c:o.c+b.c,t:o.t+b.t,walk:o.walk+b.walk,score:o.score+b.score,x:o.x.map((v,k)=>(v+b.x[k])/2),steps:o.steps}
 })
}
function optionsFor(a,b,w){
 people=+party.value;returnTrip=both.checked
 function get(u,v){return choices(u,v,+seat.value,+walk.value)
 .filter(r=>!skipShare.checked||!r.steps.some(s=>s.m==='Shared auto'))
 .map(r=>priceTrip(r,w,people))}
 const out=get(a,b)
 if(!returnTrip)return out
 const back=get(b,a)
 let pairs=combineTrips(out,back,budget)
 // Also include a guaranteed minimum-price combination.
 if(out.length&&back.length)pairs.push(combineTrips([out.reduce((x,y)=>byPrice(x,y)<=0?x:y)],back,0)[0])
 return pairs
}
function groupSplit(c){
 if(people===1)return '1 traveller'
 let base=Math.floor(c/people),left=c%people
 return left?left+' × ₹'+(base+1)+' + '+(people-left)+' × ₹'+base:'₹'+base+' each'
}
function stepsLabel(r){return r.steps.map(s=>badge(s.m)+s.m).join('<span class=sep>›</span>')}
function optionCard(q,j,i){
 let outward='<div class="line modes">'+stepsLabel(q)+'</div>'
 let back=q.back?'<small>Return · '+q.back.steps.map(s=>s.m).join(' › ')+' · ₹'+q.back.c+'</small>':''
 const lowest=Math.min(...routes.map(p=>p.c)),quick=Math.min(...routes.filter(p=>p.c<=budget).map(p=>p.t))
 let label=q.c>budget?'₹'+(q.c-budget)+' over':!j?rank.value:q.c===lowest?'Lowest fare':q.t===quick?'Fastest':''
 return '<button class="option '+(i===j?'active':'')+'" aria-pressed="'+(i===j)+'" onclick="show('+j+');if(innerWidth<=680)detail.scrollIntoView({behavior:&quot;smooth&quot;})"><div class=row><div>'+outward+back+'</div><span class=price>₹'+q.c+'</span></div><div class="row muted"><div class="line stats">'+icon('clock')+q.t+' min <span></span>'+icon('Walk')+q.walk+' min walk</div>'+(label?'<span class="tag '+(q.c>budget?'over':'')+'">'+label+'</span>':'')+'</div></button>'

}
function tripExtras(q,i,dir){
 const parts=q.back?[q.out,q.back]:[q]
 const group=people>1
 let cheapest=routes.reduce((a,b)=>byPrice(a,b)<=0?a:b)
 let faster=routes.filter(v=>v.c<=budget&&v.t<q.t).sort((a,b)=>a.t-b.t||a.c-b.c)[0]
 let alt=cheapest.c<q.c?cheapest:faster
 let text=''
 if(alt){
 let dc=alt.c-q.c,dt=alt.t-q.t
 text=(dc<0?'Save ₹'+(-dc):'Save '+(-dt)+' min')+(dc<0?(dt>0?' with '+dt+' more min':dt<0?' and '+(-dt)+' min':' at the same travel time'):(dc?' for ₹'+dc+' more':' at the same fare'))
 }
 const share=parts.flatMap(r=>r.steps).filter(s=>s.m==='Shared auto')
 const max=share.length?Math.floor((budget-q.c+share.reduce((n,s)=>n+s.c,0))/(share.length*people)):0
 let tabs=returnTrip?'<div class=tripTabs>'+parts.map((part,n)=>'<button aria-pressed="'+(dir===n)+'" onclick="show('+i+','+n+')">'+(n?'Return':'Outward')+' · ₹'+part.c+'</button>').join('')+'</div>':''
 let top=document.createElement('div')
 top.innerHTML='<div class="tripTotal"><div class=row><div><b>'+(returnTrip?'Round trip':'One way')+' · '+people+' '+(group?'travellers':'traveller')+'</b><small>'+q.t+' min total'+(group?' · '+groupSplit(q.c):'')+'</small></div><div><strong>₹'+q.c+'</strong><small>'+Math.abs(budget-q.c)+ ' rupees '+(budget>=q.c?'left':'over')+'</small></div></div>'+(alt?'<button class=trade onclick="show('+routes.indexOf(alt)+')">'+text+' · View route</button>':'')+'</div>'+tabs
 detail.querySelector('.routeMap').after(top)
 if(returnTrip)detail.prepend(top.querySelector('.tripTabs'))
 const extra=document.createElement('div')
 extra.className='backups'
 const current=parts[dir].steps.find(s=>s.m==='Shared auto')
 if(current){
 const meter=graph[current.a].find(s=>s.b===current.b&&s.m==='Auto')
 const cost=meter?.c
 const altText=cost?'A metered rickshaw is about ₹'+cost+' for your group. Above ₹'+Math.floor(cost/people)+' per seat, the meter looks cheaper.':'Confirm the fare before boarding.'
 extra.innerHTML='<b>At the shared-auto stand</b><small>'+altText+'</small><small>'+(max>0?'Your budget allows up to ₹'+max+' per seat'+(share.length>1?' on each ride':'')+', if other fares stay the same.':'Other legs use up the budget. Try another route.')+'</small><button id=noStand>Replan entire trip without shared autos</button>'
 }
 extra.insertAdjacentHTML('beforeend','<button id=copyTrip>Copy trip plan</button><small id=copyMessage role=status></small>')
 detail.append(extra)
 if(current)extra.querySelector('#noStand').onclick=()=>{skipShare.checked=true;trip.requestSubmit();detail.scrollIntoView({block:'start'})}
 extra.querySelector('#copyTrip').onclick=async()=>{
 const note=['PuneHop · '+people+' traveller(s) · ₹'+q.c+' estimated · '+q.t+' min',groupSplit(q.c),...parts.flatMap((r,n)=>[(n?'Return':'Outward')+' · ₹'+r.c,...r.steps.map(s=>places[s.a]+' → '+places[s.b]+' · '+s.m+' · ₹'+s.c+' · '+s.t+' min · '+s.info)]),'Daytime estimates only. Confirm fares and availability.'].join('\n')
 const msg=extra.querySelector('#copyMessage')
 try{await navigator.clipboard.writeText(note);msg.textContent='Trip copied. Paste it into a message.'}
 catch{msg.textContent='Select and copy your trip below.';let area=document.createElement('textarea');area.value=note;area.readOnly=true;msg.append(area);area.select()}
 }
}
for(let control of [party,both,skipShare])control.onchange=()=>{
 document.querySelector('#budgetTitle').textContent=both.checked?'Trip budget':+party.value>1?'Group budget':'Budget'
 if(trip.checkValidity())trip.requestSubmit();else clearTrip()
}
