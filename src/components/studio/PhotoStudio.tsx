import { Check, FlipHorizontal2, ImagePlus, Pencil, RotateCw, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import Cropper from 'react-easy-crop'
import { autoLevels, loadImage, NEUTRAL, orient, PRESETS, renderPhoto, type Area, type Levels, type Tone } from '../../lib/photo'
import { cn, imageToDataUrl, img } from '../../lib/utils'
import { toast } from '../../store/useUIStore'

const SLIDERS: { key: keyof Tone; label: string; min: number; max: number }[] = [
  { key: 'brightness', label: 'Brightness', min: -30, max: 30 },
  { key: 'contrast', label: 'Contrast', min: -30, max: 40 },
  { key: 'saturation', label: 'Saturation', min: -100, max: 50 },
  { key: 'warmth', label: 'Warmth', min: -40, max: 40 },
  { key: 'fade', label: 'Soft fade', min: 0, max: 50 },
]

/** Crop, turn and colour-grade one photo. `aspect` matches the frame it will sit in on the site. */
export function PhotoStudio({ src, aspect, onCancel, onApply }: { src: string; aspect: number; onCancel: () => void; onApply: (dataUrl: string) => void }) {
  const [source, setSource] = useState<HTMLImageElement | null>(null)
  const [turns, setTurns] = useState(0)
  const [flip, setFlip] = useState(false)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [tone, setTone] = useState<Tone>(NEUTRAL)
  const [auto, setAuto] = useState(false)
  const [compare, setCompare] = useState(false)
  const [preview, setPreview] = useState('')
  const area = useRef<Area | undefined>(undefined)

  useEffect(() => {
    loadImage(src).then(setSource, (e: Error) => {
      toast({ title: 'Picture not loaded', body: e.message })
      onCancel()
    })
  }, [src])

  const base = useMemo(() => source && orient(source, turns, flip), [source, turns, flip])
  const levels: Levels | null = useMemo(() => (auto && base ? autoLevels(base) : null), [auto, base])

  useEffect(() => {
    if (!base) return
    // small delay keeps the sliders smooth while dragging
    const id = setTimeout(() => setPreview(renderPhoto(base, compare ? NEUTRAL : tone, compare ? null : levels, 900)), 40)
    return () => clearTimeout(id)
  }, [base, tone, levels, compare])

  const chip = 'rounded-full border px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] transition'

  return (
    <div>
      <p className="eyebrow text-gold">Photo studio</p>
      <h3 className="display mt-2 text-3xl">
        Style your <span className="italic text-gold">picture</span>
      </h3>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="relative h-[420px] overflow-hidden rounded-[22px] bg-espresso">
            {preview && <Cropper image={preview} crop={crop} zoom={zoom} maxZoom={4} aspect={aspect} onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={(a) => (area.current = a)} />}
          </div>
          <label className="mt-4 flex items-center gap-3 text-xs text-stone">
            Zoom
            <input type="range" min={1} max={4} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="flex-1 accent-[#C5A059]" />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => setTurns((t) => (t + (flip ? 3 : 1)) % 4)} className={cn(chip, 'flex items-center gap-1.5 border-hairline hover:border-ink')}>
              <RotateCw size={13} strokeWidth={1.25} /> Rotate
            </button>
            <button type="button" onClick={() => setFlip((f) => !f)} className={cn(chip, 'flex items-center gap-1.5 border-hairline hover:border-ink')}>
              <FlipHorizontal2 size={13} strokeWidth={1.25} /> Mirror
            </button>
            <button
              type="button"
              onPointerDown={() => setCompare(true)}
              onPointerUp={() => setCompare(false)}
              onPointerLeave={() => setCompare(false)}
              className={cn(chip, 'select-none border-hairline hover:border-ink')}
            >
              Hold to compare
            </button>
          </div>
        </div>

        <div>
          <button type="button" aria-pressed={auto} onClick={() => setAuto((a) => !a)} className={cn('btn-pill w-full', auto ? 'btn-gold' : 'btn-outline')}>
            <Sparkles size={14} strokeWidth={1.25} /> Auto enhance {auto ? 'on' : 'off'}
          </button>
          <p className="eyebrow mt-5 text-stone">Looks</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PRESETS.map((p) => {
              const on = SLIDERS.every((s) => p.tone[s.key] === tone[s.key])
              return (
                <button type="button" key={p.name} aria-pressed={on} onClick={() => setTone(p.tone)} className={cn(chip, on ? 'border-espresso bg-espresso text-alabaster' : 'border-hairline hover:border-ink')}>
                  {p.name}
                </button>
              )
            })}
          </div>
          <p className="eyebrow mt-5 text-stone">Fine tune</p>
          <div className="mt-2 grid gap-2.5">
            {SLIDERS.map((s) => (
              <label key={s.key} className="grid grid-cols-[92px_1fr_32px] items-center gap-3 text-xs text-stone">
                {s.label}
                <input type="range" min={s.min} max={s.max} value={tone[s.key]} onChange={(e) => setTone({ ...tone, [s.key]: Number(e.target.value) })} className="accent-[#C5A059]" />
                <span className="text-right tabular-nums">{tone[s.key]}</span>
              </label>
            ))}
          </div>
          <div className="mt-6 flex gap-2">
            <button type="button" onClick={onCancel} className="btn-pill btn-outline flex-1">
              Cancel
            </button>
            <button type="button" disabled={!base || !preview} onClick={() => onApply(renderPhoto(base!, tone, levels, 1200, area.current))} className="btn-pill btn-dark flex-1">
              <Check size={14} strokeWidth={1.5} /> Use this picture
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Thumbnail with upload / edit buttons. The parent decides where the studio is shown. */
export function PhotoField({ value, onStudio, onRemove, label = 'Picture' }: { value: string; onStudio: (src: string) => void; onRemove?: () => void; label?: string }) {
  const file = useRef<HTMLInputElement>(null)
  const pick = async (f?: File) => {
    if (!f) return
    try {
      onStudio(await imageToDataUrl(f, 2000, 0.92))
    } catch (e) {
      toast({ title: 'Picture not loaded', body: (e as Error).message })
    }
    if (file.current) file.current.value = ''
  }
  return (
    <div>
      <span className="eyebrow text-stone">{label}</span>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {value ? <img src={img(value, 200)} alt="Current picture" className="h-20 w-16 rounded-xl object-cover" /> : <span className="h-20 w-16 rounded-xl border border-dashed border-hairline" />}
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
        <button type="button" onClick={() => file.current?.click()} className="btn-pill btn-outline">
          <ImagePlus size={15} strokeWidth={1.25} /> {value ? 'Replace picture' : 'Upload picture'}
        </button>
        {value && (
          <button type="button" onClick={() => onStudio(img(value, 1600))} className="btn-pill btn-outline">
            <Pencil size={13} strokeWidth={1.25} /> Edit picture
          </button>
        )}
        {value && onRemove && (
          <button type="button" onClick={onRemove} className="text-xs text-stone underline">
            Remove
          </button>
        )}
      </div>
    </div>
  )
}
