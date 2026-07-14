import { useCallback, useEffect, useState } from 'react'
import { listTransactionsFor } from '../../services/simulatedPaymentService'
import type { SimulatedTransaction } from '../../types'
import { useAuth } from '../../context/AuthContext'
import { Card, DemoNote, ErrorState } from '../../components/ui'
import { ListSkeleton } from '../../components/skeletons'
import { formatMoney } from '../../utils/fees'
import { timeAgo } from '../../utils/format'

const TYPE_LABELS: Record<SimulatedTransaction['type'], string> = {
  listing_fee: 'Listing fee',
  platform_fee: 'Platform fee (10%)',
  cleaner_payout: 'Cleaner payout (90%)',
}

export function PaymentsPreviewPage() {
  const { profile } = useAuth()
  const [txns, setTxns] = useState<SimulatedTransaction[] | null>(null)
  const [error, setError] = useState(false)

  const load = useCallback(() => {
    if (!profile) return
    setError(false)
    listTransactionsFor(profile.role === 'cleaner' ? 'cleanerId' : 'employerId', profile.uid)
      .then(setTxns)
      .catch(() => setError(true))
  }, [profile])

  useEffect(load, [load])

  const total = (type: SimulatedTransaction['type']) =>
    (txns ?? []).filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0)

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-black text-navy-900">Payments preview</h1>
      <DemoNote />
      {error && <ErrorState message="Couldn't load simulated transactions." onRetry={load} />}
      {!error && txns === null && <ListSkeleton />}
      {txns !== null && (
        <>
          <div className="grid grid-cols-2 gap-3">
            {profile?.role === 'employer' ? (
              <>
                <Card><p className="text-sm font-bold text-ink-600">Listing fees (simulated)</p><p className="text-2xl font-black text-coral-600">{formatMoney(total('listing_fee'))}</p></Card>
                <Card><p className="text-sm font-bold text-ink-600">Platform fees (simulated)</p><p className="text-2xl font-black text-navy-900">{formatMoney(total('platform_fee'))}</p></Card>
              </>
            ) : (
              <Card className="col-span-2"><p className="text-sm font-bold text-ink-600">Payouts (simulated)</p><p className="text-2xl font-black text-lime-600">{formatMoney(total('cleaner_payout'))}</p></Card>
            )}
          </div>
          {txns.length === 0 && <p className="text-sm text-ink-600">No simulated transactions yet.</p>}
          <div className="space-y-2">
            {txns.map((t) => (
              <Card key={t.id}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-extrabold text-navy-900">{TYPE_LABELS[t.type]}</p>
                    <p className="text-xs text-ink-600">{timeAgo(t.createdAt)} · status: simulated</p>
                  </div>
                  <p className="font-black text-navy-900">{formatMoney(t.amount)}</p>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
