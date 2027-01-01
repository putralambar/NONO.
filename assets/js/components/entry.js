import {copy,download,el,normalize,choices} from './utils.js'
export async function setup(t,base){
 const form=document.querySelector('.mini')
 if(form){
   const cards=[...document.querySelectorAll('.gallery .tile')]
   const selects=[...form.querySelectorAll('select')]
   for(const s of selects){
     choices(s,cards.flatMap(c=>c.dataset[s.name].split('|')),t)
     if(s.options.length===1)s.hidden=true
   }
   const input=form.querySelector('input'),empty=el('p',t.nothing)
   form.after(empty)
   const run=()=>{
     for(const c of cards)c.hidden=!normalize(c.textContent+' '+(c.dataset.extra||'')).includes(normalize(input.value.trim()))||selects.some(s=>s.value&&!c.dataset[s.name].split('|').includes(s.value))
     empty.hidden=cards.some(c=>!c.hidden)
   }
   form.oninput=run;form.onreset=()=>setTimeout(run);form.onsubmit=e=>e.preventDefault()
   run()
   const rows=await fetch(base+'assets/data/search-'+document.documentElement.lang+'.json').then(r=>r.json()).catch(()=>[])
   for(const c of cards)c.dataset.extra=rows.find(r=>base+r.url.slice(1)===c.pathname)?.text||''
   run()
 }
 const body=document.querySelector('.prose')
 if(body){
   const heads=body.querySelectorAll('h2')
   if(heads.length>1){
     const list=el('details');list.append(el('summary',t.contents+' ↓'))
     heads.forEach((h,i)=>{h.id||='heading-'+i;const a=el('a',h.textContent,'line');a.href='#'+h.id;list.append(a)})
     body.prepend(list)
   }
   if(window.katex)for(const m of body.querySelectorAll('script[type^="math/tex"],.math')){
     const node=el('span')
     window.katex.render(m.textContent,node,{displayMode:m.type?.includes('display'),throwOnError:false,trust:false})
     m.replaceWith(node)
   }
 }
 const prompt=document.querySelector('#prompt')
 if(prompt){
   const text=prompt.textContent.trim()
   document.querySelector('[data-copy]').onclick=e=>copy(text,e.currentTarget,t,prompt)
   for(const btn of document.querySelectorAll('[data-ext]'))btn.onclick=()=>{
     const ext=btn.dataset.ext
     download(ext==='md'?'# '+document.querySelector('h1').textContent+'\n\n'+text:text,'prompt.'+ext)
   }
 }
}
