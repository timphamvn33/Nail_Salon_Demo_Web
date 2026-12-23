export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 40) || 'salon'

export const salonEmail = (name: string) => `hello@${slugify(name)}.com`

export const formatPhone = (raw: string) => {
  const d = raw.replace(/\D/g, '').slice(0, 10)
  if (d.length === 0) return ''
  if (d.length < 4) return `(${d}`
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
}

export const telHref = (phone: string) => `tel:+1${phone.replace(/\D/g, '')}`

export const money = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: n % 1 ? 2 : 0 })

export const minutesLabel = (m: number) => {
  const h = Math.floor(m / 60)
  const r = m % 60
  if (!h) return `${r} min`
  return r ? `${h} hr ${r} min` : `${h} hr`
}

export const img = (id: string, w = 1200, extra = '') =>
  /^(data:|https?:)/.test(id) ? id : `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=78${extra}`

/** Deterministic hash used for pseudo-random slot availability. */
export const hash = (s: string) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) / 4294967295
}

export const scrollToId = (id: string) => {
  const el = document.getElementById(id)
  if (!el) return
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o?: object) => void } }).__lenis
  if (lenis) lenis.scrollTo(el, { offset: -80, duration: 1.4 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export const copyText = async (t: string) => {
  try {
    await navigator.clipboard.writeText(t)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = t
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

/* ---------- Opening hours ---------- */
// 0 = Sunday
export const HOURS: { day: string; open: number; close: number }[] = [
  { day: 'Sunday', open: 11, close: 17 },
  { day: 'Monday', open: 9, close: 19 },
  { day: 'Tuesday', open: 9, close: 19 },
  { day: 'Wednesday', open: 9, close: 19 },
  { day: 'Thursday', open: 9, close: 20 },
  { day: 'Friday', open: 9, close: 20 },
  { day: 'Saturday', open: 9, close: 18 },
]

export const hourLabel = (h: number) => {
  const hh = Math.floor(h)
  const mm = Math.round((h - hh) * 60)
  const suffix = hh >= 12 ? 'PM' : 'AM'
  const h12 = hh % 12 === 0 ? 12 : hh % 12
  return mm ? `${h12}:${String(mm).padStart(2, '0')} ${suffix}` : `${h12} ${suffix}`
}

export const openStatus = (now = new Date()) => {
  const today = HOURS[now.getDay()]
  const t = now.getHours() + now.getMinutes() / 60
  if (t >= today.open && t < today.close) {
    const soon = today.close - t <= 1
    return { open: true, label: soon ? `Closing soon · ${hourLabel(today.close)}` : `Open now · Closes at ${hourLabel(today.close)}` }
  }
  if (t < today.open) return { open: false, label: `Closed · Opens today at ${hourLabel(today.open)}` }
  const next = HOURS[(now.getDay() + 1) % 7]
  return { open: false, label: `Closed · Opens ${next.day} at ${hourLabel(next.open)}` }
}

/* ---------- ICS calendar ---------- */
const pad = (n: number) => String(n).padStart(2, '0')
const icsDate = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`
const icsEscape = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')

export const downloadIcs = (o: { title: string; start: Date; minutes: number; location: string; description: string; uid: string }) => {
  const end = new Date(o.start.getTime() + o.minutes * 60000)
  const body = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Nail Atelier Demo//Booking//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${o.uid}`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(o.start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${icsEscape(o.title)}`,
    `LOCATION:${icsEscape(o.location)}`,
    `DESCRIPTION:${icsEscape(o.description)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    'DESCRIPTION:Appointment reminder',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const blob = new Blob([body], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'appointment.ics'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Reads an image file and returns a downscaled JPEG data-URL (keeps localStorage small). */
export const imageToDataUrl = (file: File, maxW = 1400, quality = 0.78): Promise<string> =>
  new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Please choose an image file.'))
    const url = URL.createObjectURL(file)
    const im = new Image()
    im.onload = () => {
      const k = Math.min(1, maxW / im.width)
      const c = document.createElement('canvas')
      c.width = Math.round(im.width * k)
      c.height = Math.round(im.height * k)
      const ctx = c.getContext('2d')!
      ctx.fillStyle = '#fff' // transparent PNGs would otherwise turn black as JPEG
      ctx.fillRect(0, 0, c.width, c.height)
      ctx.drawImage(im, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', quality))
    }
    im.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('That image could not be read.'))
    }
    im.src = url
  })

export const daysLeft = (endsOn: string) => Math.max(0, Math.ceil((new Date(endsOn + 'T23:59:59').getTime() - Date.now()) / 864e5))
