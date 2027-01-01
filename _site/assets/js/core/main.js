const root=document.documentElement
const $=selector=>document.querySelector(selector)
const t=JSON.parse($('#strings').textContent)
const base=root.dataset.root
const media=matchMedia('(prefers-color-scheme:dark)')
const mode=$('[data-mode]')
function refresh(){
  const chosen=root.dataset.appearance
  root.dataset.active=chosen==='system'?(media.matches?'dark':'light'):chosen
  if(mode) mode.title=mode.ariaLabel=t.mode+' · '+t[chosen]
}
refresh()
media.addEventListener('change',refresh)
mode?.addEventListener('click',()=>{
  const current=root.dataset.appearance
  root.dataset.appearance=current==='system'?(media.matches?'light':'dark'):current===(media.matches?'dark':'light')?'system':current==='light'?'dark':'light'
  try{localStorage.setItem('appearance',root.dataset.appearance)}catch{}
  refresh()
  const status=document.getElementById('appearance-status')
  status.textContent=mode.title
  status.hidden=false
  clearTimeout(mode.timer)
  mode.timer=setTimeout(()=>status.hidden=true,1300)
})
const burger=$('#burger'),nav=$('#navigation')
function setOpen(value){
  nav.classList.toggle('shown',value)
  burger.setAttribute('aria-expanded',value)
}
burger.onclick=()=>{
  setOpen(!nav.classList.contains('shown'))
  if(nav.classList.contains('shown'))nav.querySelector('a,summary')?.focus()
}
function dismiss(target){
  for(const d of document.querySelectorAll('header details[open]')){
    if(!d.contains(target)){d.open=false;if(!target)d.querySelector('summary').focus()}
  }
  if(!nav.contains(target)&&!burger.contains(target)&&nav.classList.contains('shown')){
    setOpen(false)
    if(!target)burger.focus()
  }
}
document.addEventListener('click',e=>dismiss(e.target))
document.addEventListener('focusin',e=>dismiss(e.target))
const finder=$('#finder')
async function openSearch(){
  dismiss(null)
  if(!finder.open) finder.showModal()
  finder.querySelector('input').focus()
  const mod=await import('../search/search.js')
  mod.start(finder,t,base)
}
for(const button of document.querySelectorAll('[data-find]'))button.onclick=openSearch
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('dialog[open]')) dismiss(null)
  if(finder&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}
})
document.addEventListener('click',e=>{if(e.target.matches('dialog'))e.target.close()})
if($('#length'))$('#length').onclick=e=>{
 const active=document.body.classList.toggle('cv-brief')
 e.target.ariaPressed=String(active)
 e.target.textContent=active?t.longcv:t.shortcv
}
if($('#print'))$('#print').onclick=()=>print()
for(const img of document.images){
  img.onerror=()=>img.hidden=true
  if(img.complete&&!img.naturalWidth)img.hidden=true
}
if($('.paper')||$('.explorer'))import('../publications/catalog.js').then(m=>m.setup(t,base))
if($('[data-books]'))import('../components/books.js').then(m=>document.querySelectorAll('[data-books]').forEach(m.setup))
if($('.mini')||$('.prose')||$('#prompt'))import('../components/entry.js').then(m=>m.setup(t,base))
if($('[data-net], [data-chart]'))import('../visualizations/charts.js').then(m=>m.setup(t,base))
