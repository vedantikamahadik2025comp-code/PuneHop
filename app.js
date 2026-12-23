const icons={ticket:'M2 5H22V9a3 3 0 0 0 0 6v4H2v-4a3 3 0 0 0 0-6ZM15 6v2m0 3v2m0 3v2',clock:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M12 7v5l3 2',expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',pin:'M20 10Q20 15 12 22Q4 15 4 10A8 8 0 1 1 20 10 M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0',from:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',swap:'M3 8h17l-4-4M21 16H4l4 4',search:'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M16 16l5 5',filter:'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0a2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0a2 2 0 1 1 4 0',Metro:'M5 16V6Q5 2 12 2T19 6V16Q19 18 17 18H7Q5 18 5 16M5 11h14M5 6h14M9 18l-3 4m9-4 3 4M8 14h1m6 0h1',Bus:'M4 18V6Q4 3 8 3H16Q20 3 20 6V18zM4 12h16M4 6h16M7 15h1m8 0h1M6 18v3m12-3v3',Walk:'M14 4a1.5 1.5 0 1 1-3 0a1.5 1.5 0 1 1 3 0M5 12l2-4 5-1 3 4 4 1M12 7l-2 7 5 3v5m-5-8-2 5-4 2',Auto:'M3 16v-3l4-8h11l3 5v6h-2m-4 0H9m-4-5h16M11 5v6M9 17a2 2 0 1 1-4 0a2 2 0 1 1 4 0M19 17a2 2 0 1 1-4 0a2 2 0 1 1 4 0'}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+(icons[k]||icons.Auto)+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.i)))
setup(start);setup(end)
let routes=[],budget,weights,defaults=[.7,1.5,.35,.21]
try{weights=JSON.parse(localStorage.hop)}catch{}
weights=weights||defaults.slice()
function persist(){try{localStorage.hop=JSON.stringify(weights)}catch{}}
reset.onclick=()=>{weights=defaults.slice();persist();reset.textContent='Learning reset'}
swap.onclick=()=>{[start.pick,end.pick]=[end.pick,start.pick];[start.title,end.title]=[end.title,start.title];let a=start.value;start.value=end.value;end.value=a;trip.requestSubmit()}
apply.onclick=()=>{if(seat.reportValidity()){prefs.close();trip.requestSubmit()}}
function plan(e){
 e?.preventDefault()
 let from=resolvePlace(start),to=resolvePlace(end)
 clearTrip()
 if(!from||!to){error.textContent='Choose a match for '+(!from?'From':'To')+' or paste coordinates.';(!from?start:end).openSearch();return}
 let [a,b]=endpoints(from,to)
 if(a===b||Math.hypot(xy[a][0]-xy[b][0],xy[a][1]-xy[b][1])<.01){error.textContent='Choose two different places.';return}
 start.pick=from;end.pick=to
  start.value=places[a];end.value=places[b]
 budget=+cash.value
 let w=[weights,[1,0,0,0],[0,1,0,0],[0,0,1,0]][rank.selectedIndex]
 let all=optionsFor(a,b,w)
 all.sort((a,b)=>(a.c>budget)-(b.c>budget)||(a.c>budget?a.c-b.c:0)||a.score-b.score||a.t-b.t||a.c-b.c)
 let kinds=new Set()
 routes=all.filter(r=>{
 let k=r.steps.map(s=>s.m).join()+'|'+(r.back?r.back.steps.map(s=>s.m).join():'')
 if(kinds.has(k))return false
 kinds.add(k);return true})
 let best=routes.slice(0,4)
 if(routes.length){let cheapest=all.reduce((a,b)=>byPrice(a,b)<=0?a:b);if(!best.includes(cheapest)){best.push(cheapest);if(!routes.includes(cheapest))routes.push(cheapest)}}
 for(let m of ['Bus','Metro','Shared auto','Auto']){
 let r=routes.find(r=>m==='Auto'?r.steps.length===1&&r.steps[0].m===m:r.steps.some(s=>s.m===m))
 if(r&&!best.includes(r))best.push(r)}
 routes=routes.filter(r=>best.includes(r))
 caption.innerHTML='Daytime estimates · Check fares before travel.'
 if(!routes.length){list.textContent='No connections found.';detail.textContent='Try another walking limit.';return}
 if(routes[0].c>budget)error.textContent='No route found within ₹'+budget+'. Lowest estimate is ₹'+routes[0].c+'.'
 show(0)
}
function badge(m){return '<span class="icon '+m+'"><svg aria-hidden="true" viewBox="-27 -26 54 52">'+rider(m)+'</svg>'+'</span>'}
function show(i,dir=0){
 document.querySelector("#countRoutes").textContent=routes.length
 list.innerHTML=routes.map((q,j)=>optionCard(q,j,i)).join('')
 if(innerWidth<=680)list.scrollLeft=Math.max(0,list.children[i].offsetLeft-list.offsetLeft)
 let q=routes[i],r=q.back?(dir?q.back:q.out):q
 let pins=[start,end].filter(el=>el.pick.id==null).map(el=>'<small>'+((el===start)!==!!dir?'From':'To')+' · <a target="_blank" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent((18+el.pick.x/1000)+','+(73+el.pick.y/1000))+'">'+esc(el.pick.name)+'</a> · '+esc(el.pick.sub)+'</small>').join('')
 detail.innerHTML=pins+(pins?'<hr>':'')+'<div class=row><h3>'+(returnTrip?(dir?'Return':'Outward'):'Trip')+' breakdown</h3></div><hr><div>'+r.steps.map(s=>{
 let a=esc(places[s.a]),b=esc(places[s.b]),url='https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(destination(s.a))+'&destination='+encodeURIComponent(destination(s.b))+'&travelmode='+(s.m==='Walk'?'walking':s.m==='Auto'?'driving':'transit')
 return '<div class=step>'+badge(s.m)+'<div><b>'+s.m+' to '+b+'</b><small>From '+a+' · '+s.t+' min</small><small>'+(s.m==='Walk'?s.d+' km · <a target="_blank" href="'+url+'">Walking directions</a>':s.info+(people>1?(s.m==='Auto'?' · One vehicle':' · ₹'+s.unit+' × '+people):''))+'</small></div><b>₹'+s.c+'</b></div>'
 }).join('')+'</div><hr><div class=row><b>'+(returnTrip?'This direction':'Estimated total')+' · '+r.t+' min</b><span class=price>₹'+r.c+'</span></div><div class="row note"><small>' +groupSplit(r.c)+ '</small><button id=prefer>Prefer this route</button></div>'
 renderMap(r)
 tripExtras(q,i,dir)
 document.getElementById('prefer').onclick=function(){
 // Pairwise logistic preference learning on normalised cost, time, walking and changes.
 let others=routes.filter(v=>v!==q&&v.c<=budget)
 if(!others.length)others=routes.filter(v=>v!==q)
 for(let other of others){
 let delta=other.x.map((v,k)=>v-q.x[k]),factor=.35/others.length/(1+Math.exp(delta.reduce((s,x,k)=>s+x*weights[k],0)))
 weights=weights.map((v,k)=>Math.max(.03,Math.min(4,v+factor*delta[k])))
 }
 persist();this.textContent=others.length?'Saved for future searches':'Only option';this.disabled=true
 }
}
trip.onsubmit=plan;plan()
