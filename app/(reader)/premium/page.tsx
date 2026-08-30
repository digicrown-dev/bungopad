import type { Metadata } from 'next';
import { Wifi, Palette, WifiOff, Check } from 'lucide-react';

export const metadata: Metadata = {
  title: 'BungoPad Premium',
  description: 'Read ad-free, offline, and support African writers directly.',
};

const BENEFITS = [
  { icon: WifiOff,  title: 'Read offline',    body: 'Download whole stories or single chapters. Read anywhere, no data needed.' },
  { icon: WifiOff,  title: 'No ads',           body: 'Zero ads, anywhere in the app. Not hidden — completely removed.' },
  { icon: Palette,  title: 'Theme colours',    body: 'Choose from 6 accent colours. Small thing, makes it feel like yours.' },
];

export default function PremiumPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-12">
        <span className="inline-block bg-[var(--wp-premium)]/10 text-[var(--wp-premium)] text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-[var(--wp-radius-full)] mb-4">
          Premium
        </span>
        <h1 className="font-display font-black text-3xl md:text-4xl text-[var(--wp-text)] leading-tight mb-4">
          Read better. Pay writers directly.
        </h1>
        <p className="text-[var(--wp-text-secondary)] max-w-md mx-auto">
          When you subscribe, a share of your fee goes directly to the authors you read — split by how long you spend with each story.
        </p>
      </div>

      {/* Benefits */}
      <div className="flex flex-col gap-4 mb-10">
        {BENEFITS.map(({ icon: Icon, title, body }) => (
          <div key={title} className="flex items-start gap-4 p-4 bg-[var(--wp-surface)] border border-[var(--wp-border)] rounded-[var(--wp-radius-lg)]">
            <div className="w-9 h-9 flex-shrink-0 rounded-[var(--wp-radius-md)] bg-[var(--wp-premium)]/10 flex items-center justify-center">
              <Icon size={18} className="text-[var(--wp-premium)]" />
            </div>
            <div>
              <p className="font-semibold text-[var(--wp-text)] mb-0.5">{title}</p>
              <p className="text-sm text-[var(--wp-text-secondary)]">{body}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Plans */}
      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        {/* Monthly */}
        <div className="border border-[var(--wp-border)] rounded-[var(--wp-radius-xl)] p-6">
          <p className="text-sm text-[var(--wp-text-muted)] mb-1">Monthly</p>
          <p className="font-display font-black text-3xl text-[var(--wp-text)] mb-4">₦—<span className="text-base font-normal text-[var(--wp-text-muted)]">/mo</span></p>
          <a href="/signup?intent=premium&plan=monthly"
             className="block w-full text-center border border-[var(--wp-accent)] text-[var(--wp-accent)] py-2.5 rounded-[var(--wp-radius-md)]
                        font-bold text-sm hover:bg-[var(--wp-accent-subtle)] transition-colors">
            Start monthly
          </a>
        </div>
        {/* Annual */}
        <div className="border-2 border-[var(--wp-accent)] rounded-[var(--wp-radius-xl)] p-6 relative">
          <span className="absolute -top-3 left-4 bg-[var(--wp-accent)] text-[var(--wp-text-inverse)] text-xs font-bold px-3 py-1 rounded-[var(--wp-radius-full)]">
            Best value
          </span>
          <p className="text-sm text-[var(--wp-text-muted)] mb-1">Annual</p>
          <p className="font-display font-black text-3xl text-[var(--wp-text)] mb-4">₦—<span className="text-base font-normal text-[var(--wp-text-muted)]">/yr</span></p>
          <a href="/signup?intent=premium&plan=annual"
             className="block w-full text-center bg-[var(--wp-accent)] text-[var(--wp-text-inverse)] py-2.5 rounded-[var(--wp-radius-md)]
                        font-bold text-sm hover:bg-[var(--wp-accent-hover)] transition-colors">
            Start annual
          </a>
        </div>
      </div>

      {/* Clarification block — required */}
      <div className="bg-[var(--wp-surface-sunken)] border border-[var(--wp-border)] rounded-[var(--wp-radius-lg)] p-5 mb-8">
        <p className="text-sm font-semibold text-[var(--wp-text)] mb-2">Premium removes ads. It doesn&apos;t unlock paid chapters.</p>
        <p className="text-sm text-[var(--wp-text-muted)]">
          Some writers lock chapters behind coins — that money goes straight to them. Premium is separate: it removes ads
          and pays writers based on how long you spend reading.
        </p>
      </div>

      {/* How subscriptions pay writers */}
      <div className="text-center">
        <p className="text-sm text-[var(--wp-text-muted)]">
          7-day free trial · Cancel any time · Access continues to period end
        </p>
      </div>
    </div>
  );
}
