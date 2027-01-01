export function setup(shelf) {
  const stack = shelf.querySelector('.book-stack')
  const covers = [...stack.querySelectorAll('.book')]
  const records = [...shelf.querySelectorAll('.paper')]
  const titles = [...shelf.querySelectorAll('.book-pick')]
  const count = covers.length
  if (count < 2) return

  let current = 0
  function show(index) {
    current = (index + count) % count
    covers.forEach((cover, i) => {
      let slot = (i - current + count) % count
      if (slot > count / 2) slot -= count
      cover.dataset.slot = Math.abs(slot) > 2 ? 'off' : String(slot)
      cover.tabIndex = slot === 0 ? 0 : -1
      cover.setAttribute('aria-hidden', String(slot !== 0))
      records[i].toggleAttribute('data-inactive', i !== current)
      titles[i].setAttribute('aria-expanded', String(i === current))
    })
    shelf.querySelector('[data-position]').textContent = String(current + 1).padStart(2, '0')
  }
  titles.forEach((title, index) => {
    title.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || index === current) return
      event.preventDefault()
      show(index)
    }
  })
  shelf.querySelector('[data-prev]').onclick = () => show(current - 1)
  shelf.querySelector('[data-next]').onclick = () => show(current + 1)
  shelf.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return
    if (!event.target.closest('.book-display')) return
    event.preventDefault()
    show(current + (event.key === 'ArrowLeft' ? -1 : 1))
    if (stack.contains(event.target)) covers[current].focus({preventScroll:true})
  })

  let startX, swiped = false
  stack.addEventListener('pointerdown', event => {
    startX = event.clientX
    swiped = false
  })
  stack.addEventListener('pointercancel', () => { startX = undefined })
  stack.addEventListener('pointerup', event => {
    const distance = event.clientX - startX
    startX = undefined
    if (Math.abs(distance) > 35) {
      swiped = true
      show(current + (distance < 0 ? 1 : -1))
    }
  })
  covers.forEach((cover, index) => {
    cover.onclick = event => {
      if (swiped && event.detail) {
        event.preventDefault()
        swiped = false
      } else if (index !== current) {
        event.preventDefault()
        show(index)
      }
    }
  })
  show(0)
  shelf.setAttribute('data-ready', '')
}
