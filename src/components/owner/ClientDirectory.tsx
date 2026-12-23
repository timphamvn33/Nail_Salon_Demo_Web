import { Copy, Mail, Phone, Search } from 'lucide-react'
import { useState } from 'react'
import { copyText, telHref } from '../../lib/utils'
import { useAuthStore, useCurrentUser } from '../../store/useAuthStore'
import { toast } from '../../store/useUIStore'
import { Modal } from '../ui/Overlay'

const fmt = (d?: string | number) => (d ? new Date(typeof d === 'string' ? d + 'T12:00:00' : d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—')

export function ClientDirectory() {
  const me = useCurrentUser()
  const open = useAuthStore((s) => s.clientsOpen)
  const setOpen = useAuthStore((s) => s.setClientsOpen)
  const users = useAuthStore((s) => s.users)
  const emails = useAuthStore((s) => s.emails)
  const [tab, setTab] = useState<'clients' | 'emails'>('clients')
  const [q, setQ] = useState('')
  if (!me || me.role !== 'owner') return null

  const clients = users
    .filter((u) => u.role === 'client')
    .filter((u) => `${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(q.toLowerCase()))
  const sent = emails.filter((e) => e.ownerId === me.id)
  const month = new Date().getMonth()
  const birthdays = clients.filter((c) => new Date(c.birthday + 'T12:00:00').getMonth() === month).length

  return (
    <Modal open={open} onClose={() => setOpen(false)} label="Client directory" className="max-w-[1000px] rounded-[28px]">
      <div className="p-6 sm:p-10">
        <p className="eyebrow text-gold">Owner studio</p>
        <h2 className="display mt-3 text-4xl sm:text-5xl">
          Your <span className="italic text-gold">clients</span>
        </h2>
        <p className="mt-3 text-sm text-stone">
          {clients.length} client{clients.length === 1 ? '' : 's'}
          {birthdays > 0 && ` · ${birthdays} birthday${birthdays === 1 ? '' : 's'} this month`}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-full border border-hairline p-1 text-[11px] uppercase tracking-[0.16em]">
            {(['clients', 'emails'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`rounded-full px-5 py-2 transition ${tab === t ? 'bg-espresso text-alabaster' : 'text-stone hover:text-ink'}`}>
                {t === 'clients' ? 'Client info' : `Sent emails (${sent.length})`}
              </button>
            ))}
          </div>
          {tab === 'clients' && (
            <>
              <div className="relative min-w-[200px] flex-1">
                <Search size={14} strokeWidth={1.25} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or phone" className="w-full rounded-full border border-hairline bg-transparent py-2.5 pl-9 pr-4 text-sm outline-none focus:border-gold" />
              </div>
              <button
                disabled={!clients.length}
                className="btn-pill btn-outline"
                onClick={async () => {
                  await copyText(clients.map((c) => c.email).join(', '))
                  toast({ title: `${clients.length} email${clients.length === 1 ? '' : 's'} copied` })
                }}
              >
                <Copy size={13} strokeWidth={1.25} /> Copy all emails
              </button>
            </>
          )}
        </div>

        {tab === 'clients' ? (
          clients.length === 0 ? (
            <p className="mt-8 rounded-2xl border border-dashed border-hairline p-8 text-center text-sm text-stone">{q ? 'No client matches your search.' : 'No clients yet. Clients appear here when they sign up on this site.'}</p>
          ) : (
            <div className="mt-6 overflow-x-auto thin-scroll rounded-2xl border border-hairline">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-silk text-[10px] uppercase tracking-[0.16em] text-stone">
                  <tr>
                    {['Name', 'Email', 'Phone', 'Birthday', 'Joined'].map((h) => (
                      <th key={h} className="px-4 py-3 font-normal">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {clients.map((c) => (
                    <tr key={c.id} className="border-t border-hairline">
                      <td className="px-4 py-3 font-serif text-lg">{c.name}</td>
                      <td className="px-4 py-3">
                        <a href={`mailto:${c.email}`} className="inline-flex items-center gap-1.5 hover:text-gold"><Mail size={13} strokeWidth={1.25} /> {c.email}</a>
                      </td>
                      <td className="px-4 py-3">
                        <a href={telHref(c.phone)} className="inline-flex items-center gap-1.5 hover:text-gold"><Phone size={13} strokeWidth={1.25} /> {c.phone}</a>
                      </td>
                      <td className="px-4 py-3">{new Date(c.birthday + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</td>
                      <td className="px-4 py-3 text-stone">{fmt(c.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : sent.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-dashed border-hairline p-8 text-center text-sm text-stone">Nothing sent yet. Every voucher, event and announcement you publish is emailed to clients and logged here.</p>
        ) : (
          <ul className="mt-6 grid gap-3">
            {sent.map((e) => (
              <li key={e.id} className="rounded-2xl border border-hairline p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-serif text-lg">{e.subject}</p>
                  <span className="text-xs text-stone">{new Date(e.sentAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>
                </div>
                <p className="mt-1 whitespace-pre-line text-sm text-stone">{e.body}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-stone">
                  <span>To {e.to.length} client{e.to.length === 1 ? '' : 's'}</span>
                  {e.to.length > 0 && (
                    <a className="underline hover:text-gold" href={`mailto:?bcc=${encodeURIComponent(e.to.join(','))}&subject=${encodeURIComponent(e.subject)}&body=${encodeURIComponent(e.body)}`}>
                      Send for real from my mail app
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  )
}
