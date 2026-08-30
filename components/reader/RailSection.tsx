'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { StoryCard, StoryCardSkeleton } from './StoryCard';
import type { StorySummary } from '@/lib/types';

interface RailSectionProps {
  title: string;
  subtitle?: string;
  items: StorySummary[];
  viewAllHref?: string;
  cardSize?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'ranked';
  loading?: boolean;
  emptyFallback?: React.ReactNode;
}

export function RailSection({
  title,
  subtitle,
  items,
  viewAllHref,
  cardSize = 'md',
  variant = 'default',
  loading = false,
  emptyFallback,
}: RailSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  function scrollBy(direction: 'left' | 'right') {
    const el = scrollRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.85;
    el.scrollBy({ left: direction === 'right' ? amount : -amount, behavior: 'smooth' });
  }

  // RULE: never render a rail as a bare title with nothing under it
  if (!loading && items.length === 0 && !emptyFallback) return null;

  return (
    <section aria-labelledby={`rail-${title.replace(/\s+/g, '-').toLowerCase()}`} className="w-full">
      {/* Header */}
      <div className="flex items-baseline justify-between px-4 mb-3">
        <div>
          <h2
            id={`rail-${title.replace(/\s+/g, '-').toLowerCase()}`}
            className="text-lg font-semibold text-[var(--wp-text)]"
          >
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-[var(--wp-text-muted)] mt-0.5">{subtitle}</p>
          )}
        </div>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="text-sm text-[var(--wp-accent)] hover:underline flex items-center gap-0.5 flex-shrink-0"
          >
            View all <ChevronRight size={14} />
          </Link>
        )}
      </div>

      {/* Scroll container */}
      <div className="relative group/rail">
        {/* Left chevron — desktop only */}
        <button
          onClick={() => scrollBy('left')}
          className="hidden md:flex absolute left-0 top-0 bottom-0 z-10 items-center px-1
                     opacity-0 group-hover/rail:opacity-100 transition-opacity
                     bg-gradient-to-r from-[var(--wp-bg)] to-transparent"
          aria-hidden="true"
          tabIndex={-1}
        >
          <ChevronLeft size={20} className="text-[var(--wp-text-secondary)]" />
        </button>

        <div
          ref={scrollRef}
          className="rail-scroll px-4"
          role="list"
          tabIndex={0}
          onKeyDown={e => {
            if (e.key === 'ArrowRight') scrollBy('right');
            if (e.key === 'ArrowLeft') scrollBy('left');
          }}
        >
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} role="listitem"><StoryCardSkeleton size={cardSize} /></div>
              ))
            : items.length > 0
            ? items.map((story, i) => (
                <div key={story.id} role="listitem">
                  <StoryCard
                    story={story}
                    size={cardSize}
                    rank={variant === 'ranked' ? i + 1 : undefined}
                    badge={story.status === 'completed' ? 'completed' : story.isLocked ? 'locked' : null}
                  />
                </div>
              ))
            : emptyFallback
          }
        </div>

        {/* Right chevron — desktop only */}
        <button
          onClick={() => scrollBy('right')}
          className="hidden md:flex absolute right-0 top-0 bottom-0 z-10 items-center px-1
                     opacity-0 group-hover/rail:opacity-100 transition-opacity
                     bg-gradient-to-l from-[var(--wp-bg)] to-transparent"
          aria-hidden="true"
          tabIndex={-1}
        >
          <ChevronRight size={20} className="text-[var(--wp-text-secondary)]" />
        </button>

        {/* Edge fade */}
        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[var(--wp-bg)] to-transparent pointer-events-none" />
      </div>
    </section>
  );
}
