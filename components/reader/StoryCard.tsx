import Link from 'next/link';
import Image from 'next/image';
import { cn, formatCount, getPlaceholderTint } from '@/lib/utils';
import type { StorySummary } from '@/lib/types';

interface StoryCardProps {
  story: StorySummary;
  size?: 'sm' | 'md' | 'lg';
  showAuthor?: boolean;
  badge?: 'new' | 'completed' | 'locked' | 'trending' | null;
  progress?: number | null;
  rank?: number; // for ranked variant
  className?: string;
}

const SIZES = {
  sm: { width: 120, height: 170 },
  md: { width: 155, height: 219 },
  lg: { width: 190, height: 269 },
};

export function StoryCard({
  story,
  size = 'md',
  showAuthor = false,
  badge,
  progress,
  rank,
  className,
}: StoryCardProps) {
  const dims = SIZES[size];

  return (
    <Link
      href={`/story/${story.slug}`}
      className={cn(
        'group relative flex flex-col gap-2 focus-visible:outline-none',
        'focus-visible:ring-2 focus-visible:ring-[var(--wp-focus)] rounded-[var(--wp-radius-lg)]',
        className
      )}
      style={{ width: dims.width }}
      aria-label={`${story.title} by ${story.author.displayName}, ${formatCount(story.views)} views`}
    >
      {/* Cover */}
      <div
        className="relative overflow-hidden rounded-[var(--wp-radius-lg)] flex-shrink-0"
        style={{ width: dims.width, height: dims.height, background: 'var(--wp-surface)' }}
      >
        {/* Rank numeral (ranked variant) */}
        {rank && (
          <span
            className="absolute bottom-1 left-1 z-10 font-display font-black text-white/20 select-none pointer-events-none"
            style={{ fontSize: dims.width * 0.55, lineHeight: 1 }}
            aria-hidden="true"
          >
            {rank}
          </span>
        )}

        {story.coverUrl ? (
          <Image
            src={story.coverUrl}
            alt=""
            fill
            sizes={`${dims.width}px`}
            className="object-cover transition-transform duration-[var(--wp-motion-instant)] group-hover:scale-[1.02]"
            loading="lazy"
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center p-2"
            style={{ background: getPlaceholderTint(story.id) }}
          >
            <span className="text-center font-display font-bold text-[var(--wp-text)] text-xs leading-tight line-clamp-4">
              {story.title}
            </span>
          </div>
        )}

        {/* Progress bar */}
        {progress != null && progress > 0 && (
          <div className="absolute bottom-0 inset-x-0 h-1 bg-black/40">
            <div
              className="h-full bg-[var(--wp-accent)] transition-all"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
        )}

        {/* Badge */}
        {badge && (
          <span className={cn(
            'absolute top-1.5 right-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-[var(--wp-radius-sm)] uppercase tracking-wide',
            badge === 'locked'    && 'bg-[var(--wp-coin-subtle)] text-[var(--wp-coin)] border border-[var(--wp-coin)]/30',
            badge === 'new'       && 'bg-[var(--wp-accent-subtle)] text-[var(--wp-accent)]',
            badge === 'completed' && 'bg-[var(--wp-surface-raised)] text-[var(--wp-text-secondary)]',
            badge === 'trending'  && 'bg-[var(--wp-accent)] text-[var(--wp-text-inverse)]',
          )}>
            {badge === 'locked' ? '⟡' : badge}
          </span>
        )}
      </div>

      {/* Title */}
      <div className="flex flex-col gap-0.5 px-0.5">
        <span className="text-sm font-medium text-[var(--wp-text)] leading-tight line-clamp-2">
          {story.title}
        </span>
        {showAuthor && (
          <span className="text-xs text-[var(--wp-text-muted)] truncate">
            {story.author.displayName}
          </span>
        )}
        <span className="text-xs text-[var(--wp-text-muted)]">
          {formatCount(story.views)} views
        </span>
      </div>
    </Link>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
export function StoryCardSkeleton({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dims = SIZES[size];
  return (
    <div className="flex flex-col gap-2" style={{ width: dims.width }}>
      <div className="skeleton" style={{ width: dims.width, height: dims.height, borderRadius: 'var(--wp-radius-lg)' }} />
      <div className="skeleton h-3 rounded" style={{ width: '85%' }} />
      <div className="skeleton h-2.5 rounded" style={{ width: '50%' }} />
    </div>
  );
}
