import {el,normalize} from '../components/utils.js'
let loaded
function fuzzy(needle,str){
 let i=0
 for(const c of str)if(c===needle[i]&&++i===needle.length)return true
 return false
}
export async function start(dialog,t,base){
 const results=dialog.querySelector('.matches'),input=dialog.querySelector('input')
 input.select()
 if(loaded)return
 loaded=true
 const lang=document.documentElement.lang
 const key='recent-'+lang
 let history=[],rows,fuse
 try{history=JSON.parse(localStorage.getItem(key)||'[]').filter(v=>typeof v==='string').slice(0,5)}catch{}
 try{
   rows=await fetch(base+'assets/data/search-'+lang+'.json').then(r=>r.json())
   rows.forEach(r=>r.haystack=normalize(r.title+' '+r.text))
 }catch{results.textContent=t.failed;loaded=false;return}
 function render(){
   const q=input.value.trim().slice(0,120)
   const words=normalize(q).split(/\s+/)
   results.replaceChildren()
   if(!q&&history.length){
     results.append(el('h3',t.recent))
     for(const str of history){
       const b=el('button',str)
       b.onclick=()=>{input.value=str;render();input.focus()}
       results.append(b)
     }
   }
   const found=q?rows.filter(r=>words.every(w=>r.haystack.includes(w))).sort((a,b)=>Number(normalize(b.title).includes(words[0]))-Number(normalize(a.title).includes(words[0]))):rows.filter(r=>r.url.replace(/^\/id/,'').split('/').length<=3)
   if(q&&found.length<6){
     const extra=fuse?fuse.search(q,{limit:10}).map(r=>r.item):rows.filter(r=>fuzzy(normalize(q),normalize(r.title)))
     for(const r of extra)if(!found.includes(r))found.push(r)
   }
   if(!found.length)results.append(el('p',t.nothing))
   const groups=new Map()
   for(const r of found.slice(0,60)){
     if(!groups.has(r.section)){
       const box=el('section')
       box.append(el('h3',t[r.section]))
       groups.set(r.section,box);results.append(box)
     }
     const link=el('a')
     link.href=base+r.url.slice(1)
     const index=normalize(r.title).indexOf(words[0])
     if(!q||index<0)link.textContent=r.title
     else link.append(r.title.slice(0,index),el('mark',r.title.slice(index,index+words[0].length)),r.title.slice(index+words[0].length))
     link.onclick=()=>{if(q)try{localStorage.setItem(key,JSON.stringify([q,...history.filter(h=>h!==q)].slice(0,5)))}catch{}}
     groups.get(r.section).append(link)
   }
 }
 input.oninput=render
 dialog.onkeydown=e=>{
   const links=[input,...results.querySelectorAll('button,a')]
   const n=links.indexOf(document.activeElement)
   if(e.key==='Enter'&&n===0){e.preventDefault();results.querySelector('a')?.click()}
   if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();links[(n+(e.key==='ArrowDown'?1:-1)+links.length)%links.length].focus()}
 }
 render()
 if(document.documentElement.hasAttribute('data-libs')){
   const {default:Fuse}=await import(base+'assets/lib/fuse.mjs')
   fuse=new Fuse(rows,{keys:['title','text'],ignoreLocation:true,threshold:.32})
   render()
 }
}
