import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { formatNaira, formatCount } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus, Plus, BookOpen, Eye } from 'lucide-react';

export const metadata: Metadata = { title: "Author's Den" };

export default async function DenPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch author stats — replace with real aggregation
  const stats = {
    reads30d: 0, readsDelta: 0,
    readingMinutes30d: 0, minutesDelta: 0,
    earnings30d: 0, earningsDelta: 0,
    followers: 0, followersDelta: 0,
  };

  const hasStories = false; // Check if author has any stories

  if (!hasStories) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
        <div className="text-6xl">✍️</div>
        <h1 className="font-display font-black text-3xl text-[var(--wp-text)]">Write your first story</h1>
        <p className="text-[var(--wp-text-secondary)] max-w-sm">
          Your Author&apos;s Den is ready. Publish your first chapter and your dashboard will come alive.
        </p>
        <Link
          href="/den/story/new"
          className="bg-[var(--wp-accent)] text-[var(--wp-text-inverse)] px-6 py-3 rounded-[var(--wp-radius-md)]
                     font-bold hover:bg-[var(--wp-accent-hover)] transition-colors mt-2"
        >
          <Plus size={16} className="inline mr-1.5" />
          New story
        </Link>
        <div className="flex gap-6 text-sm text-[var(--wp-text-muted)] mt-4">
          <Link href="/den/analytics" className="hover:text-[var(--wp-text)]">View analytics</Link>
          <Link href="/den/earnings" className="hover:text-[var(--wp-text)]">View earnings</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-black text-2xl text-[var(--wp-text)]">Author&apos;s Den</h1>
        <Link
          href="/den/story/new"
          className="flex items-center gap-1.5 bg-[var(--wp-accent)] text-[var(--wp-text-inverse)]
                     px-4 py-2 rounded-[var(--wp-radius-md)] text-sm font-bold
                     hover:bg-[var(--wp-accent-hover)] transition-colors"
        >
          <Plus size={14} /> New chapter
        </Link>
      </div>

      {/* Stat tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Reads (30d)',      value: formatCount(stats.reads30d),           delta: stats.readsDelta,     icon: Eye },
          { label: 'Minutes read',     value: formatCount(stats.readingMinutes30d),  delta: stats.minutesDelta,   icon: BookOpen },
          { label: 'Earnings (30d)',   value: formatNaira(stats.earnings30d),        delta: stats.earningsDelta,  icon: null },
          { label: 'Followers',        value: formatCount(stats.followers),          delta: stats.followersDelta, icon: null },
        ].map(({ label, value, delta }) => (
          <div key={label} className="bg-[var(--wp-surface)] border border-[var(--wp-border)] rounded-[var(--wp-radius-lg)] p-4">
            <p className="text-xs text-[var(--wp-text-muted)] mb-1">{label}</p>
            <p className="font-display font-black text-2xl text-[var(--wp-text)]">{value}</p>
            <div className={`flex items-center gap-1 text-xs mt-1 ${
              delta > 0 ? 'text-[var(--wp-success)]' : delta < 0 ? 'text-[var(--wp-danger)]' : 'text-[var(--wp-text-muted)]'
            }`}>
              {delta > 0 ? <TrendingUp size={12} /> : delta < 0 ? <TrendingDown size={12} /> : <Minus size={12} />}
              {delta !== 0 ? `${Math.abs(delta)}% vs last 30d` : 'No change'}
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3">
        <Link href="/den/story/new" className="text-sm border border-[var(--wp-border)] px-4 py-2 rounded-[var(--wp-radius-md)] hover:bg-[var(--wp-surface)] transition-colors text-[var(--wp-text-secondary)]">
          + New story
        </Link>
        <Link href="/den/earnings" className="text-sm border border-[var(--wp-border)] px-4 py-2 rounded-[var(--wp-radius-md)] hover:bg-[var(--wp-surface)] transition-colors text-[var(--wp-text-secondary)]">
          View earnings
        </Link>
        <Link href="/den/analytics" className="text-sm border border-[var(--wp-border)] px-4 py-2 rounded-[var(--wp-radius-md)] hover:bg-[var(--wp-surface)] transition-colors text-[var(--wp-text-secondary)]">
          Analytics
        </Link>
      </div>
    </div>
  );
}
