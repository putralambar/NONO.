import {el,normalize,download,copy,choices} from '../components/utils.js'
export async function setup(t,base){
 const shell=document.querySelector('.explorer')
 let rows,items
 const load=()=>fetch(base+'assets/data/publications.json').then(r=>r.json())
 document.addEventListener('click',async e=>{
   const b=e.target.closest('[data-cite],[data-bib]')
   if(!b)return
   try{rows ||= await load()}catch{b.textContent=t.failed;return}
   cite(rows.find(d=>d.slug===(b.dataset.cite||b.dataset.bib)),b.dataset.bib?'bibtex':'apa',t)
 })
 if(!shell)return
 const form=shell.querySelector('form'),list=shell.querySelector('#records')
 const drawer=shell.querySelector('.filters'),mq=matchMedia('(min-width:1000px)')
 drawer.open=mq.matches;mq.onchange=()=>drawer.open=mq.matches
 try{items=await fetch(base+'assets/data/publication-search.json').then(r=>r.json())}
 catch{form.hidden=true;return}
 const dom=new Map([...list.children].map(p=>[p.dataset.key,p]))

 const fields=Object.fromEntries([...form.elements].filter(i=>i.name).map(i=>[i.name,i]))
 const facets={type:'kind',year:'year',author:'authors',area:'areas',venue:'venue'}
 for(const [k,field] of Object.entries(facets)){
   const values=items.flatMap(d=>d[field]).filter(value=>value!=='others')
   if(k==='author')values.sort((a,b)=>a.localeCompare(b))
   choices(fields[k],values,t)
 }
 const more=shell.querySelector('#more'),chips=shell.querySelector('#chips')
 const step=Number(shell.dataset.size)||10
 let limit=step
 function update(sync=true){
   const params=new URLSearchParams()
   chips.replaceChildren()
   for(const [key,control] of Object.entries(fields)){
     const value=key==='selected'?(control.checked?'1':''):control.value.trim()
     if(!value||(key==='sort'&&value===shell.dataset.default))continue
     params.set(key,value)
     if(key==='sort'||key==='q')continue
     const b=el('button',(key==='selected'?t.featured:control.selectedOptions[0].text)+' ×','chip')
     b.onclick=()=>{if(key==='selected')control.checked=false;else control.value='';limit=step;update();control.focus()}
     chips.append(b)
   }
   if(limit>step)params.set('limit',limit)
   if(sync)history.replaceState(null,'',location.pathname+(params.size?'?'+params:''))
   const words=normalize(fields.q.value.trim()).split(/\s+/)
   const filtered=items.filter(d=>(!fields.selected.checked||d.selected)&&words.every(w=>normalize(Object.values(d).join(' ')).includes(w))&&Object.entries(facets).every(([k,field])=>!fields[k].value||[d[field]].flat().includes(fields[k].value)))
   const sort=fields.sort.value
   filtered.sort((a,b)=>sort==='alpha'?a.title.localeCompare(b.title):
     Number(!a.year)-Number(!b.year)||(sort==='oldest'?1:-1)*(a.sort-b.sort))
   shell.querySelector('output').textContent=filtered.length+' '+t.results
   more.hidden=limit>=filtered.length
   list.replaceChildren()
   let previous=null
   for(const d of filtered.slice(0,limit)){
     if(sort!=='alpha'&&previous!==d.year)list.append(el('h2',d.year||t.unspecified,'year-label'))
     previous=d.year
     list.append(dom.get(d.slug))
   }
   if(!filtered.length)list.append(el('p',t.nothing))
 }
 function restore(){
   const query=new URLSearchParams(location.search)
   for(const [k,input] of Object.entries(fields)){
     if(k==='selected')input.checked=query.get(k)==='1'
     else{
       input.value=query.get(k)||''
       if(input.tagName==='SELECT'&&input.selectedIndex<0)input.value=k==='sort'?shell.dataset.default:''
     }
   }
   limit=Math.min(Math.max(step,Number(query.get('limit'))||0),Math.max(items.length,step))
   update(false)
 }
 form.onsubmit=e=>e.preventDefault()
 form.onreset=e=>{e.preventDefault();history.replaceState(null,'',location.pathname);restore()}
 for(const input of Object.values(fields))input.oninput=()=>{limit=step;update()}
 more.onclick=()=>{const n=list.querySelectorAll('.paper').length;limit+=step;update();list.querySelectorAll('.paper a')[n]?.focus()}
 addEventListener('popstate',restore)
 addEventListener('pageshow',restore)
 restore()
}
function cite(d,format,t){
 if(!d)return
 const dialog=el('dialog'),box=el('div',null,'citation'),head=el('div',null,'tools')
 dialog.ariaLabel=t.cite
 const close=el('button',t.close+' ×'),sel=el('select'),text=el('pre')
 close.onclick=()=>dialog.close()
 sel.ariaLabel=t.format
 for(const [k,v] of Object.entries({apa:'APA 7',ieee:'IEEE',bibtex:'BibTeX',ris:'RIS',plain:t.plain}))sel.add(new Option(v,k))
 sel.value=format;sel.onchange=()=>text.textContent=d.citations[sel.value];sel.onchange()
 head.append(sel,close)
 const tools=el('div',null,'actions'),copyBtn=el('button',t.copy,'btn primary')
 copyBtn.onclick=()=>copy(text.textContent,copyBtn,t,text)
 tools.append(copyBtn)
 for(const ext of ['bib','ris']){
   const b=el('button',t.download+' .'+ext,'btn')
   b.onclick=()=>download(d.citations[ext==='bib'?'bibtex':'ris'],d.slug+'.'+ext)
   tools.append(b)
 }
 box.append(head,text,tools);dialog.append(box);document.body.append(dialog)
 dialog.onclose=()=>dialog.remove()
 dialog.showModal()
}
