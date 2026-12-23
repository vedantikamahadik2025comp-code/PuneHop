// Local search remains available when the online gazetteer is unavailable.
const base=places.length, original=graph.map(row=>row.length)
const aliases={8:'shivajinagar',9:'civil court',11:'mahatma phule mandai',12:'swarget स्वारगेट',20:'pune municipal corporation',22:'pune station pune junction पुणे स्टेशन',25:'yerawada',27:'ramwadi metro',28:'phoenix mall viman nagar phoenix market city',33:'katraj bus stand कात्रज',34:'bharati vidyapeeth college dhankawadi',41:'shanivar wada शनिवार वाडा',42:'fc college',43:'lohegaon airport pnq',45:'rajiv gandhi zoological park',46:'dagdusheth halwai ganpati',47:'sppu savitribai phule pune university'}
const local=places.map((name,id)=>({name,id,sub:id<28?'Metro station · Pune':'Stop or landmark · Pune',alias:aliases[id]||''}))
// Approximate locality centres, not individual buildings.
for(let line of `Baner|560|779
Balewadi|574|773
Balewadi High Street|570|775
Aundh|559|808
Bavdhan|511|777
Bhugaon|498|750
Pashan|538|795
Sus|548|753
Wakad|598|764
Tathawade|616|750
Hinjawadi Phase 1|586|738|hinjewadi phase 1
Hinjawadi Phase 2|598|711|hinjewadi phase 2
Hinjawadi Phase 3|584|686|hinjewadi phase 3
Hinjawadi Chowk|592|738|hinjewadi
Pimple Saudagar|598|797
Pimple Nilakh|582|784
Pimple Gurav|586|815
Rahatani|603|792
Pimpri|622|803
Chinchwad|631|781
Ravet|651|741
Akurdi|648|768
Nigdi|650|770
Bhosari|629|848
Moshi|671|850
Dighi|614|879
Vishrantwadi|574|879
Dhanori|589|896
Lohegaon|598|927
Wagholi|580|982
Kharadi|551|943
Viman Nagar|568|914|vimannagar
Koregaon Park|537|894|kp
Koregaon Park Lane 7|536|901
Kalyani Nagar Central|550|904
Mundhwa|534|932
Magarpatta City|516|927
Amanora Mall|519|934
Hadapsar Gadital|501|940
Hadapsar|501|932
Fursungi|472|978|phursungi
Manjri|497|975
Wanowrie|490|901|wanwadi
Kondhwa|475|890
Kondhwa Budruk|453|886
NIBM Road|477|900
Undri|455|917
Pisoli|445|904
Camp|513|879
MG Road Camp|516|880
Pune Cantonment|505|887
Katraj Chowk|453|857
Ambegaon Budruk|454|841
Narhe|453|822
Dhayari|446|807
Vadgaon Budruk|466|825
Sinhagad Road|477|822
Dhankawadi|466|853
Bibwewadi|471|863
Sahakar Nagar|485|852
Market Yard|484|870
Gultekdi|490|867
Mukund Nagar|493|860
Parvati Paytha|497|847
Dattawadi|498|837
Kothrud|507|807
Karve Nagar|490|815
Warje|486|799
Uttam Nagar|469|781
Khadakwasla|440|768
Erandwane|504|832
Prabhat Road|513|832
Law College Road|514|828
Model Colony|533|839
Senapati Bapat Road|531|830|sb road
Shivaji Nagar Bus Stand|532|850
Sadashiv Peth|511|848
Narayan Peth|516|850
Shukrawar Peth|509|857
Budhwar Peth|516|857
Rasta Peth|519|868
Laxmi Road|514|856
Tilak Road|507|850
Bajirao Road|512|855
Deccan College|549|873
COEP Technological University|530|856|college of engineering pune
MIT World Peace University|517|814|mit wpu
VIT Pune Bibwewadi|463|868|vishwakarma institute of technology
PICT Dhankawadi|458|851|pune institute of computer technology
Sinhgad College Vadgaon|467|826
Symbiosis Viman Nagar|568|908
Pune Institute of Business Management|433|751|pibm
City Pride Kothrud|495|821
Pavilion Mall|533|830
Seasons Mall|519|932
Pune Okayama Friendship Garden|490|836|pu la deshpande garden
Pataleshwar Caves|527|850
Raja Dinkar Kelkar Museum|510|854
FC Road|521|841`.split('\n')){
 let [name,x,y,alias='']=line.split('|')
 local.push({name,x:+x,y:+y,alias,sub:'Approximate location · Pune region'})
}
function norm(s){return s.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim()}
function distance(a,b){
 let prev=Array.from({length:b.length+1},(_,i)=>i)
 for(let i=1;i<=a.length;i++){
 let row=[i]
 for(let j=1;j<=b.length;j++)row.push(Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+(a[i-1]!==b[j-1])))
 prev=row
 }
 return prev[b.length]
}
function score(q,p){
 let name=norm(p.name),alias=norm(p.alias||''),all=name+' '+alias
 if(q===name)return 0
 if(q===alias||['pune station','pune junction','पुणे स्टेशन','swarget','स्वारगेट','कात्रज','phoenix mall','phoenix market city','sppu','kp','civil court','pnq','fc college','shivajinagar','शनिवार वाडा','pict','mit wpu','vit pune','coep'].includes(q)&&(' '+alias+' ').includes(' '+q+' '))return 1
 if(name.startsWith(q))return 2
 if(all.includes(q))return 3
 let words=all.split(' ')
 if(q.split(' ').every(t=>words.some(w=>w.startsWith(t))))return 4
 if(q.length>=4&&q.length<60&&q.split(' ').every(t=>words.some(w=>w.startsWith(t)||t.length>=4&&distance(t,w)<=Math.floor(t.length/4))))return 5
 return 99
}
function inside(lat,lon){return lat>=18.38&&lat<=18.75&&lon>=73.62&&lon<=74.08}
function pin(v){
 let pair=v.trim().match(/^@?(\d{2}\.\d+)\s*[, ]\s*(\d{2}\.\d+)$/)
 if(!pair)return null
 let x=+pair[1],y=+pair[2]
 return inside(x,y)?{name:x.toFixed(6)+', '+y.toFixed(6),sub:'Exact pin · Pune region',x:(x-18)*1000,y:(y-73)*1000}:null
}
const cache=new Map()
async function lookup(q,signal){
 if(cache.has(q))return cache.get(q)
 const params=new URLSearchParams({q,lat:'18.52',lon:'73.86',bbox:'73.62,18.38,74.08,18.75',limit:'12'})
 const res=await fetch('https://photon.komoot.io/api/?'+params,{signal,referrerPolicy:'no-referrer',credentials:'omit'})
 if(!res.ok)throw Error()
 let found=[]
 for(let f of (await res.json()).features){
 let [lon,lat]=f.geometry.coordinates,p=f.properties
 if(!inside(lat,lon))continue
 let name=p.name||[p.housenumber,p.street].filter(Boolean).join(' ')
 if(!name)continue
 let sub=[...new Set([p.housenumber,p.street,p.locality,p.district,p.city,p.postcode].filter(x=>x&&x!==name))].join(', ')
 if(found.some(r=>r.name===name&&Math.hypot(r.x-(lat-18)*1000,r.y-(lon-73)*1000)<.2))continue
 found.push({name,sub:(sub||'Pune region')+' · '+lat.toFixed(4)+', '+lon.toFixed(4),x:(lat-18)*1000,y:(lon-73)*1000})
 }
 cache.set(q,found);return found
}
function resolvePlace(el){
 let q=norm(el.value)
 if(el.pick&&el.pick.name===el.value)return el.pick
 if(!q)return null
 let exact=local.filter(p=>score(q,p)<=1);if(exact.some(p=>norm(p.name)===q))return exact.find(p=>norm(p.name)===q)
 return pin(el.value)||(exact.length===1?exact[0]:null)
}
function clearTrip(){document.querySelector("#countRoutes").textContent="";stopMap();list.replaceChildren();detail.replaceChildren();caption.textContent='';error.textContent=''}
function setup(el){
 let box=document.createElement('div')
 box.className='suggest';box.id=el.id+'-list';box.hidden=true
 box.setAttribute('role','listbox');el.closest('label').after(box)
 el.setAttribute('role','combobox');el.setAttribute('aria-controls',box.id);el.setAttribute('aria-autocomplete','list')
 let timer,req,rows=[],active=-1
 function close(){
 clearTimeout(timer);req?.abort();box.hidden=true;el.setAttribute('aria-expanded','false');el.removeAttribute('aria-activedescendant')
 }
 function choose(p){
 el.pick=p;el.value=p.name;el.title=p.sub;clearTrip();close();el.blur()
 }
 function paint(items,msg){
 let field=el.closest('label')
 box.style.left=Math.min(field.offsetLeft,trip.clientWidth-box.offsetWidth-10)+'px'
 box.style.top=field.offsetTop+field.offsetHeight+5+'px'
 box.replaceChildren();rows=items;active=-1;el.removeAttribute('aria-activedescendant')
 for(let [i,p] of items.entries()){
 let opt=document.createElement('div');opt.id=box.id+i;opt.setAttribute('role','option')
 let title=document.createElement('b'),sub=document.createElement('small')
 title.textContent=p.name;sub.textContent=p.sub;opt.append(title,sub)
 opt.onmousedown=e=>e.preventDefault();opt.onclick=e=>{e.preventDefault();choose(p)};box.append(opt)
 }
 let status=document.createElement('small');status.textContent=msg;status.setAttribute('role','status');box.append(status)
 }
 function search(online){
 close();box.hidden=false;el.setAttribute('aria-expanded','true')
 let query=el.value.trim(),q=norm(query),point=pin(query)
 if(point)return paint([point],'Use this pin for a precise location.')
 if(/^@?\d+\.\d+[, ]/.test(query))return paint([],'Enter latitude, longitude within the Pune region.')
 let matches=q?local.map(p=>[p,score(q,p)]).filter(r=>r[1]<99).sort((a,b)=>a[1]-b[1]||a[0].name.length-b[0].name.length).map(r=>r[0]):[]
 if(!online||q.length<3)return paint(matches.slice(0,6),'Enter a place and area or paste coordinates. Name searches use Photon.')
 paint(matches.slice(0,5),'Searching Pune with Photon…')
 timer=setTimeout(async()=>{
 let controller=req=new AbortController(),timeout=setTimeout(()=>controller.abort(),6500)
 try{
 let map=await lookup(query,controller.signal)
 if(req!==controller||box.hidden)return
 let merged=[...matches.slice(0,2),...map,...matches.slice(2)]
 paint(merged.slice(0,12),map.length?'Map results © OpenStreetMap contributors':'No extra map matches. Try a nearby road or paste coordinates.')
 }catch{if(req===controller&&!box.hidden)paint(matches.slice(0,8),'Online search unavailable. Try a local name or paste coordinates.')}
 finally{clearTimeout(timeout)}
 },700)
 }
 el.oninput=()=>{el.pick=null;el.title='';clearTrip();search(true)}
 el.onfocus=()=>{el.select();search(false)}
 el.onblur=()=>setTimeout(()=>{if(document.activeElement!==el)close()},180)
 el.onkeydown=e=>{
 if(e.key==='Escape')return close()
 if(box.hidden)return
 if(e.key==='Enter'&&active>=0){e.preventDefault();choose(rows[active]);return}
 if(['ArrowDown','ArrowUp'].includes(e.key)&&rows.length){
 e.preventDefault();active=(active+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length
 rows.forEach((_,i)=>box.children[i].setAttribute('aria-selected',i===active))
 let opt=box.children[active];el.setAttribute('aria-activedescendant',opt.id);opt.scrollIntoView({block:'nearest'})
 }
 }
 el.openSearch=()=>{el.focus();search(true)}
 close()
}
function addEndpoint(p){
 if(p.id!=null)return p.id
 let id=places.length;places.push(p.name);xy.push([p.x,p.y]);graph.push([])
 for(let i=0;i<id;i++){
 let d=Math.max(.1,road(i,id))
 for(let [a,b] of [[id,i],[i,id]]){
 if(d<=1.6)edge(a,b,'Walk',0,Math.ceil(d*13),'',d)
 edge(a,b,'Auto',Math.max(30,Math.round(d*20)),4+Math.ceil(d*3.1),'Day meter · about '+d+' km')
 }
 }
 return id
}
function endpoints(from,to){
 places.length=xy.length=graph.length=base
 graph.forEach((r,i)=>r.length=original[i])
 return [addEndpoint(from),addEndpoint(to)]
}
function esc(v){return String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function destination(i){return i<base?places[i]+', Pune':(18+xy[i][0]/1000)+','+(73+xy[i][1]/1000)}
