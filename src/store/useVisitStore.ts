import { create } from 'zustand'

/**
 * Remembers that this visit started from the salon's QR code (…/?src=qr). Those visitors land on the
 * menu and are invited to join; everyone else lands on the home page.
 */
const flag = (k: string) => sessionStorage.getItem(k) === '1'

const url = new URL(window.location.href)
if (url.searchParams.get('src') === 'qr') {
  sessionStorage.setItem('salon-qr', '1')
  sessionStorage.removeItem('salon-qr-skip')
  url.searchParams.delete('src')
  url.hash = '/menu'
  window.history.replaceState(null, '', url)
}

export const useVisitStore = create<{ fromQr: boolean; skipped: boolean; skip: () => void }>((set) => ({
  fromQr: flag('salon-qr'),
  skipped: flag('salon-qr-skip'),
  skip: () => {
    sessionStorage.setItem('salon-qr-skip', '1')
    set({ skipped: true })
  },
}))
