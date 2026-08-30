import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import '@/styles/globals.css';
import { Toaster } from 'react-hot-toast';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: { default: 'BungoPad', template: '%s | BungoPad' },
  description: 'The home for African writers and readers. Discover, read, and publish stories that matter.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'https://bungopad.com'),
  openGraph: {
    type: 'website',
    siteName: 'BungoPad',
    locale: 'en_NG',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#080D18',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch user preferences for theme — server-side to prevent flash
  let appTheme = 'dark';
  let accent = 'emerald';

  if (user) {
    const { data: prefs } = await supabase
      .from('user_preferences')
      .select('app_theme, accent')
      .eq('user_id', user.id)
      .single();
    if (prefs) {
      appTheme = prefs.app_theme ?? 'dark';
      accent = prefs.accent ?? 'emerald';
    }
  }

  const isPremium = user ? await checkPremium(supabase, user.id) : false;

  return (
    <html
      lang="en"
      data-theme={appTheme}
      data-accent={accent}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;800&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        {/* AdSense — only for non-premium users */}
        {!isPremium && process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID}`}
            crossOrigin="anonymous"
            strategy="lazyOnload"
          />
        )}
      </head>
      <body>
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              background: 'var(--wp-surface-raised)',
              color: 'var(--wp-text)',
              border: '1px solid var(--wp-border)',
              borderRadius: 'var(--wp-radius-lg)',
            },
          }}
        />
      </body>
    </html>
  );
}

async function checkPremium(supabase: Awaited<ReturnType<typeof createClient>>, userId: string): Promise<boolean> {
  const { data } = await supabase
    .from('subscriptions')
    .select('status, current_period_end')
    .eq('user_id', userId)
    .eq('status', 'active')
    .single();
  if (!data) return false;
  return new Date(data.current_period_end) > new Date();
}
