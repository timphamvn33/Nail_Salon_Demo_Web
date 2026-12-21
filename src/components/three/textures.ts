import * as THREE from 'three'

const SERIF = '"Cormorant Garamond", "Playfair Display", Georgia, serif'
const SANS = '"Plus Jakarta Sans", system-ui, sans-serif'

let fontsReady: Promise<unknown> | null = null
export const whenFontsReady = () => {
  if (!fontsReady) {
    fontsReady = Promise.all([
      document.fonts?.load(`italic 300 120px "Cormorant Garamond"`),
      document.fonts?.load(`400 120px "Cormorant Garamond"`),
      document.fonts?.load(`500 40px "Plus Jakarta Sans"`),
    ]).catch(() => null)
  }
  return fontsReady
}

const fitText = (ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, maxW: number, start: number) => {
  let px = start
  ctx.font = font(px)
  while (ctx.measureText(text).width > maxW && px > 18) {
    px -= 4
    ctx.font = font(px)
  }
  return px
}

const spaced = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) => {
  const chars = text.split('')
  const total = chars.reduce((w, c) => w + ctx.measureText(c).width + spacing, -spacing)
  let cx = x - total / 2
  for (const c of chars) {
    ctx.fillText(c, cx, y)
    cx += ctx.measureText(c).width + spacing
  }
}

/** Front label for the hero polish bottle: salon name typeset in editorial serif. */
export function drawBottleLabel(canvas: HTMLCanvasElement, name: string, city: string, ink: string) {
  const ctx = canvas.getContext('2d')!
  const W = canvas.width
  const H = canvas.height
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = ink
  ctx.strokeStyle = ink
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'

  // hairline rules
  ctx.globalAlpha = 0.85
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(W * 0.14, H * 0.2)
  ctx.lineTo(W * 0.86, H * 0.2)
  ctx.moveTo(W * 0.14, H * 0.8)
  ctx.lineTo(W * 0.86, H * 0.8)
  ctx.stroke()

  ctx.font = `500 30px ${SANS}`
  spaced(ctx, 'NAIL LACQUER', W / 2, H * 0.12, 9)

  ctx.globalAlpha = 1
  const px = fitText(ctx, name, (p) => `italic 300 ${p}px ${SERIF}`, W * 0.8, 168)
  ctx.textAlign = 'center'
  ctx.font = `italic 300 ${px}px ${SERIF}`
  ctx.fillText(name, W / 2, H * 0.5)
  ctx.textAlign = 'left'

  ctx.globalAlpha = 0.85
  ctx.font = `500 24px ${SANS}`
  spaced(ctx, `${city.toUpperCase()} · 10-FREE · 15 ML`, W / 2, H * 0.89, 6)
  ctx.globalAlpha = 1
}

export function makeCanvasTexture(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return { canvas, tex }
}
