import { useEffect } from 'react'
import { BookingDrawer } from './components/booking/BookingDrawer'
import { AuthPage } from './components/auth/AuthPage'
import { DemoSetupModal } from './components/demo/DemoSetupModal'
import { DemoSwitcherPill } from './components/demo/DemoSwitcherPill'
import { AnnouncementBar } from './components/layout/AnnouncementBar'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { SmoothScroll } from './components/layout/SmoothScroll'
import { ArticleModal } from './components/modals/ArticleModal'
import { LightboxModal } from './components/modals/LightboxModal'
import { About } from './components/sections/About'
import { Contact } from './components/sections/Contact'
import { Hero } from './components/sections/Hero'
import { Journal } from './components/sections/Journal'
import { Lookbook } from './components/sections/Lookbook'
import { Promotions } from './components/sections/Promotions'
import { Services } from './components/sections/Services'
import { Studio } from './components/sections/Studio'
import { EventSpotlight } from './components/events/EventSpotlight'
import { EventStudio } from './components/events/EventStudio'
import { ClientDirectory } from './components/owner/ClientDirectory'
import { OwnerDashboard, VoucherEditor } from './components/owner/OwnerDashboard'
import { Toaster } from './components/ui/Toaster'
import { VoucherWallet } from './components/vouchers/VoucherWallet'
import { formatPhone } from './lib/utils'
import { useCurrentUser } from './store/useAuthStore'
import { SAMPLE_PRESET, useDemoStore, useSalon } from './store/useDemoStore'

export default function App() {
  const salon = useSalon()
  const configured = useDemoStore((s) => !!s.salon)
  const user = useCurrentUser()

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
      <div className={configured && user ? '' : 'pointer-events-none select-none blur-[2px]'} aria-hidden={!configured || !user}>
        <AnnouncementBar />
        <Header />
        <main>
          <EventSpotlight />
          <Hero />
          <Services />
          <Studio />
          <Lookbook />
          <Promotions />
          <About />
          <Journal />
          <Contact />
        </main>
        <Footer />
      </div>
      <BookingDrawer />
      <VoucherWallet />
      <OwnerDashboard />
      <VoucherEditor />
      <EventStudio />
      <ClientDirectory />
      <AuthPage />
      <LightboxModal />
      <ArticleModal />
      {user && <DemoSetupModal />}
      {user?.role === 'owner' && <DemoSwitcherPill />}
      <Toaster />
    </>
  )
}
