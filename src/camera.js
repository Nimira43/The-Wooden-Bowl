// Fitting a map to the canvas, following one person, and putting words over heads.
export const resizeCanvas = (canvas) => {
  const width = canvas.clientWidth
  const narrow = innerWidth < 720
  canvas.style.height = narrow ? `${Math.min(innerHeight * 0.6, 480)}px` : `${width * 0.625}px`
  const ratio = Math.min(2, devicePixelRatio || 1)
  canvas.width = width * ratio
  canvas.height = canvas.clientHeight * ratio
}

export const aim = (ctx, world, me) => {
  const { canvas } = ctx
  const ratio = canvas.width / canvas.clientWidth
  const scale = Math.max(canvas.clientWidth / world.w, canvas.clientHeight / world.h)
  const w = canvas.clientWidth / scale
  const h = canvas.clientHeight / scale
  const camera = {
    scale,
    w,
    h,
    x: Math.max(0, Math.min(world.w - w, me.x - w / 2)),
    y: Math.max(0, Math.min(world.h - h, me.y - h / 2)),
  }
  const s = scale * ratio
  ctx.setTransform(s, 0, 0, s, -camera.x * s, -camera.y * s)
  return camera
}

export const toWorld = (canvas, camera, event) => {
  const b = canvas.getBoundingClientRect()
  return {
    x: camera.x + (event.clientX - b.left) / camera.scale,
    y: camera.y + (event.clientY - b.top) / camera.scale,
  }
}

export const drawLine = (ctx, camera, p, { plate = '#17242bee', ink = '#efe3c8' } = {}) => {
  const lines = p.line.text.split('\n')
  const size = Math.max(19, 17 / camera.scale)
  ctx.font = `${size}px Cardo, Georgia, serif`
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + size * 1.1
  const h = size * (0.35 + lines.length * 1.25)
  const x = Math.max(camera.x + 6, Math.min(camera.x + camera.w - w - 6, p.x - w / 2))
  const y = Math.max(camera.y + 6, p.y - 34 - h)
  ctx.fillStyle = plate
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 4)
  ctx.fill()
  ctx.fillStyle = ink
  ctx.textBaseline = 'middle'
  lines.forEach((l, i) => ctx.fillText(l, x + size * 0.55, y + size * (0.8 + i * 1.25) + 1))
}
