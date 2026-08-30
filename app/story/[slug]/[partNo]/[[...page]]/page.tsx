import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AdSlot } from '@/components/ads/AdSlot';
import { ReaderChrome } from '@/components/reader/ReaderChrome';
import { ContinueReadingButton } from '@/components/reader/ContinueReadingButton';
import { formatCount } from '@/lib/utils';
import { Eye, MessageCircle } from 'lucide-react';

interface Props {
  params: Promise<{ slug: string; partNo: string; page?: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, partNo } = await params;
  return {
    title: `Chapter ${partNo}`,
    robots: { index: true, follow: true },
  };
}

export default async function ReadingPage({ params }: Props) {
  const { slug, partNo, page: pageSegments } = await params;
  const pageNo = pageSegments?.[0] ? parseInt(pageSegments[0]) : 1;
  const partNum = parseInt(partNo);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch story + part + page content
  const { data: story } = await supabase
    .from('stories')
    .select('id, title, slug, profiles!stories_author_id_fkey(display_name, handle)')
    .eq('slug', slug)
    .single();

  if (!story) notFound();

  const { data: part } = await supabase
    .from('parts')
    .select('*')
    .eq('story_id', story.id)
    .eq('number', partNum)
    .eq('status', 'published')
    .single();

  if (!part) notFound();

  // Check if part is locked and user hasn't unlocked
  let isLocked = part.is_locked;
  if (isLocked && user) {
    const { data: unlock } = await supabase
      .from('unlocks')
      .select('id')
      .eq('user_id', user.id)
      .eq('part_id', part.id)
      .single();
    if (unlock) isLocked = false;
  }

  // Get page content
  const { data: pageData } = await supabase
    .from('pages')
    .select('*, paragraphs(*)')
    .eq('part_id', part.id)
    .eq('number', pageNo)
    .single();

  // Premium check
  let isPremium = false;
  if (user) {
    const { data: sub } = await supabase.from('subscriptions').select('status').eq('user_id', user.id).eq('status', 'active').single();
    isPremium = !!sub;
  }

  const totalPages = part.page_count ?? 1;
  const isLastPage = pageNo >= totalPages;

  return (
    <div className="min-h-dvh" style={{ background: 'var(--wp-read-bg)', color: 'var(--wp-read-text)' }}>

      {/* Reader chrome — auto-hides on scroll */}
      <ReaderChrome
        storyTitle={story.title}
        storySlug={slug}
        partId={part.id}
        isBookmarked={false}
      />

      {/* Reading content */}
      <article className="max-w-[var(--wp-container-read)] mx-auto px-4 pt-20 pb-8">

        {/* Chapter header */}
        <header className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--wp-accent)] mb-2">
            Chapter {partNum}{part.season_number ? ` · Season ${part.season_number}` : ''}
          </p>
          <h1 className="font-display font-black text-2xl md:text-3xl mb-1" style={{ color: 'var(--wp-read-text)' }}>
            {part.title}
          </h1>
          <p className="text-sm" style={{ color: 'var(--wp-read-muted)' }}>
            Page {pageNo} of {totalPages}
          </p>

          {/* Author insight — page 1 only */}
          {pageNo === 1 && part.insight && (
            <blockquote className="mt-4 pl-4 border-l-2 border-[var(--wp-accent)] italic text-sm"
                        style={{ color: 'var(--wp-read-muted)' }}>
              {part.insight}
            </blockquote>
          )}
        </header>

        {/* Locked gate */}
        {isLocked ? (
          <PaywallGate partId={part.id} unlockCost={part.unlock_cost} storySlug={slug} partNum={partNum} />
        ) : (
          <>
            {/* Page body */}
            <div className="reading-body prose-custom" style={{ fontSize: '1.25rem', lineHeight: 1.8 }}>
              {pageData?.paragraphs?.map((para: {
                id: string; kind: string; html?: string; items?: string[];
              }) => (
                <ParagraphBlock key={para.id} paragraph={para} />
              )) ?? (
                <p style={{ color: 'var(--wp-read-muted)' }}>Content not yet available.</p>
              )}
            </div>

            {/* Page footer stats */}
            <footer className="mt-10 pt-6 border-t" style={{ borderColor: 'var(--wp-border)' }}>
              <div className="flex items-center gap-4 text-sm mb-4" style={{ color: 'var(--wp-read-muted)' }}>
                <span className="flex items-center gap-1">
                  <Eye size={14} />{formatCount(pageData?.views ?? 0)} views
                </span>
                <span className="flex items-center gap-1">
                  <MessageCircle size={14} />{formatCount(pageData?.comment_count ?? 0)} comments
                </span>
              </div>

              {/* Continue reading button */}
              <ContinueReadingButton
                storySlug={slug}
                partNum={partNum}
                pageNo={pageNo}
                totalPages={totalPages}
                nextPartLocked={false}
                nextPartTitle=""
                nextPartCost={0}
                isLastPublishedPart={false}
              />

              {/* Ad slot — chapter end, below continue button */}
              <div className="mt-4">
                <AdSlot placement="chapter-end" isPremium={isPremium} />
              </div>

              {/* End of part extras */}
              {isLastPage && (
                <div className="mt-8 pt-8 border-t" style={{ borderColor: 'var(--wp-border)' }}>
                  <h3 className="font-semibold mb-4">Other stories you may like</h3>
                  <p style={{ color: 'var(--wp-read-muted)' }} className="text-sm">Recommendations loading…</p>
                </div>
              )}
            </footer>
          </>
        )}
      </article>
    </div>
  );
}

