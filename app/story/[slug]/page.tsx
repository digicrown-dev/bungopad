import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AdSlot } from '@/components/ads/AdSlot';
import { formatCount, formatReadTime, getPlaceholderTint } from '@/lib/utils';
import { BookOpen, Clock, Eye, Bookmark, Share2 } from 'lucide-react';

interface Props { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  // In production: fetch story from Supabase
  return {
    title: slug.replace(/-/g, ' '),
    description: 'Read this story on BungoPad',
  };
}

export default async function StoryPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch story — in production replace with real query
  const { data: story } = await supabase
    .from('stories')
    .select(`
      *,
      profiles!stories_author_id_fkey(id, handle, display_name, avatar_url, verified),
      parts(id, number, title, word_count, status, is_locked, unlock_cost, views, snaps, comment_count)
    `)
    .eq('slug', slug)
    .eq('status', 'published')
    .single();

  if (!story) notFound();

  // Premium check for ad suppression
  let isPremium = false;
  if (user) {
    const { data: sub } = await supabase.from('subscriptions').select('status').eq('user_id', user.id).eq('status', 'active').single();
    isPremium = !!sub;
  }

  const publishedParts = (story.parts ?? []).filter((p: { status: string }) => p.status === 'published');
  const totalWords = publishedParts.reduce((sum: number, p: { word_count: number }) => sum + (p.word_count ?? 0), 0);
  const totalMinutes = Math.ceil(totalWords / 220);

  return (
    <div className="max-w-[var(--wp-container-app)] mx-auto px-4 py-6">
      <div className="md:grid md:grid-cols-[320px_1fr] md:gap-10">

        {/* LEFT — cover + actions (sticky desktop) */}
        <div className="md:sticky md:top-20 md:self-start flex flex-col gap-4 mb-6 md:mb-0">
          {/* Cover */}
          <div
            className="relative w-full max-w-[200px] mx-auto md:max-w-full rounded-[var(--wp-radius-lg)] overflow-hidden"
            style={{ aspectRatio: '1/1.414', background: getPlaceholderTint(story.id) }}
          >
            {story.cover_url ? (
              <Image src={story.cover_url} alt="" fill className="object-cover" priority />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center p-4">
                <span className="font-display font-black text-2xl text-center text-[var(--wp-text)] leading-tight">
                  {story.title}
                </span>
              </div>
            )}
          </div>

          {/* Primary CTA */}
          <Link
            href={`/story/${slug}/1/1`}
            className="w-full bg-[var(--wp-accent)] text-[var(--wp-text-inverse)] py-3 px-6
                       rounded-[var(--wp-radius-md)] font-bold text-center hover:bg-[var(--wp-accent-hover)]
                       transition-colors duration-[var(--wp-motion-quick)]"
          >
            <BookOpen size={16} className="inline mr-2" />
            Start reading
          </Link>

          {/* Secondary actions */}
          <div className="flex gap-2">
            <button className="flex-1 flex items-center justify-center gap-1.5 py-2 border border-[var(--wp-border)]
                               rounded-[var(--wp-radius-md)] text-sm text-[var(--wp-text-secondary)]
                               hover:bg-[var(--wp-surface)] transition-colors">
              <Bookmark size={15} /> Save for later
            </button>
            <button className="flex items-center justify-center gap-1.5 px-3 py-2 border border-[var(--wp-border)]
                               rounded-[var(--wp-radius-md)] text-sm text-[var(--wp-text-secondary)]
                               hover:bg-[var(--wp-surface)] transition-colors">
              <Share2 size={15} />
            </button>
          </div>

          {/* Stats */}
          <div className="flex gap-4 text-sm text-[var(--wp-text-secondary)]">
            <span className="flex items-center gap-1"><Eye size={14} />{formatCount(story.views ?? 0)}</span>
            <span className="flex items-center gap-1"><Clock size={14} />{formatReadTime(totalMinutes)}</span>
          </div>
        </div>

        {/* RIGHT — metadata + chapter list */}
        <div className="flex flex-col gap-6">
          {/* Title + author */}
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--wp-accent)] mb-2 block">
              {story.story_type} · {story.genre}
            </span>
            <h1 className="font-display font-black text-3xl md:text-4xl text-[var(--wp-text)] leading-tight mb-3">
              {story.title}
            </h1>
            <Link href={`/u/${story.profiles?.handle}`} className="flex items-center gap-2 group w-fit">
              <div className="w-8 h-8 rounded-full bg-[var(--wp-accent-subtle)] flex items-center justify-center text-sm font-bold text-[var(--wp-accent)]">
                {story.profiles?.display_name?.[0]}
              </div>
              <span className="text-sm text-[var(--wp-text-secondary)] group-hover:text-[var(--wp-text)] transition-colors">
                {story.profiles?.display_name}
              </span>
            </Link>
          </div>

          {/* Description */}
          <p className="text-[var(--wp-text-secondary)] leading-relaxed">{story.description}</p>

          {/* Tags */}
          {story.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {story.tags.map((tag: string) => (
                <Link
                  key={tag}
                  href={`/search?tag=${encodeURIComponent(tag)}`}
                  className="text-xs px-2.5 py-1 rounded-[var(--wp-radius-full)] bg-[var(--wp-surface-raised)]
                             text-[var(--wp-text-secondary)] border border-[var(--wp-border)]
                             hover:border-[var(--wp-accent)]/40 hover:text-[var(--wp-text)] transition-colors"
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}

          {/* Chapter list */}
          <div>
            <h2 className="font-semibold text-[var(--wp-text)] mb-3">
              {publishedParts.length} chapter{publishedParts.length !== 1 ? 's' : ''}
            </h2>
            <div className="flex flex-col divide-y divide-[var(--wp-border)]">
              {publishedParts.map((part: {
                id: string; number: number; title: string; word_count: number;
                is_locked: boolean; unlock_cost: number; views: number;
              }) => (
                <Link
                  key={part.id}
                  href={`/story/${slug}/${part.number}/1`}
                  className="flex items-center gap-3 py-3 hover:bg-[var(--wp-surface)] -mx-4 px-4
                             transition-colors duration-[var(--wp-motion-quick)] group"
                >
                  <span className="text-sm text-[var(--wp-text-muted)] w-6 flex-shrink-0">{part.number}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[var(--wp-text)] truncate">{part.title}</p>
                    <p className="text-xs text-[var(--wp-text-muted)]">
                      {formatReadTime(Math.ceil((part.word_count ?? 0) / 220))} · {formatCount(part.views ?? 0)} reads
                    </p>
                  </div>
                  {part.is_locked && (
                    <span className="text-xs text-[var(--wp-coin)] bg-[var(--wp-coin-subtle)] px-2 py-0.5 rounded-[var(--wp-radius-sm)] flex-shrink-0">
                      ⟡ {part.unlock_cost}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>

          {/* Ad slot — below chapter list */}
          <AdSlot placement="story-detail" isPremium={isPremium} />

          {/* Recommendations placeholder */}
          <div>
            <h2 className="font-semibold text-[var(--wp-text)] mb-3">Books you may like</h2>
            <p className="text-sm text-[var(--wp-text-muted)]">Recommendations coming soon.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
