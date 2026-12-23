// Side views face right. The map mirrors each rider to match its direction.
function rider(mode){
 const wheel=x=>'<circle cx="'+x+'" cy="12" r="5.3" fill="#142937"/><circle cx="'+x+'" cy="12" r="2.2" fill="#cfdae2" stroke="none"/>'
 const glass='#b3e4f1',ink='#132e3e'
 const shared=mode==='Shared auto'
 const boy=`<g stroke-linecap="round" stroke-linejoin="round">
 <g class="limb far"><path d="M0 3L1 11L0 19" stroke="#203650" stroke-width="6"/><path d="M0 19h4" stroke-width="4"/></g>
 <path d="M2 -8l6 9 4-2" fill="none" stroke="#a65b34" stroke-width="4" class="swing far"/>
 <rect x="-10" y="-9" width="9" height="13" rx="3" fill="#058e87"/>
 <g class="limb"><path d="M0 3L2 11L0 19" stroke="#2e5996" stroke-width="6" fill="none"/><path d="M0 19h4" stroke-width="4"/></g>
 <path d="M-4 4l1-12q5-5 8 1L6 4Z" fill="#ffac20"/>
 <path d="M0 -7l-2 7 5 3" stroke="#cd804b" stroke-width="4.5" fill="none" class="swing"/>
 <circle cx="3" cy="-15" r="7" fill="#efad73"/>
 <path d="M-4-13q-4-9 4-10q9-2 11 4l-9 1-3 6Z" fill="#263243"/>
 <circle cx="7" cy="-15" r=".95" stroke="none" fill="#142937"/></g>`
 const auto=`<path d="M-21 11V-8Q-21-15-14-15H5Q11-15 14-8L20 5V11Z" fill="#ffbc14"/>
 <path d="M-21-5v-5q0-5 8-5H6q5 0 7 6H-1V6h-20Z" fill="${shared?'#8a378f':ink}"/>
 <path d="M5-8h7l5 10H5Z" fill="${glass}"/>
 <rect x="-17" y="-7" width="12" height="10" rx="1" fill="${glass}"/>
 ${shared?'<path d="M-16-1v-3m7 3v-3" stroke="#502753" stroke-width="4" stroke-linecap="round"/>':''}
 <path d="M-21 6H20" stroke-width="3"/><path d="M14 9Q19 4 23 10" fill="#ffb11c"/>${wheel(-13)}${wheel(16)}`
 const bus=`<rect x="-24" y="-15" width="48" height="27" rx="5" fill="#009782"/><path d="M-23 3H23" stroke="white" stroke-width="3"/>
 <rect x="-20" y="-11" width="40" height="10" rx="2" fill="${glass}"/><path d="M-10-11V0M0-11V0M10-11V0"/>${wheel(-15)}${wheel(15)}`
 const train=`<path d="M-25 12V-12Q-25-15-21-15H9Q16-15 24 5Q27 12 18 12Z" fill="#f6fbff"/>
 <path d="M-25 5H23" stroke="#315ed0" stroke-width="6"/><path d="M10-12H14L21 0H10Z" fill="#234467"/>
 <rect x="-21" y="-10" width="25" height="8" rx="1" fill="${glass}"/><path d="M-13-10v8m9-8v8M-21 15H17" stroke-width="3"/>`
 return '<g stroke="'+ink+'" stroke-width="1.7" stroke-linejoin="round">'+(mode==='Walk'?boy:mode==='Bus'?bus:mode==='Metro'?train:auto)+'</g>'
}
const modeName={Walk:'Walking',Auto:'Rickshaw','Shared auto':'Shared rickshaw',Bus:'PMPML bus',Metro:'Metro'}
const dash={Walk:'1 10',Bus:'16 6',Auto:'9 5','Shared auto':'13 5 2 5',Metro:'none'}
function motionLayer(view,overlay,route,legend,colors){
 const tip=document.createElement('div')
 tip.className='rideTip';tip.hidden=true;view.append(tip)
 const pause=document.createElement('button')
 pause.className='pauseRide'
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,clock=0,last=0,frame,paths=[],hot=-1
 function update(){
 pause.textContent=paused?'▶ Play':'Ⅱ Pause'
 pause.setAttribute('aria-label',paused?'Play route animation':'Pause route animation')
 view.classList.toggle('still',paused)
 }
 pause.onclick=()=>{paused=!paused;update()}
 update();view.append(pause)
 function hide(){
 hot=-1;tip.hidden=true
 for(let p of paths)p.node.classList.remove('lit','dim')
 for(let btn of legend.children)btn.classList.remove('lit')
 }
 function highlight(i,x,y){
 if(hot!==i){
 hide();hot=i
 const s=route.steps[i]
 paths.forEach((p,j)=>p.node.classList.add(i===j?'lit':'dim'))
 legend.children[i].classList.add('lit')
 tip.innerHTML='<b></b><span></span>'
 tip.firstChild.textContent=modeName[s.m]+' · ₹'+s.c+' · '+s.t+' min'
 tip.lastChild.textContent=places[s.a]+' to '+places[s.b]
 tip.style.borderColor=colors[s.m];tip.hidden=false
 }
 tip.style.left=Math.max(6,Math.min(view.clientWidth-tip.offsetWidth-6,x-tip.offsetWidth/2))+'px'
 tip.style.top=(y>tip.offsetHeight+38?y-tip.offsetHeight-30:Math.min(view.clientHeight-tip.offsetHeight-6,y+32))+'px'
 }
 function hit(e){
 let rect=view.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
 if(e.target.closest('button,a')){hide();return}
 let best=e.pointerType==='touch'?24:14,index=-1
 paths.forEach(({pts,px,py},i)=>{
 if(Math.hypot(x-px,y-py)<19){best=0;index=i}
 for(let j=1;j<pts.length;j++){
 let [a,b]=pts[j-1],dx=pts[j][0]-a,dy=pts[j][1]-b
 let k=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)))
 let d=Math.hypot(x-a-k*dx,y-b-k*dy)
 if(d<best){best=d;index=i}
 }
 })
 view.style.cursor=index<0?'grab':'pointer'
 if(index>=0)highlight(index,x,y);else hide()
 }
 view.onpointerleave=e=>{if(e.pointerType==='mouse')hide()}
 function paint(){
 paths.forEach((p,i)=>{
 let {track,len,actor}=p
 if(!len)return
 const margin=Math.min(len*.29,32),span=len-2*margin
 const phase=(.35+i*.21+clock/(Math.max(3400,span*32)))%1
 const pos=margin+span*phase
 let {x,y}=track.getPointAtLength(pos)
 let dir=track.getPointAtLength(pos+1).x<track.getPointAtLength(pos-1).x?-1:1
 let vertical=Math.abs(p.pts.at(-1)[1]-p.pts[0][1])>Math.abs(p.pts.at(-1)[0]-p.pts[0][0])
 let lift=len<100&&!vertical?(y<48?38:-38):0
 let shift=len<100&&vertical?(x>view.clientWidth-80?-42:42):0
 p.px=x+shift;p.py=y+lift
 actor.setAttribute('transform','translate('+x+' '+y+')')
 actor.querySelector('line').setAttribute('y2',lift)
 actor.querySelector('line').setAttribute('x2',shift)
 actor.querySelector('.picture').setAttribute('transform','translate('+shift+' '+lift+') scale('+dir*.8+' .8)')
 actor.style.opacity=paused||hot===i?1:Math.min(1,phase*15,(1-phase)*15)
 })
 }
 function loop(now){
 if(!paused){clock+=Math.min(60,now-last);paint()}
 last=now;frame=requestAnimationFrame(loop)
 }
 frame=requestAnimationFrame(loop)
 function reset(points){
 hide()
 paths=points.map((pts,i)=>{
 const node=overlay.children[i],track=node.querySelectorAll('polyline')[1],m=route.steps[i].m
 track.setAttribute('stroke-dasharray',dash[m]);node.classList.add('tripLine')
 node.insertAdjacentHTML('beforeend','<g class="actor"><line stroke="'+colors[m]+'" stroke-width="2"/><g class="picture">'+rider(m)+'</g></g>')
 return {pts,node,track,len:track.getTotalLength(),actor:node.querySelector('.actor')}
 })
 paint()
 }
 return {reset,hit,hide,stop:()=>cancelAnimationFrame(frame)}
}