// ─── Paragraph Block ──────────────────────────────────────────────────────────
function ParagraphBlock({ paragraph }: { paragraph: { id: string; kind: string; html?: string; items?: string[] } }) {
  if (paragraph.kind === 'scene_break') {
    return (
      <div id={paragraph.id} className="text-center py-6 text-lg tracking-[0.5em]"
           style={{ color: 'var(--wp-read-muted)' }}>
        * * *
      </div>
    );
  }

  if (paragraph.kind === 'quote') {
    return (
      <blockquote
        id={paragraph.id}
        className="border-l-2 pl-4 py-1 italic my-4"
        style={{ borderColor: 'var(--wp-accent)', color: 'var(--wp-read-muted)' }}
        dangerouslySetInnerHTML={{ __html: paragraph.html ?? '' }}
      />
    );
  }

  if (paragraph.kind === 'heading2') {
    return (
      <h2 id={paragraph.id} className="font-bold text-xl mt-8 mb-2"
          dangerouslySetInnerHTML={{ __html: paragraph.html ?? '' }} />
    );
  }

  if (paragraph.kind === 'list') {
    return (
      <ul id={paragraph.id} className="list-disc list-inside space-y-1 my-4">
        {paragraph.items?.map((item, i) => <li key={i} dangerouslySetInnerHTML={{ __html: item }} />)}
      </ul>
    );
  }

  return (
    <p
      id={paragraph.id}
      className="mb-[1.15em]"
      dangerouslySetInnerHTML={{ __html: paragraph.html ?? '' }}
    />
  );
}

// ─── Paywall Gate ─────────────────────────────────────────────────────────────
function PaywallGate({ partId, unlockCost, storySlug, partNum }: {
  partId: string; unlockCost: number; storySlug: string; partNum: number;
}) {
  return (
    <div className="text-center py-16 flex flex-col items-center gap-4">
      {/* Fade mask over last paragraph */}
      <div className="absolute inset-x-0 pointer-events-none"
           style={{ height: 120, background: 'linear-gradient(to bottom, transparent, var(--wp-read-bg))' }} />

      <div className="text-4xl">🔒</div>
      <h2 className="font-bold text-xl">This chapter is locked</h2>
      <p style={{ color: 'var(--wp-read-muted)' }} className="text-sm">
        Unlock for <span className="text-[var(--wp-coin)] font-bold">⟡ {unlockCost}</span> coins
      </p>
      <a
        href={`/wallet?unlock=${partId}&return=/story/${storySlug}/${partNum}`}
        className="bg-[var(--wp-accent)] text-[var(--wp-text-inverse)] px-6 py-3 rounded-[var(--wp-radius-md)]
                   font-bold hover:bg-[var(--wp-accent-hover)] transition-colors"
      >
        Unlock chapter · ⟡ {unlockCost}
      </a>
      <p className="text-xs" style={{ color: 'var(--wp-read-muted)' }}>
        Or get <a href="/premium" className="underline text-[var(--wp-accent)]">Premium</a> for ad-free reading (unlocks sold separately)
      </p>
    </div>
  );
}
