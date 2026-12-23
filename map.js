// Project planner coordinates to Web Mercator at the requested tile zoom.
function project(id,z){
 const [lat,lon]=xy[id], k=256*2**z
 return [(180+73+lon/1000)*k/360,(1-Math.asinh(Math.tan((18+lat/1000)*Math.PI/180))/Math.PI)*k/2]
}
function segment(line,a,b){
 const i=line.indexOf(a),j=line.indexOf(b)
 let path=line.slice(Math.min(i,j),Math.max(i,j)+1)
 return i>j?path.reverse():path
}
function mapLeg(s){
 if(s.m==='Metro'){
 for(let line of [aqua,purple])if(line.includes(s.a)&&line.includes(s.b))return segment(line,s.a,s.b)
 return [...segment(aqua.includes(s.a)?aqua:purple,s.a,9),...segment(aqua.includes(s.b)?aqua:purple,9,s.b).slice(1)]
 }
 return s.via||[s.a,s.b]
}
let stopMap=()=>{}
function renderMap(route){
 stopMap()
 const colors={Walk:'#425363',Auto:'#ce580f','Shared auto':'#a04196',Bus:'#00826e',Metro:'#315ed0'}
 const paths=route.steps.map(mapLeg)
 const endpoints=[route.steps[0].a,...route.steps.map(s=>s.b)]
 const pins=endpoints.map((id,i)=>({id,text:i===0?'A':i===endpoints.length-1?'B':String(i),name:places[id]}))
 if(route.steps.some(s=>s.info.includes('Change at District Court')))pins.push({id:9,text:'⇄',name:'Change lines at District Court'})
 const wrap=document.createElement('div')
 wrap.className='routeMap'
 wrap.innerHTML='<div class="row"><h3>Route map</h3><div class="line"><button class="fit">Show full trip</button><button class="expandMap" aria-label="Expand map" title="Expand map"></button></div></div><div class="viewport" tabindex="0" aria-label="Trip map. Use arrow keys to pan, plus or minus to zoom."><div class="tiles"></div><svg class="overlay" aria-hidden="true"></svg><div class="markers"></div><div class="zoom"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button></div><div class="mapCredit"><span></span><a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap contributors</a></div></div><div class="legs"></div><small class="mapStatus"></small><small>Hover or tap a line to see the fare and time. Paths are approximate.</small><hr>'
 detail.prepend(wrap)
 const get=q=>wrap.querySelector(q),view=get('.viewport'),tiles=get('.tiles'),overlay=get('.overlay'),markers=get('.markers'),status=get('.mapStatus'),legend=get('.legs')
 const motion=motionLayer(view,overlay,route,legend,colors)
 let cx,cy,z,focus=-1,drag=null
 function bounds(ids){
 let w=view.clientWidth,h=view.clientHeight
 for(z=18;z>8;z--){
 let pts=ids.map(i=>project(i,z)),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
 let l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys)
 cx=(l+r)/2-18;cy=(t+b)/2-6
 if(r-l<w-124&&b-t<h-100)break
 }
 }
 function draw(){
 let w=view.clientWidth,h=view.clientHeight,left=cx-w/2,top=cy-h/2
 const point=id=>{let [x,y]=project(id,z);return [Math.round(x-left),Math.round(y-top)]}
 let old=new Map(Array.from(tiles.children).map(img=>[img.dataset.key,img]))
 for(let x=Math.floor(left/256);x<=Math.floor((left+w)/256);x++)for(let y=Math.floor(top/256);y<=Math.floor((top+h)/256);y++){
 let key=z+'/'+x+'/'+y,img=old.get(key)
 if(!img){
 img=new Image();img.alt='';img.dataset.key=key
 img.onerror=()=>{if(img.isConnected)get('.mapCredit span').textContent='Street tiles unavailable · '}
 img.src='https://tile.openstreetmap.org/'+key+'.png';tiles.append(img)
 }
 old.delete(key);img.style.transform='translate('+Math.round(256*x-left)+'px,'+Math.round(256*y-top)+'px)'
 }
 old.forEach(img=>img.remove())
 overlay.innerHTML=paths.map((path,i)=>{
 let points=path.map(p=>point(p).join(',')).join(' '),m=route.steps[i].m
 return '<g opacity="'+(focus<0||focus===i?1:.35)+'" stroke-linejoin="round" stroke-linecap="round" fill="none"><polyline points="'+points+'" stroke="white" stroke-width="9"/><polyline points="'+points+'" stroke="'+colors[m]+'" stroke-width="5" '+(m==='Walk'?'stroke-dasharray="2 9"':'')+'/>'+path.slice(1,-1).map(p=>{let [x,y]=point(p);return '<circle cx="'+x+'" cy="'+y+'" r="3" fill="white" stroke="'+colors[m]+'" stroke-width="2"/>'}).join('')+'</g>'
 }).join('')
 motion.reset(paths.map(path=>path.map(point)))
 markers.replaceChildren()
 pins.forEach((p,i)=>{
 let [x,y]=point(p.id),btn=document.createElement('button')
 btn.className='placePin';btn.style.left=x+'px';btn.style.top=y+'px'
 btn.style.background=i===0?'#00675e':i===endpoints.length-1?'#bf4418':'#152f3d'
 btn.title=p.name;btn.textContent=p.text;btn.setAttribute('aria-label',p.text+' '+p.name)
 btn.onclick=()=>{status.textContent=p.text+' · '+p.name;zoom(1,p.id)}
 markers.append(btn)
 })
 }
 function zoom(delta,id){
 const next=Math.max(9,Math.min(19,z+delta)),scale=2**(next-z)
 ;[cx,cy]=id==null?[cx*scale,cy*scale]:project(id,next)
 z=next;draw()
 }
 function fit(i=-1){
 focus=i
 bounds(i===-1?paths.flat():paths[i])
 status.textContent=i===-1?pins.map(p=>p.text+' · '+p.name).join('   /   '):places[route.steps[i].a]+' to '+places[route.steps[i].b]+' · '+route.steps[i].t+' min'
 Array.from(legend.children).forEach((btn,n)=>btn.setAttribute('aria-pressed',i===n))
 draw()
 }
 route.steps.forEach((s,i)=>{
 let btn=document.createElement('button')
 btn.style.setProperty('--mode',colors[s.m]);btn.innerHTML='<svg viewBox="-28 -26 56 50" aria-hidden="true">'+rider(s.m)+'</svg>'+modeName[s.m]+' ₹'+s.c;btn.onclick=()=>fit(focus===i?-1:i)
 legend.append(btn)
 })
 const expand=get('.expandMap')
 expand.innerHTML=icon('expand')
 expand.onclick=()=>{
 const big=wrap.classList.toggle('big')
 document.body.classList.toggle('mapOpen',big)
 const label=big?'Close map':'Expand map'
 expand.setAttribute('aria-label',label);expand.title=label;expand.innerHTML=big?'✕':icon('expand')
 }
 const escape=e=>{if(e.key==='Escape'&&wrap.classList.contains('big'))expand.click()}
 document.addEventListener('keydown',escape)
 get('.fit').onclick=()=>fit()
 get('.zoom').children[0].onclick=()=>zoom(1)
 get('.zoom').children[1].onclick=()=>zoom(-1)
 view.onpointerdown=e=>{
 if(e.target.closest('button,a')||!e.isPrimary)return
 view.setPointerCapture(e.pointerId);drag=[e.clientX+cx,e.clientY+cy,e.clientX,e.clientY,false]
 }
 view.onpointermove=e=>{if(!drag){if(e.pointerType!=='touch')motion.hit(e);return}
 if(e.isPrimary){
 if(!drag[4]&&Math.hypot(e.clientX-drag[2],e.clientY-drag[3])<5)return
 drag[4]=true;cx=drag[0]-e.clientX;cy=drag[1]-e.clientY;draw()}}
 view.onpointerup=e=>{if(drag&&!drag[4])motion.hit(e)}
 view.onlostpointercapture=()=>drag=null
 view.onkeydown=e=>{
 if(e.target!==view)return
 let move={ArrowLeft:[-70,0],ArrowRight:[70,0],ArrowUp:[0,-70],ArrowDown:[0,70]}[e.key]
 if(move){e.preventDefault();cx+=move[0];cy+=move[1];draw()}
 if(['+','=','-'].includes(e.key))zoom(e.key==='-'?-1:1)
 }
 const observer=new ResizeObserver(()=>fit(focus))
 observer.observe(view);stopMap=()=>{document.removeEventListener('keydown',escape);document.body.classList.remove('mapOpen');motion.stop();observer.disconnect()}
 fit()
}
