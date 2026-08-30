'use client';

import { useState, useCallback } from 'react';
import { cn, formatCount } from '@/lib/utils';

interface SnapButtonProps {
  count: number;
  snapped: boolean;
  size?: 'sm' | 'md' | 'lg';
  onToggle: () => Promise<void>;
  disabled?: boolean;
  isGuest?: boolean;
  onGuestAction?: () => void;
}

export function SnapButton({
  count: initialCount,
  snapped: initialSnapped,
  size = 'md',
  onToggle,
  disabled = false,
  isGuest = false,
  onGuestAction,
}: SnapButtonProps) {
  const [snapped, setSnapped] = useState(initialSnapped);
  const [count, setCount] = useState(initialCount);
  const [burst, setBurst] = useState(false);

  const handleClick = useCallback(async () => {
    if (isGuest) { onGuestAction?.(); return; }
    if (disabled) return;

    // Optimistic update
    const wasSnapped = snapped;
    setSnapped(!wasSnapped);
    setCount(c => wasSnapped ? c - 1 : c + 1);

    if (!wasSnapped) {
      setBurst(true);
      setTimeout(() => setBurst(false), 450);
    }

    try {
      await onToggle();
    } catch {
      // Silent revert on failure
      setTimeout(() => {
        setSnapped(wasSnapped);
        setCount(wasSnapped ? initialCount : initialCount);
      }, 400);
    }
  }, [snapped, isGuest, disabled, onToggle, onGuestAction, initialCount]);

  const sizeClasses = {
    sm: 'text-xs gap-1 px-2 py-1',
    md: 'text-sm gap-1.5 px-3 py-1.5',
    lg: 'text-base gap-2 px-4 py-2',
  }[size];

  const iconSize = { sm: 14, md: 16, lg: 20 }[size];

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      aria-pressed={snapped}
      aria-label={`Snap — ${count} snaps`}
      className={cn(
        'relative flex items-center rounded-[var(--wp-radius-full)] border transition-all select-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wp-focus)]',
        sizeClasses,
        snapped
          ? 'border-[var(--wp-accent)]/40 bg-[var(--wp-accent-subtle)] text-[var(--wp-accent)]'
          : 'border-[var(--wp-border)] text-[var(--wp-text-secondary)] hover:text-[var(--wp-accent)] hover:border-[var(--wp-accent)]/40',
        burst && 'scale-110',
        'duration-[var(--wp-motion-snap-burst)]',
        disabled && 'opacity-40 cursor-not-allowed',
      )}
      style={{ minHeight: 44, minWidth: 44 }}
    >
      {/* Snap icon — custom finger snap feel */}
      <SnapIcon size={iconSize} filled={snapped} burst={burst} />
      <span className="font-medium tabular-nums">{formatCount(count)}</span>

      {/* Burst particles */}
      {burst && <BurstParticles />}
    </button>
  );
}

function SnapIcon({ size, filled, burst }: { size: number; filled: boolean; burst: boolean }) {
  return (
    <svg
      width={size} height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={1.5}
      className={cn(
        'transition-transform',
        burst && 'scale-125',
        'duration-[var(--wp-motion-snap-burst)]'
      )}
      aria-hidden="true"
    >
      {/* Simplified hand/snap icon */}
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10 3v4m4-4v4M6 7l1.5 1.5M18 7l-1.5 1.5M8 12c0-2.21 1.79-4 4-4s4 1.79 4 4v6a2 2 0 01-2 2H10a2 2 0 01-2-2v-6z"
      />
    </svg>
  );
}

function BurstParticles() {
  const particles = [
    { angle: 0,   delay: 0 },
    { angle: 72,  delay: 40 },
    { angle: 144, delay: 20 },
    { angle: 216, delay: 60 },
    { angle: 288, delay: 10 },
  ];

  return (
    <span className="absolute inset-0 pointer-events-none" aria-hidden="true">
      {particles.map(({ angle, delay }, i) => (
        <span
          key={i}
          className="absolute w-1 h-1 rounded-full bg-[var(--wp-accent)]"
          style={{
            top: '50%', left: '50%',
            transform: `rotate(${angle}deg) translate(0, -16px)`,
            animation: `burst 420ms cubic-bezier(.34,1.56,.64,1) ${delay}ms forwards`,
            opacity: 0,
          }}
        />
      ))}
      <style>{`
        @keyframes burst {
          0%   { opacity: 1; transform: rotate(var(--angle, 0deg)) translate(0, 0); }
          100% { opacity: 0; transform: rotate(var(--angle, 0deg)) translate(0, -20px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .burst-particle { display: none; }
        }
      `}</style>
    </span>
  );
}
