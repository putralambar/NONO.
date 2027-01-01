import {el,choices,normalize} from '../components/utils.js'
function svg(tag,props={}){
 const n=document.createElementNS('http://www.w3.org/2000/svg',tag)
 for(const [k,v] of Object.entries(props))n.setAttribute(k,v)
 return n
}
function graph(section,data,t){
 const {nodes,edges}=data[section.dataset.net]
 const keys=Object.keys(nodes)
 if(!keys.length)return
 const input=section.querySelector('input'),select=section.querySelector('select'),info=section.querySelector('.selection')
 choices(select,keys)
 const map=svg('svg',{viewBox:'0 0 960 620','aria-hidden':true})
 const plane=svg('g')
 map.append(plane);section.querySelector('.canvas').append(map)
 let z=1,x=0,y=0,drag
 function transform(){plane.setAttribute('transform','translate('+(480+x)+' '+(310+y)+') scale('+z+')')}
 transform()
 const pos=new Map()
 keys.forEach((key,i)=>{
   const a=(i-1)*2*Math.PI/Math.max(1,keys.length-1)
   pos.set(key,i?[Math.cos(a)*270,Math.sin(a)*255]:[0,0])
 })
 function draw(){
   const current=select.value
   plane.replaceChildren();info.replaceChildren()
   if(!current){info.append(el('p',t.nothing));return}
   for(const {a,b,weight} of edges){
     const [x1,y1]=pos.get(a),[x2,y2]=pos.get(b)
     plane.append(svg('line',{x1,y1,x2,y2,stroke:[a,b].includes(current)?'var(--accent)':'var(--border)','stroke-width':weight*1.6}))
   }
   for(const [name,[cx,cy]] of pos){
     const dot=svg('circle',{cx,cy,r:6+2*nodes[name].length,fill:name===current?'var(--accent)':'var(--ink)'})
     const txt=svg('text',{x:cx+(cx===0?0:Math.sign(cx)*(12+nodes[name].length*2)),y:cy+(cx===0?-32:5),fill:'var(--ink)','text-anchor':cx===0?'middle':cx>0?'start':'end','font-size':13,stroke:'var(--surface)','stroke-width':5,'paint-order':'stroke','stroke-linejoin':'round'})
     txt.textContent=name
     for(const part of [dot,txt])part.onclick=()=>{select.replaceChildren();choices(select,keys);input.value='';select.value=name;draw()}
     plane.append(dot,txt)
   }
   info.append(el('h3',current+' · '+nodes[current].length))
   for(const slug of nodes[current]){
     const a=el('a',data.titles[slug],'line')
     a.href=document.documentElement.dataset.home+'publications/'+slug+'/'
     info.append(a)
   }
 }
 input.oninput=()=>{select.replaceChildren();choices(select,keys.filter(k=>normalize(k).includes(normalize(input.value))));draw()}
 select.onchange=draw
 for(const b of section.querySelectorAll('[data-zoom]'))b.onclick=()=>{z=Math.max(.4,Math.min(6,z*Number(b.dataset.zoom)));transform()}
 section.querySelector('[data-reset]').onclick=()=>{z=1;x=y=0;input.value='';input.oninput();transform()}
 map.onpointerdown=e=>{drag=[e.clientX,e.clientY,x,y];e.target.setPointerCapture(e.pointerId)}
 map.onpointermove=e=>{if(drag){const scale=960/map.getBoundingClientRect().width;x=drag[2]+(e.clientX-drag[0])*scale;y=drag[3]+(e.clientY-drag[1])*scale;transform()}}
 map.onpointerup=map.onpointercancel=()=>drag=null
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
