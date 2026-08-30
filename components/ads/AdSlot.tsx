'use client';

import { useEffect, useRef } from 'react';
import type { AdPlacement } from '@/lib/types';

// Reserved heights per placement — prevents layout shift (CLS = 0)
const RESERVED_HEIGHTS: Record<AdPlacement, number> = {
  'feed-inline':      280,
  'chapter-end':      280,
  'story-detail':     250,
  'dashboard-rail':   120,
};

// AdSense slot IDs from env
const SLOT_IDS: Record<AdPlacement, string> = {
  'feed-inline':      process.env.NEXT_PUBLIC_ADSENSE_FEED_INLINE_SLOT    ?? '',
  'chapter-end':      process.env.NEXT_PUBLIC_ADSENSE_CHAPTER_END_SLOT    ?? '',
  'story-detail':     process.env.NEXT_PUBLIC_ADSENSE_STORY_DETAIL_SLOT   ?? '',
  'dashboard-rail':   process.env.NEXT_PUBLIC_ADSENSE_DASHBOARD_RAIL_SLOT ?? '',
};

interface AdSlotProps {
  placement: AdPlacement;
  isPremium: boolean;
  dataSaver?: boolean;
  className?: string;
}

export function AdSlot({ placement, isPremium, dataSaver = false, className }: AdSlotProps) {
  const adRef = useRef<HTMLModElement>(null);
  const publisherId = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID;
  const slotId = SLOT_IDS[placement];
  const height = RESERVED_HEIGHTS[placement];

  // RULE: Returns null for Premium — no container, no request, no gap
  if (isPremium) return null;

  // RULE: No slot ID configured — don't render
  if (!publisherId || !slotId) return null;

  // RULE: Data-saver mode — skip heavy ad formats (handled via AdSense channel)
  // We still render but with data-saver attribute for CSS/AdSense targeting
  return (
    <div
      className={className}
      style={{
        minHeight: height,         // Reserved height — PREVENTS LAYOUT SHIFT
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        position: 'relative',
      }}
      data-ad-placement={placement}
      data-saver={dataSaver ? 'true' : undefined}
      aria-label="Sponsored content"
    >
      {/* Sponsored label — always visible, accessible */}
      <span
        style={{
          position: 'absolute',
          top: 4,
          left: 8,
          fontSize: '0.6875rem',
          color: 'var(--wp-text-muted)',
          userSelect: 'none',
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      >
        Sponsored
      </span>

      <AdUnit
        publisherId={publisherId}
        slotId={slotId}
        placement={placement}
        dataSaver={dataSaver}
      />
    </div>
  );
}

// Inner component handles the ins/adsbygoogle push
function AdUnit({
  publisherId,
  slotId,
  placement,
  dataSaver,
}: {
  publisherId: string;
  slotId: string;
  placement: AdPlacement;
  dataSaver: boolean;
}) {
  const adPushed = useRef(false);

  useEffect(() => {
    if (adPushed.current) return;
    adPushed.current = true;
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
    } catch {}
  }, []);

  const adFormat = placement === 'dashboard-rail' ? 'horizontal' : 'auto';

  return (
    <ins
      className="adsbygoogle"
      style={{ display: 'block', width: '100%' }}
      data-ad-client={publisherId}
      data-ad-slot={slotId}
      data-ad-format={adFormat}
      data-full-width-responsive="true"
      data-ad-channel={dataSaver ? 'datasaver' : undefined}
    />
  );
}

// ─── Feed cadence helper ──────────────────────────────────────────────────────
// Call this in the feed to determine whether to show an ad after item at index
// Rule: after item 4 (index 3), then every 6 items. Never 2 ads with < 4 items between.
export function shouldShowFeedAd(itemIndex: number): boolean {
  if (itemIndex === 3) return true;          // after item 4
  if (itemIndex < 3) return false;
  return (itemIndex - 3) % 6 === 0;         // every 6 after that
}
