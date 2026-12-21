import { useEffect } from 'react'
import { BookingDrawer } from './components/booking/BookingDrawer'
import { CartDrawer } from './components/cart/CartDrawer'
import { DemoSetupModal } from './components/demo/DemoSetupModal'
import { DemoSwitcherPill } from './components/demo/DemoSwitcherPill'
import { AnnouncementBar } from './components/layout/AnnouncementBar'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { SmoothScroll } from './components/layout/SmoothScroll'
import { ArticleModal } from './components/modals/ArticleModal'
import { LightboxModal } from './components/modals/LightboxModal'
import { About } from './components/sections/About'
import { Boutique } from './components/sections/Boutique'
import { Contact } from './components/sections/Contact'
import { Hero } from './components/sections/Hero'
import { Journal } from './components/sections/Journal'
import { Lookbook } from './components/sections/Lookbook'
import { Promotions } from './components/sections/Promotions'
import { Services } from './components/sections/Services'
import { Studio } from './components/sections/Studio'
import { Toaster } from './components/ui/Toaster'
import { formatPhone } from './lib/utils'
import { SAMPLE_PRESET, useDemoStore, useSalon } from './store/useDemoStore'

export default function App() {
  const salon = useSalon()
  const configured = useDemoStore((s) => !!s.salon)

  // Presenter shortcut: ?salon=Name&city=City,%20ST&address=...&phone=... (or ?demo=sample) pre-brands the site.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    const { setSalon } = useDemoStore.getState()
    if (q.get('demo') === 'sample') setSalon(SAMPLE_PRESET)
    else if (q.get('salon')) {
      setSalon({
        name: q.get('salon')!,
        cityState: q.get('city') ?? SAMPLE_PRESET.cityState,
        address: q.get('address') ?? SAMPLE_PRESET.address,
        phone: formatPhone(q.get('phone') ?? SAMPLE_PRESET.phone),
      })
    } else return
    window.history.replaceState(null, '', window.location.pathname)
  }, [])

  useEffect(() => {
    document.title = configured ? `${salon.name} — Nail Atelier in ${salon.cityState}` : 'Personalize Your Salon Demo'
  }, [configured, salon.name, salon.cityState])

  return (
    <>
      <SmoothScroll />
      <div className={configured ? '' : 'pointer-events-none select-none blur-[2px]'} aria-hidden={!configured}>
        <AnnouncementBar />
        <Header />
        <main>
          <Hero />
          <Services />
          <Studio />
          <Lookbook />
          <Promotions />
          <Boutique />
          <About />
          <Journal />
          <Contact />
        </main>
        <Footer />
      </div>
      <BookingDrawer />
      <CartDrawer />
      <LightboxModal />
      <ArticleModal />
      <DemoSetupModal />
      <DemoSwitcherPill />
      <Toaster />
    </>
  )
}
