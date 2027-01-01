import {el,choices,normalize} from '../components/utils.js'
function svg(tag,props={}){
 const n=document.createElementNS('http://www.w3.org/2000/svg',tag)
 for(const [k,v] of Object.entries(props))n.setAttribute(k,v)
 return n
}
function graph(section,data,t){
 const kind=section.dataset.net,{nodes,edges}=data[kind]
 const keys=Object.keys(nodes),input=section.querySelector('input')
 const select=section.querySelector('select'),canvas=section.querySelector('.canvas')
 const info=section.querySelector('.selection'),focal=section.dataset.person
 if(!keys.length)return
 const ranked=kind==='coauthors'&&focal
   ?edges.flatMap(({a,b,weight,records})=>a===focal?[[b,weight,records]]:b===focal?[[a,weight,records]]:[])
     .map(([name,count,records])=>({name,count,records}))
     .sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name))
   :keys.map(name=>({name,count:nodes[name].length,records:nodes[name]}))
 const options=kind==='coauthors'&&focal&&ranked.length?ranked.map(item=>item.name):keys
 const emptyOption=()=>new Option(t.choose,'')
 function updateChoices(){
   const matches=options.filter(name=>normalize(name).includes(normalize(input.value)))
   const selected=select.value
   select.replaceChildren(emptyOption());choices(select,matches)
   if(matches.includes(selected))select.value=selected
 }
 select.replaceChildren(emptyOption());choices(select,options);select.value=''
 function selectName(name){input.value='';updateChoices();select.value=name;draw()}
 function draw(){
   const current=select.value,query=normalize(input.value)
   const matches=ranked.filter(item=>normalize(item.name).includes(query))
   const visible=matches.slice(0,kind==='topics'?24:8)
   canvas.replaceChildren();info.replaceChildren()
   if(kind==='topics'){
     const cloud=el('div',null,'topic-cloud')
     cloud.setAttribute('role','group');cloud.setAttribute('aria-label',t.topics)
     const max=Math.max(1,...visible.map(item=>item.count))
     for(const item of visible){
       const button=el('button',null,'topic-chip')
       button.type='button';button.setAttribute('aria-pressed',String(item.name===current))
       button.setAttribute('aria-label',item.name+', '+item.count)
       button.style.setProperty('--topic-size',(13+Math.round(8*Math.sqrt(item.count/max)))+'px')
       button.append(el('span',item.name,'topic-name'),el('span',item.count,'topic-count'))
       button.onclick=()=>selectName(item.name)
       cloud.append(button)
     }
     canvas.append(cloud)
   }else{
     const bars=el('div',null,'viz-bars')
     bars.setAttribute('role','group');bars.setAttribute('aria-label',t.coauthors)
     const max=Math.max(1,...visible.map(item=>item.count))
     for(const item of visible){
       const button=el('button',null,'viz-bar')
       button.type='button';button.setAttribute('aria-pressed',String(item.name===current))
       button.setAttribute('aria-label',item.name+', '+item.count)
       const track=el('span',null,'viz-track'),fill=el('span',null,'viz-fill')
       fill.style.width=(100*item.count/max)+'%'
       track.append(fill)
       button.append(el('span',item.name,'viz-name'),track,el('span',item.count,'viz-count'))
       button.onclick=()=>selectName(item.name)
       bars.append(button)
     }
     canvas.append(bars)
   }
   if(!visible.length)canvas.append(el('p',t.nothing,'viz-empty'))
   if(!current){info.append(el('p',t.choose,'viz-hint'));return}
   const selected=ranked.find(item=>item.name===current)
   const records=kind==='coauthors'&&selected?.records?.length?selected.records:nodes[current]
   info.append(el('h3',current+' · '+records.length))
   const addRecords=(list,slugs)=>{
     for(const slug of slugs){
       const link=el('a',data.titles[slug]||slug,'line')
       link.href=document.documentElement.dataset.home+'publications/'+slug+'/'
       list.append(link)
     }
   }
   const list=el('div',null,'selection-list')
   addRecords(list,records.slice(0,5));info.append(list)
   if(records.length>5){
     const more=el('details',null,'selection-more')
     more.append(el('summary',t.show_all+' ('+(records.length-5)+')'))
     const rest=el('div',null,'selection-list')
     addRecords(rest,records.slice(5));more.append(rest);info.append(more)
   }
 }
 input.oninput=()=>{updateChoices();draw()}
 select.onchange=draw
 section.querySelector('[data-reset]').onclick=()=>{input.value='';select.value='';updateChoices();draw();input.focus()}
 draw()
}
async function chart(fig,base){
 const {source,x,y,type}=JSON.parse(fig.dataset.chart)
 if(!/^\/(?![\/\\])/.test(source))throw Error('Use a local JSON path')
 const rows=await fetch(base+source.slice(1)).then(r=>r.json())
 if(['heatmap','matrix'].includes(type)){
   const frame=el('div'),table=el('table',null,'heat')
   frame.setAttribute('role','region');frame.ariaLabel=fig.querySelector('h2').textContent;frame.tabIndex=0
   const fields=Object.keys(rows[0]||{})
   const h=table.insertRow()
   for(const key of fields)h.append(el('th',key))
   const numbers=rows.flatMap(row=>fields.slice(1).map(k=>Math.abs(Number(row[k])))).filter(Number.isFinite)
   const span=Math.max(1,...numbers)
   for(const row of rows){
     const tr=table.insertRow()
     for(const k of fields){
       const td=el(k===fields[0]?'th':'td',row[k])
       if(k!==fields[0]&&Number.isFinite(+row[k]))td.style.background='color-mix(in srgb, var(--accent) '+Math.round(25*Math.abs(+row[k])/span)+'%, var(--surface))'
       tr.append(td)
     }
   }
   frame.append(table);fig.append(frame);return
 }
 const table=el('table'),head=table.insertRow(),values=rows.map(r=>Number(r[y]))
 head.append(el('th',x),el('th',y))
 for(const row of rows){const tr=table.insertRow();tr.append(el('th',row[x]),el('td',row[y]))}
 fig.append(table)
 if(!values.length||!values.every(Number.isFinite))return
 const plot=svg('svg',{viewBox:'0 0 800 265','aria-hidden':'true'})
 const max=Math.max(1,...values),min=Math.min(0,...values),step=780/values.length
 const points=values.map((v,i)=>[10+step*(i+.5),225-(v-min)*190/(max-min)])
 if(type==='line')plot.append(svg('polyline',{points:points.join(' '),stroke:'var(--accent)',fill:'none','stroke-width':3}))
 points.forEach(([cx,cy],i)=>{
   const label=svg('text',{x:cx,y:252,'text-anchor':'middle',fill:'var(--sub)'})
   if(i%Math.ceil(values.length/10)===0)label.textContent=rows[i][x]
   plot.append(type==='line'?svg('circle',{cx,cy,r:5,fill:'var(--ink)'}):svg('rect',{x:cx-step*.3,y:cy,width:step*.6,height:225-cy,fill:'var(--accent)'}),label)
 })
 fig.insertBefore(plot,table)
}
export async function setup(t,base){
 for(const fig of document.querySelectorAll('[data-chart]'))chart(fig,base).catch(()=>fig.append(el('p',t.failed)))
 const sections=document.querySelectorAll('[data-net]')
 if(!sections.length)return
 try{
  const data=await fetch(base+'assets/data/network.json').then(r=>r.json())
  for(const s of sections)graph(s,data,t)
 }catch{for(const s of sections)s.querySelector('.canvas').textContent=t.failed}
}
