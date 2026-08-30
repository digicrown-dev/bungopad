import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatDistanceToNow, format, isAfter, subDays } from 'date-fns';

// ─── className helper ─────────────────────────────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Number formatting ────────────────────────────────────────────────────────
export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

// ─── Currency — always ₦, integer kobo ───────────────────────────────────────
export function formatNaira(kobo: number): string {
  const naira = Math.floor(kobo / 100);
  return `₦${naira.toLocaleString('en-NG')}`;
}

// ─── Time formatting ──────────────────────────────────────────────────────────
export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const sevenDaysAgo = subDays(new Date(), 7);
  if (isAfter(d, sevenDaysAgo)) {
    return formatDistanceToNow(d, { addSuffix: true });
  }
  return format(d, 'd MMM');
}

export function formatAbsoluteTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'd MMM yyyy, HH:mm');
}

// ─── Read time ────────────────────────────────────────────────────────────────
const WPM = 220;

export function estimateReadMinutes(wordCount: number): number {
  return Math.ceil(wordCount / WPM);
}

export function formatReadTime(minutes: number): string {
  if (minutes < 60) return `~${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `~${h}h ${m}m` : `~${h}h`;
}

// ─── Pagination ───────────────────────────────────────────────────────────────
/** Server-side page boundary algorithm per spec §3.1 */
export const TARGET_WORDS_PER_PAGE = 900;
export const MIN_WORDS_PER_PAGE = 400;
export const MAX_WORDS_PER_PAGE = 1400;

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

// ─── Paragraph IDs ────────────────────────────────────────────────────────────
const BASE32_CHARS = 'abcdefghijklmnopqrstuvwxyz234567';

export function generateParagraphId(): string {
  let result = 'p-';
  for (let i = 0; i < 8; i++) {
    result += BASE32_CHARS[Math.floor(Math.random() * BASE32_CHARS.length)];
  }
  return result;
}

// ─── Slug ─────────────────────────────────────────────────────────────────────
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    .slice(0, 80);
}

// ─── SHA-256 content hash ─────────────────────────────────────────────────────
export async function sha256(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ─── Cover placeholder tint ───────────────────────────────────────────────────
export function getPlaceholderTint(storyId: string): string {
  const tints = [
    'rgb(16 185 129 / 0.15)',  // emerald
    'rgb(139 92 246 / 0.15)',  // violet
    'rgb(59 130 246 / 0.15)',  // blue
    'rgb(245 158 11 / 0.15)',  // amber
    'rgb(244 63 94 / 0.15)',   // rose
    'rgb(14 165 233 / 0.15)',  // sky
  ];
  let hash = 0;
  for (const char of storyId) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return tints[hash % tints.length];
}
