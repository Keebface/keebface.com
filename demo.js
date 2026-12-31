// Progressive extra: the two hero displays alternate between the still picture in the HTML
// and the Studio's starter design, animated by the real renderers (WebAssembly).
// Without this script, without WebAssembly, or with "reduce motion" on, the page keeps the
// still picture. It loads three local files and nothing else.
(async () => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const screens = [...document.querySelectorAll('[data-screen]')]
  if (reduce.matches || screens.length !== 2 || !window.WebAssembly || location.protocol === 'file:') return

  const W = 68, H = 160, MS = 125
  const STILL = 5000, CYCLE = 16000 // each cycle: the still picture first, then the animation
  // The editor's starter design. Widgets: [name, x, y, id, w, h, sample value]; effects: [name, x, y, w, h].
  const speed = t => Math.round(72 * (.83 + .24 * Math.sin(t / 830) + .16 * Math.sin(t / 297)))
  const battery = ['battery', 33, 4, 0, 30, 10, 86], link = ['link', 5, 2, 1, 12, 14, 1]
  const design = [
    {effect: ['helix', 6, 25, 56, 70], widgets: [['graph', 4, 106, 5, 32, 16, speed], ['wpm', 36, 105, 4, 32, 10, speed],
      ['layer', 3, 139, 2, 30, 12, 2], ['mods', 35, 140, 6, 31, 9, 3], battery, link]},
    {effect: ['saturn', 2, 27, 64, 126], widgets: [battery, link]}
  ]

  let modules
  try {
    modules = Object.fromEntries(await Promise.all(['helix', 'saturn', 'widgets'].map(async name => {
      const response = await fetch('wasm/' + name + '.wasm')
      if (!response.ok) throw Error(name)
      return [name, await WebAssembly.compile(await response.arrayBuffer())]
    })))
  } catch { return }
  const start = name => {
    const api = new WebAssembly.Instance(modules[name]).exports
    api._initialize()
    return api
  }

  const sides = design.map(({effect: [name, x, y, w, h], widgets}, n) => {
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    canvas.setAttribute('aria-hidden', 'true')
    const api = start(name)
    return {canvas, ctx: canvas.getContext('2d'), api, x, y, w, h, pixels: api.start(w, h),
      // One instance per widget, as in the editor: the graph keeps its own history.
      widgets: widgets.map(([, wx, wy, id, ww, wh, value]) => {
        const instance = start('widgets')
        instance.style(id, 0)
        instance.layers(4)
        return {api: instance, x: wx, y: wy, id, w: ww, h: wh, value}
      }), screen: screens[n]}
  })

  function draw(side, frame, time) {
    const {ctx, api, x, y, w, h} = side
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#f4f4ef'
    api.render(frame)
    const pixels = new Uint8Array(api.memory.buffer, side.pixels, w * h)
    for (let i = 0; i < pixels.length; i++) if (pixels[i]) ctx.fillRect(x + i % w, y + Math.floor(i / w), 1, 1)
    for (const item of side.widgets) {
      const value = typeof item.value === 'function' ? item.value(time) : item.value
      const rows = new Uint32Array(item.api.memory.buffer, item.api.widget(item.id, value, time), item.h)
      ctx.fillStyle = '#000'
      ctx.fillRect(item.x, item.y, item.w, item.h)
      ctx.fillStyle = '#f4f4ef'
      for (let r = 0; r < item.h; r++) for (let c = 0; c < item.w; c++) if ((rows[r] >>> c) & 1) ctx.fillRect(item.x + c, item.y + r, 1, 1)
    }
  }

  for (const side of sides) side.screen.append(side.canvas)
  let visible = true, last = -1, origin = null
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { visible = entries.some(e => e.isIntersecting) }).observe(screens[0].closest('.pair'))
  }
  function tick(now) {
    if (reduce.matches) {
      // Motion was switched off while the page was open: go back to the still picture.
      for (const side of sides) side.canvas.remove()
      return
    }
    requestAnimationFrame(tick)
    if (!visible) return
    origin ??= now
    const time = now - origin, frame = Math.floor(time / MS), animated = time % CYCLE >= STILL
    if (frame === last) return
    last = frame
    for (const side of sides) {
      if (animated) draw(side, frame, time)
      side.canvas.classList.toggle('on', animated)
    }
  }
  requestAnimationFrame(tick)
})()
