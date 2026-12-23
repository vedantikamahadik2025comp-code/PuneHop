const places=`PCMC|Sant Tukaram Nagar|Nashik Phata (Bhosari)|Kasarwadi|Phugewadi|Dapodi|Bopodi|Khadki|Shivaji Nagar|District Court|Kasba Peth|Mandai|Swargate|Vanaz|Anand Nagar|Paud Phata|SNDT College|Garware College|Deccan Gymkhana|Sambhaji Udyan|PMC|RTO Pune|Pune Railway Station|Ruby Hall Clinic|Bund Garden|Yerwada|Kalyani Nagar|Ramwadi|Phoenix Marketcity|Viman Nagar Corner|Kharadi Bypass|Chandan Nagar|Aga Khan Palace|Katraj|Bharati Vidyapeeth Gate|Balaji Nagar|Padmavati|KEM Hospital|Sassoon Hospital|Nana Peth|Aranyeshwar|Shaniwar Wada|Fergusson College|Pune Airport|EON IT Park|Katraj Zoo|Dagdusheth Temple|Pune University|Airport Corner|Sanjay Park|Gunjan Corner|Shastri Nagar|Wadia College|Morebaug|Ghorpade Peth|Ramwadi Jakat Naka|Vadgaon Sheri Phata|Saras Baug|JM Road (Balgandharva)|FC Road (Goodluck Chowk)`.split('|')
// Approximate Pune coordinates, relative to 18 N, 73 E, in thousandths.
const xy=[[629,800],[622,806],[606,821],[599,821],[581,828],[582,833],[571,837],[563,841],[532,851],[529,856],[521,860],[511,856],[501,858],[507,798],[507,806],[508,817],[509,827],[510,839],[514,842],[519,844],[524,851],[530,865],[529,874],[533,878],[541,886],[548,890],[546,903],[553,915],[562,917],[560,918],[562,940],[563,933],[552,901],[452,857],[458,857],[465,858],[473,858],[519,864],[525,872],[515,865],[482,858],[519,855],[523,839],[580,920],[552,950],[455,858],[516,856],[553,825],[570,910],[566,905],[552,891],[551,896],[536,882],[454,857],[504,863],[554,911],[558,915],[502,852],[520,848],[517,842]]
function road(a,b){let [x,y]=xy[a],[u,v]=xy[b];return Math.round(Math.hypot((x-u)*.111,(y-v)*.106)*12.8)/10}
const graph=places.map(()=>[])
function edge(a,b,m,c,t,info='',d=0){graph[a].push({a,b,m,c,t,info,d})}
const aqua=[13,14,15,16,17,18,19,20,9,21,22,23,24,25,26,27],purple=[0,1,2,3,4,5,6,7,8,9,10,11,12]
function rail(a,b,line){
 let i=line.indexOf(a),j=line.indexOf(b)
 return (line===aqua?'Aqua':'Purple')+' line towards '+places[j>i?line.at(-1):line[0]]+' · '+Math.abs(j-i)+' stops'
}
for(let i=0;i<28;i++)for(let j=0;j<28;j++)if(i!==j){
 let l=aqua.includes(i)?aqua:purple,r=aqua.includes(j)?aqua:purple
 if(i===9)l=r;if(j===9)r=l
 let change=l!==r,n=change?Math.abs(l.indexOf(i)-l.indexOf(9))+Math.abs(r.indexOf(j)-r.indexOf(9)):Math.abs(l.indexOf(i)-l.indexOf(j))
 edge(i,j,'Metro',fares[i][j],6+2*n+(change?7:0),change?rail(i,9,l)+'. Change at District Court to the '+rail(9,j,r):rail(i,j,l))
}
function bus(id,stops,km,end,back,reverse=true){
 stops.forEach((a,i)=>stops.forEach((b,j)=>{
 if(i===j||(!reverse&&i>j))return
 let d=Math.abs(km[i]-km[j])
 edge(a,b,'Bus',Math.ceil(d/5)*10,Math.round(8+d*4.4),'PMPML '+id+' towards '+(i<j?end:back)+' · about '+d.toFixed(1)+' km')
 graph[a].at(-1).via=stops.slice(Math.min(i,j),Math.max(i,j)+1);if(i>j)graph[a].at(-1).via.reverse()
 }))
}
bus('24A',[33,53,45,34,35,36,40,12,54,39,37,38,22,52,24,25,49,48],[0,.4,.8,1.3,2,3,4,6.2,7,8.6,9.2,10.2,10.8,12,13,14,17,18],'Lohegaon Haran Tale','Katraj',false)
bus('24A',[48,49,25,24,52,37,39,54,12,40,36,35,34,45,53,33],[0,1,4,5,6,8.8,9.4,11,11.8,14,15,16,16.7,17.2,17.6,18],'Katraj','',false)
bus('137',[22,23,24,25,50,51,32,55,56,29,31,30],[0,.8,2,3,3.6,4.3,5,6.1,6.8,7.4,9,10.2],'Wagholi via Kharadi Bypass','Pune Station',false)
for(let a=0;a<places.length;a++)for(let b=0;b<places.length;b++)if(a!==b){
 let d=road(a,b)
 if(d<=1.6)edge(a,b,'Walk',0,Math.ceil(d*13),'',d)
 if(d>=.7)edge(a,b,'Auto',Math.max(30,Math.round(d*20)),4+Math.ceil(d*3.1),'Day meter · about '+d+' km')
}
edge(27,28,'Shared auto',10,10,'Rider estimate per seat · confirm availability')
edge(28,27,'Shared auto',10,10,'Return fare assumed · confirm availability')
function choices(a,b,quote,limit){
 const out=[],seen=new Set()
 function search(at,steps,walk,used){
 if(at===b){
 let key=steps.map(s=>s.m+s.b+s.c).join()
 if(!seen.has(key)){seen.add(key);let c=0,t=0
 for(let s of steps){c+=s.c;t+=s.t}
 let x=[c/50,t/30,walk/15,steps.length-1]
 out.push({steps,c,t,walk,x})}
 return}
 if(steps.length>=4)return
 for(let s of graph[at]){
 let {m,b:to}=s
 if(used.has(to)||steps.at(-1)?.m===m&&m!=='Bus')continue
 if(m==='Bus'&&steps.some(p=>p.m==='Bus'&&p.info.split(' ')[1]===s.info.split(' ')[1]))continue
 if(to>=base&&to!==b)continue
 if(m==='Auto'&&to!==b&&(steps.length||road(at,to)>(a>=base?30:[43,44,47].includes(a)?6:4.5)))continue
 if(m==='Auto'&&steps.length&&road(at,to)>5&&b<base&&![43,44,47].includes(b))continue
 if(m==='Metro'&&steps.some(p=>p.m===m))continue
 if(m==='Walk'&&walk+s.t>limit)continue
 if(steps.length===3&&to!==b)continue
 if(to!==b&&road(to,b)>road(at,b)+2)continue
 if(m==='Shared auto')s={...s,c:quote}
 search(to,[...steps,s],walk+(m==='Walk'?s.t:0),new Set([...used,to]))
 }
 }
 search(a,[],0,new Set([a]))
 return out
}
