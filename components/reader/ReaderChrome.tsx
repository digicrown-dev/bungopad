'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, Volume2, Settings, Bookmark } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ReaderChromeProps {
  storyTitle: string;
  storySlug: string;
  partId: string;
  isBookmarked: boolean;
}

export function ReaderChrome({ storyTitle, storySlug, partId, isBookmarked }: ReaderChromeProps) {
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    function onScroll() {
      const y = window.scrollY;
      setVisible(y < lastScrollY.current || y < 60);
      lastScrollY.current = y;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'fixed top-0 inset-x-0 z-50 h-14 flex items-center justify-between px-4',
        'border-b border-[var(--wp-border)] backdrop-blur-sm',
        'transition-transform duration-[var(--wp-motion-chrome)]',
        visible ? 'translate-y-0' : '-translate-y-full'
      )}
      style={{ background: 'var(--wp-read-bg)' }}
    >
      {/* Back */}
      <Link
        href={`/story/${storySlug}`}
        className="flex items-center gap-1.5 text-sm text-[var(--wp-text-secondary)] hover:text-[var(--wp-text)]
                   transition-colors min-h-[44px] min-w-[44px] -ml-2 px-2"
      >
        <ArrowLeft size={18} />
        <span className="hidden sm:block max-w-[160px] truncate text-xs">{storyTitle}</span>
      </Link>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button
          className="p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center
                     text-[var(--wp-text-secondary)] hover:text-[var(--wp-text)]
                     hover:bg-[var(--wp-surface-raised)] rounded-[var(--wp-radius-md)] transition-colors"
          aria-label="Text to speech"
        >
          <Volume2 size={18} />
        </button>
        <button
          className="p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center
                     text-[var(--wp-text-secondary)] hover:text-[var(--wp-text)]
                     hover:bg-[var(--wp-surface-raised)] rounded-[var(--wp-radius-md)] transition-colors"
          aria-label="Reading settings"
        >
          <Settings size={18} />
        </button>
        <button
          className={cn(
            'p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-[var(--wp-radius-md)] transition-colors',
            isBookmarked
              ? 'text-[var(--wp-accent)]'
              : 'text-[var(--wp-text-secondary)] hover:text-[var(--wp-text)] hover:bg-[var(--wp-surface-raised)]'
          )}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
        >
          <Bookmark size={18} fill={isBookmarked ? 'currentColor' : 'none'} />
        </button>
      </div>
    </header>
  );
}
