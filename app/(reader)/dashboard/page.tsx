import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { RailSection } from '@/components/reader/RailSection';
import { AdSlot } from '@/components/ads/AdSlot';
import type { StorySummary } from '@/lib/types';

export const metadata: Metadata = { title: 'Dashboard' };

// Mock data helper — replace with real Supabase queries
async function getDashboardData(userId?: string) {
  // In production: single aggregate API call to /api/dashboard
  return {
    continueReading:  [] as StorySummary[],
    forYou:           [] as StorySummary[],
    popular:          [] as StorySummary[],
    recent:           [] as StorySummary[],
    binge:            [] as StorySummary[],
    editorial:        [] as StorySummary[],
    categoryRails:    [] as { category: string; stories: StorySummary[] }[],
  };
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const data = await getDashboardData(user?.id);

  // Determine premium status for ad suppression
  let isPremium = false;
  if (user) {
    const { data: sub } = await supabase
      .from('subscriptions')
      .select('status')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();
    isPremium = !!sub;
  }

  const hasAnyContent =
    data.forYou.length > 0 ||
    data.popular.length > 0 ||
    data.recent.length > 0 ||
    data.editorial.length > 0;

  return (
    <div className="max-w-[var(--wp-container-app)] mx-auto py-6 flex flex-col gap-8">

      {/* Rail 1: Continue Reading — hidden when empty */}
      {data.continueReading.length > 0 && (
        <RailSection
          title="Continue reading"
          items={data.continueReading}
          viewAllHref="/library?tab=reading"
          cardSize="md"
        />
      )}

      {/* Rail 2: Top for You */}
      <RailSection
        title="Top books for you"
        items={data.forYou}
        viewAllHref="/browse/for-you"
        cardSize="md"
        emptyFallback={
          <RailSection
            title="Popular books"
            items={data.popular}
            viewAllHref="/browse/popular"
            cardSize="md"
          />
        }
      />

      {/* Rail 3: Popular */}
      <RailSection
        title="Popular books"
        items={data.popular}
        viewAllHref="/browse/popular"
        variant="ranked"
        cardSize="md"
      />

      {/* Rail 4: Recently Published */}
      <RailSection
        title="Recently published"
        items={data.recent}
        viewAllHref="/browse/new"
        cardSize="md"
      />

      {/* Ad slot — between rail 4 and 5 */}
      <div className="px-4">
        <AdSlot placement="dashboard-rail" isPremium={isPremium} />
      </div>

      {/* Rail 5: Books to Binge */}
      <RailSection
        title="Books to binge"
        subtitle="Completed stories — start and don't come up for air"
        items={data.binge}
        viewAllHref="/browse/binge"
        cardSize="md"
      />

      {/* Rail 6: Suggested by BungoPad */}
      <RailSection
        title="Suggested by BungoPad"
        subtitle="Picked by our editors this week"
        items={data.editorial}
        viewAllHref="/browse/editorial"
        cardSize="md"
      />

      {/* Category rails */}
      {data.categoryRails.map(({ category, stories }) =>
        stories.length >= 6 ? (
          <RailSection
            key={category}
            title={category}
            items={stories}
            viewAllHref={`/browse/${category.toLowerCase().replace(/\s+/g, '-')}`}
            cardSize="md"
          />
        ) : null
      )}

      {/* View all link row */}
      <div className="px-4">
        <a
          href="/browse/all"
          className="block text-center py-3 border border-[var(--wp-border)] rounded-[var(--wp-radius-lg)]
                     text-sm text-[var(--wp-text-secondary)] hover:text-[var(--wp-text)]
                     hover:bg-[var(--wp-surface)] transition-colors duration-[var(--wp-motion-quick)]"
        >
          View all stories →
        </a>
      </div>
    </div>
  );
}
