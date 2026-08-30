import Link from 'next/link';
import { Home, Search, BookOpen, User, Zap } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { NotificationBell } from '@/components/reader/NotificationBell';

const NAV_ITEMS = [
  { href: '/dashboard', icon: Home,     label: 'Dashboard' },
  { href: '/feed',      icon: Zap,      label: 'Feed'      },
  { href: '/search',    icon: Search,   label: 'Search'    },
  { href: '/library',   icon: BookOpen, label: 'Library'   },
  { href: '/me',        icon: User,     label: 'Me'        },
];

export default async function ReaderLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let unreadCount = 0;
  let isAuthor = false;
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_author, unread_notifications')
      .eq('id', user.id)
      .single();
    if (profile) {
      unreadCount = profile.unread_notifications ?? 0;
      isAuthor = profile.is_author ?? false;
    }
  }

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--wp-bg)]">
      {/* Desktop top navigation */}
      <header className="hidden md:flex h-14 border-b border-[var(--wp-border)] bg-[var(--wp-surface)] sticky top-0 z-40">
        <div className="max-w-[var(--wp-container-app)] mx-auto w-full flex items-center gap-6 px-6">
          {/* Wordmark */}
          <Link href="/dashboard" className="font-display font-black text-xl text-[var(--wp-text)] tracking-tight">
            bungopad
          </Link>

          {/* Nav links */}
          <nav className="flex items-center gap-1 flex-1">
            {NAV_ITEMS.slice(0, 3).map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="px-3 py-1.5 rounded-[var(--wp-radius-md)] text-sm text-[var(--wp-text-secondary)]
                           hover:text-[var(--wp-text)] hover:bg-[var(--wp-surface-raised)]
                           transition-colors duration-[var(--wp-motion-quick)]"
              >
                {label}
              </Link>
            ))}
            <Link
              href="/browse/all"
              className="px-3 py-1.5 rounded-[var(--wp-radius-md)] text-sm text-[var(--wp-text-secondary)]
                         hover:text-[var(--wp-text)] hover:bg-[var(--wp-surface-raised)]
                         transition-colors duration-[var(--wp-motion-quick)]"
            >
              Browse
            </Link>
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isAuthor && (
              <Link
                href="/den"
                className="text-sm text-[var(--wp-accent)] font-medium hover:underline"
              >
                ✍️ Den
              </Link>
            )}
            {user ? (
              <>
                <NotificationBell count={unreadCount} />
                <Link href="/me">
                  <div className="w-8 h-8 rounded-full bg-[var(--wp-accent-subtle)] border border-[var(--wp-accent)]/30
                                  flex items-center justify-center text-sm font-bold text-[var(--wp-accent)]">
                    {user.email?.[0]?.toUpperCase() ?? 'U'}
                  </div>
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="text-sm text-[var(--wp-text-secondary)] hover:text-[var(--wp-text)]"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="text-sm bg-[var(--wp-accent)] text-[var(--wp-text-inverse)] px-3 py-1.5
                             rounded-[var(--wp-radius-md)] font-medium hover:bg-[var(--wp-accent-hover)]
                             transition-colors duration-[var(--wp-motion-quick)]"
                >
                  Start reading
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile top bar */}
      <header className="flex md:hidden h-12 border-b border-[var(--wp-border)] bg-[var(--wp-surface)] sticky top-0 z-40 px-4 items-center justify-between">
        <Link href="/dashboard" className="font-display font-black text-lg text-[var(--wp-text)]">
          bungopad
        </Link>
        <div className="flex items-center gap-2">
          {user && <NotificationBell count={unreadCount} />}
          {user ? (
            <Link href="/me">
              <div className="w-7 h-7 rounded-full bg-[var(--wp-accent-subtle)] border border-[var(--wp-accent)]/30
                              flex items-center justify-center text-xs font-bold text-[var(--wp-accent)]">
                {user.email?.[0]?.toUpperCase() ?? 'U'}
              </div>
            </Link>
          ) : (
            <Link href="/login" className="text-sm text-[var(--wp-accent)] font-medium">Sign in</Link>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 pb-20 md:pb-0">
        {children}
      </main>

      {/* Mobile bottom tab bar */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--wp-surface)] border-t border-[var(--wp-border)]"
        aria-label="Main navigation"
      >
        <div className="flex h-16">
          {NAV_ITEMS.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className="flex-1 flex flex-col items-center justify-center gap-0.5
                         text-[var(--wp-text-muted)] hover:text-[var(--wp-text)]
                         transition-colors duration-[var(--wp-motion-quick)]"
              style={{ minHeight: 44 }}
              aria-label={label}
            >
              <Icon size={22} strokeWidth={1.5} />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
