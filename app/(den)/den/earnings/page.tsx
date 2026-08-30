import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { formatNaira } from '@/lib/utils';

export const metadata: Metadata = { title: 'Earnings' };

export default async function EarningsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // In production: fetch from author_earnings view
  const earnings = {
    available: 0,
    pending: 0,
    pendingClearsAt: null as string | null,
    processing: 0,
    lifetime: 0,
    channels: {
      ads: { amount: 0, impressions: 0, rpmKobo: 0, deltaPercent: 0 },
      unlocks: { amount: 0, count: 0, deltaPercent: 0 },
      readTime: { amount: 0, authorMinutes: 0, poolMinutes: 0, poolSizeKobo: 0, deltaPercent: 0 },
    },
    canWithdraw: false,
    minimumWithdrawal: 500000, // ₦5,000
    withdrawBlockedReason: 'below_minimum' as string | null,
  };

  const total30d = earnings.channels.ads.amount + earnings.channels.unlocks.amount + earnings.channels.readTime.amount;

  return (
    <div className="flex flex-col gap-8 max-w-2xl">
      <h1 className="font-display font-black text-2xl text-[var(--wp-text)]">Earnings</h1>

      {/* Available balance card */}
      <div className="bg-[var(--wp-surface)] border border-[var(--wp-border)] rounded-[var(--wp-radius-xl)] p-6">
        <p className="text-sm text-[var(--wp-text-muted)] mb-1">Available to withdraw</p>
        <p className="font-display font-black text-4xl text-[var(--wp-text)] mb-4">
          {formatNaira(earnings.available)}
        </p>

        <button
          disabled={!earnings.canWithdraw}
          className="bg-[var(--wp-accent)] text-[var(--wp-text-inverse)] px-6 py-3 rounded-[var(--wp-radius-md)]
                     font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--wp-accent-hover)]
                     transition-colors"
        >
          Withdraw
        </button>

        {earnings.withdrawBlockedReason && (
          <p className="text-sm text-[var(--wp-text-muted)] mt-3">
            {earnings.withdrawBlockedReason === 'below_minimum'
              ? `${formatNaira(earnings.minimumWithdrawal - earnings.available)} more needed to withdraw`
              : earnings.withdrawBlockedReason === 'kyc_required'
              ? 'Complete verification to withdraw'
              : 'Withdrawal temporarily unavailable'}
          </p>
        )}

        {earnings.pending > 0 && (
          <p className="text-sm text-[var(--wp-text-muted)] mt-3">
            {formatNaira(earnings.pending)} pending
            {earnings.pendingClearsAt && ` — clears ${new Date(earnings.pendingClearsAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })}`}
          </p>
        )}
      </div>

      {/* This month breakdown */}
      <div className="bg-[var(--wp-surface)] border border-[var(--wp-border)] rounded-[var(--wp-radius-xl)] p-6">
        <h2 className="font-semibold text-[var(--wp-text)] mb-4">This month</h2>
        <div className="flex flex-col divide-y divide-[var(--wp-border)]">
          {[
            {
              label: 'Ad revenue',
              amount: earnings.channels.ads.amount,
              detail: `${earnings.channels.ads.impressions.toLocaleString()} impressions`,
            },
            {
              label: 'Chapter unlocks',
              amount: earnings.channels.unlocks.amount,
              detail: `${earnings.channels.unlocks.count} unlocks`,
            },
            {
              label: 'Premium read-time pool',
              amount: earnings.channels.readTime.amount,
              detail: `${earnings.channels.readTime.authorMinutes.toLocaleString()} minutes of your ${earnings.channels.readTime.poolMinutes.toLocaleString()} pool`,
            },
          ].map(({ label, amount, detail }) => (
            <div key={label} className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium text-[var(--wp-text)]">{label}</p>
                <p className="text-xs text-[var(--wp-text-muted)]">{detail}</p>
              </div>
              <p className="font-mono font-semibold text-[var(--wp-text)]">{formatNaira(amount)}</p>
            </div>
          ))}
          <div className="flex items-center justify-between py-3">
            <p className="text-sm font-bold text-[var(--wp-text)]">Total</p>
            <p className="font-mono font-bold text-[var(--wp-text)]">{formatNaira(total30d)}</p>
          </div>
        </div>
      </div>

      {/* KYC prompt if needed */}
      <div className="flex flex-col gap-2 p-4 bg-[var(--wp-surface-sunken)] border border-[var(--wp-border)] rounded-[var(--wp-radius-lg)]">
        <h3 className="text-sm font-semibold text-[var(--wp-text)]">Payout details</h3>
        <p className="text-xs text-[var(--wp-text-muted)]">
          Add your bank account and verify your identity to start withdrawing. Earnings accrue regardless.
        </p>
        <a href="/settings/author" className="text-sm text-[var(--wp-accent)] hover:underline font-medium">
          Complete verification →
        </a>
      </div>
    </div>
  );
}
