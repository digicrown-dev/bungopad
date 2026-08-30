import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { Search } from 'lucide-react';
import { StoryCard } from '@/components/reader/StoryCard';
import type { StorySummary } from '@/lib/types';

export const metadata: Metadata = { title: 'Search' };

interface Props { searchParams: Promise<{ q?: string; tag?: string }> }

export default async function SearchPage({ searchParams }: Props) {
  const { q, tag } = await searchParams;
  const query = q?.trim() ?? '';

  let results: StorySummary[] = [];
  if (query.length >= 2 || tag) {
    const supabase = await createClient();
    const sb = supabase
      .from('stories')
      .select('id, slug, title, cover_url, views, snaps, story_type, genres, status, profiles!stories_author_id_fkey(id, handle, display_name, avatar_url, verified)')
      .neq('status', 'draft')
      .limit(40);

    if (query) {
      sb.ilike('title', `%${query}%`);
    } else if (tag) {
      sb.contains('tags', [tag]);
    }

    const { data } = await sb;
    results = (data ?? []).map((s: Record<string, unknown>) => ({
      id: s.id as string,
      slug: s.slug as string,
      title: s.title as string,
      coverUrl: s.cover_url as string | null,
      coverPlaceholderTint: '',
      author: s.profiles as StorySummary['author'],
      views: s.views as number,
      snaps: s.snaps as number,
      partCount: 0,
      seasonCount: 0,
      status: s.status as StorySummary['status'],
      type: s.story_type as StorySummary['type'],
      genres: s.genres as string[],
      estimatedMinutes: 0,
      isLocked: false,
    }));
  }

  return (
    <div className="max-w-[var(--wp-container-app)] mx-auto px-4 py-6">
      {/* Search input */}
      <div className="relative mb-6">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--wp-text-muted)]" />
        <form>
          <input
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Search by title, author, or tag…"
            autoFocus
            className="w-full bg-[var(--wp-surface)] border border-[var(--wp-border)] rounded-[var(--wp-radius-md)]
                       pl-10 pr-4 py-3 text-[var(--wp-text)] placeholder:text-[var(--wp-text-muted)]
                       focus:outline-none focus:ring-2 focus:ring-[var(--wp-focus)] focus:border-transparent"
          />
        </form>
      </div>

      {tag && <p className="text-sm text-[var(--wp-text-muted)] mb-4">Stories tagged: <strong className="text-[var(--wp-text)]">{tag}</strong></p>}

      {results.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {results.map(story => (
            <StoryCard key={story.id} story={story} size="md" showAuthor />
          ))}
        </div>
      ) : query.length >= 2 || tag ? (
        <div className="text-center py-16">
          <p className="text-[var(--wp-text-muted)] mb-2">No stories found for &ldquo;{query || tag}&rdquo;</p>
          <p className="text-sm text-[var(--wp-text-muted)]">Try a different search term or browse by category.</p>
          <a href="/browse/all" className="text-sm text-[var(--wp-accent)] hover:underline mt-3 block">Browse all stories →</a>
        </div>
      ) : (
        <div className="text-center py-16 text-[var(--wp-text-muted)]">
          <Search size={48} className="mx-auto mb-4 opacity-20" />
          <p>Search for stories, authors, or tags</p>
        </div>
      )}
    </div>
  );
}
