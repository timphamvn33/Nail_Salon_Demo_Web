import { Copy, Ticket } from 'lucide-react'
import { cn, copyText } from '../../lib/utils'
import { isExpired, useAuthStore, useCurrentUser, voucherLock } from '../../store/useAuthStore'
import { useBookingStore } from '../../store/useBookingStore'
import { toast } from '../../store/useUIStore'
import { Modal } from '../ui/Overlay'
import { VoucherCard } from './VoucherCard'

export function VoucherWallet() {
  const open = useAuthStore((s) => s.walletOpen)
  const setOpen = useAuthStore((s) => s.setWalletOpen)
  const vouchers = useAuthStore((s) => s.vouchers)
  const openDrawer = useBookingStore((s) => s.openDrawer)
  const user = useCurrentUser()
  const live = vouchers.filter((v) => !isExpired(v))

  return (
    <Modal open={open} onClose={() => setOpen(false)} label="My vouchers" className="max-w-[880px] rounded-[28px]">
      <div className="p-7 sm:p-10">
        <div className="flex items-center gap-2 text-gold">
          <Ticket size={15} strokeWidth={1.25} />
          <span className="eyebrow">My Vouchers</span>
        </div>
        <h2 className="display mt-3 text-5xl">
          Your <span className="italic text-gold">privileges</span>
        </h2>
        {live.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-dashed border-hairline p-8 text-center text-sm text-stone">No vouchers yet. When a salon sends a discount it will appear here and under the bell.</p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {live.map((v) => {
              const lock = voucherLock(v, user)
              return (
              <div key={v.id}>
                <VoucherCard {...v} code={lock ? '••••••' : v.code} className={cn(lock && 'select-none opacity-50 grayscale')} />
                {lock && <p className="mt-2 text-center text-xs text-stone">{lock}</p>}
                <div className="mt-3 flex gap-2">
                  <button
                    disabled={!!lock}
                    className="btn-pill btn-outline flex-1"
                    onClick={async () => {
                      await copyText(v.code)
                      toast({ title: `Code ${v.code} copied` })
                    }}
                  >
                    <Copy size={13} strokeWidth={1.25} /> Copy
                  </button>
                  <button
                    disabled={!!lock}
                    className="btn-pill btn-dark flex-1"
                    onClick={() => {
                      setOpen(false)
                      openDrawer({ promo: v.code })
                      toast({ title: 'Voucher added', body: `${v.code} will be applied at checkout.`, tone: 'gold' })
                    }}
                  >
                    Use in booking
                  </button>
                </div>
              </div>
              )
            })}
          </div>
        )}
      </div>
    </Modal>
  )
}
