/**
 * In-browser photo finishing for the owner's uploads. Tone is applied with plain pixel maths
 * (not ctx.filter, which is not dependable in Safari), so preview and export always match.
 */
export type Tone = { brightness: number; contrast: number; saturation: number; warmth: number; fade: number }
export type Levels = { lo: number; hi: number }
export type Area = { x: number; y: number; width: number; height: number } // percentages

export const NEUTRAL: Tone = { brightness: 0, contrast: 0, saturation: 0, warmth: 0, fade: 0 }

export const PRESETS: { name: string; tone: Tone }[] = [
  { name: 'Original', tone: NEUTRAL },
  { name: 'Studio Bright', tone: { brightness: 7, contrast: 7, saturation: 5, warmth: 2, fade: 0 } },
  { name: 'Soft Glow', tone: { brightness: 8, contrast: -8, saturation: -4, warmth: 9, fade: 22 } },
  { name: 'Warm Gold', tone: { brightness: 3, contrast: 7, saturation: 7, warmth: 22, fade: 0 } },
  { name: 'Clean Cool', tone: { brightness: 6, contrast: 9, saturation: -6, warmth: -13, fade: 0 } },
  { name: 'Editorial', tone: { brightness: 0, contrast: 18, saturation: -18, warmth: 6, fade: 16 } },
  { name: 'Noir', tone: { brightness: 2, contrast: 20, saturation: -100, warmth: 0, fade: 6 } },
]

export const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const im = new Image()
    if (!src.startsWith('data:')) im.crossOrigin = 'anonymous'
    im.onload = () => resolve(im)
    im.onerror = () => reject(new Error('That image could not be read.'))
    im.src = src
  })

const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return [c, c.getContext('2d', { willReadFrequently: true })!] as const
}

/** Source image turned by quarter turns and optionally mirrored, no wider or taller than `max`. */
export function orient(im: HTMLImageElement, turns: number, flip: boolean, max = 2000) {
  const k = Math.min(1, max / Math.max(im.width, im.height))
  const w = im.width * k
  const h = im.height * k
  const side = turns % 2 === 1
  const [c, ctx] = canvas(side ? h : w, side ? w : h)
  ctx.translate(c.width / 2, c.height / 2)
  ctx.scale(flip ? -1 : 1, 1)
  ctx.rotate((turns * Math.PI) / 2)
  ctx.drawImage(im, -w / 2, -h / 2, w, h)
  return c
}

/** Black and white points (1st / 99th percentile of luminance) used by "Auto enhance". */
export function autoLevels(src: HTMLCanvasElement): Levels {
  const [c, ctx] = canvas(200, (200 * src.height) / src.width)
  ctx.drawImage(src, 0, 0, c.width, c.height)
  const d = ctx.getImageData(0, 0, c.width, c.height).data
  const hist = new Array<number>(256).fill(0)
  for (let i = 0; i < d.length; i += 4) hist[Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2])]++
  const clip = (d.length / 4) * 0.01
  let lo = 0
  let hi = 255
  for (let n = 0; lo < 255 && (n += hist[lo]) <= clip; lo++);
  for (let n = 0; hi > 0 && (n += hist[hi]) <= clip; hi--);
  // cap the stretch so flat or very dark shots are not blown out
  return { lo: Math.min(lo, 50), hi: Math.max(hi, 205) }
}

function applyTone(ctx: CanvasRenderingContext2D, w: number, h: number, t: Tone, levels: Levels | null) {
  const img = ctx.getImageData(0, 0, w, h)
  const d = img.data
  const lo = levels?.lo ?? 0
  const gain = 255 / ((levels?.hi ?? 255) - lo)
  const bright = 1 + t.brightness / 100
  const contrast = 1 + t.contrast / 100
  const sat = 1 + t.saturation / 100
  const warm = t.warmth * 0.6
  const lift = t.fade * 0.8
  const squash = 1 - lift / 255
  const tone = (v: number) => ((v - lo) * gain * bright - 128) * contrast + 128
  for (let i = 0; i < d.length; i += 4) {
    const r = tone(d[i]) + warm
    const g = tone(d[i + 1]) + warm * 0.15
    const b = tone(d[i + 2]) - warm
    const l = 0.299 * r + 0.587 * g + 0.114 * b
    d[i] = lift + (l + (r - l) * sat) * squash
    d[i + 1] = lift + (l + (g - l) * sat) * squash
    d[i + 2] = lift + (l + (b - l) * sat) * squash
  }
  ctx.putImageData(img, 0, 0)
}

/** Renders `area` of the oriented source with the tone applied, as a compressed JPEG data-URL. */
export function renderPhoto(src: HTMLCanvasElement, tone: Tone, levels: Levels | null, maxW: number, area: Area = { x: 0, y: 0, width: 100, height: 100 }, quality = 0.82) {
  const sw = (area.width / 100) * src.width
  const sh = (area.height / 100) * src.height
  const k = Math.min(1, maxW / sw)
  const [c, ctx] = canvas(sw * k, sh * k)
  ctx.drawImage(src, (area.x / 100) * src.width, (area.y / 100) * src.height, sw, sh, 0, 0, c.width, c.height)
  applyTone(ctx, c.width, c.height, tone, levels)
  return c.toDataURL('image/jpeg', quality)
}
