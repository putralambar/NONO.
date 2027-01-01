export function el(tag,text,cls){
 const n=document.createElement(tag)
 if(text!=null)n.textContent=text
 if(cls)n.className=cls
 return n
}
export async function copy(text,btn,t,field){
 const old=btn.textContent
 try{await navigator.clipboard.writeText(text);btn.textContent=t.copied}
 catch{const range=document.createRange();range.selectNodeContents(field);getSelection().removeAllRanges();getSelection().addRange(range);btn.textContent=t.manual}
 setTimeout(()=>btn.textContent=old,1800)
}
export function download(text,file){
 const a=el('a')
 a.download=file
 a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
export const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
export function choices(select,values,t={}){
 for(const v of new Set(values.filter(Boolean)))select.add(new Option(Object.hasOwn(t,v)?t[v]:v,v))
}
