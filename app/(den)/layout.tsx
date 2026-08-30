import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import {
  LayoutDashboard, BarChart2, BookMarked, PenLine,
  MessageSquare, Wallet, Shield, Lock
} from 'lucide-react';

const DEN_NAV = [
  { href: '/den',           icon: LayoutDashboard, label: 'Overview'   },
  { href: '/den/analytics', icon: BarChart2,        label: 'Analytics'  },
  { href: '/den/stories',   icon: BookMarked,       label: 'Stories'    },
  { href: '/den/comments',  icon: MessageSquare,    label: 'Comments'   },
  { href: '/den/earnings',  icon: Wallet,           label: 'Earnings'   },
  { href: '/den/vault',     icon: Shield,           label: 'Vault'      },
];

const DEN_STUB = { href: '/den/licensing', icon: Lock, label: 'Licensing', disabled: true };

export default async function DenLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login?redirectTo=/den');

  return (
    <div className="min-h-dvh bg-[var(--wp-bg)] flex">
      {/* Desktop left rail */}
      <aside className="hidden lg:flex flex-col w-52 border-r border-[var(--wp-border)] bg-[var(--wp-surface)] sticky top-0 h-dvh overflow-y-auto flex-shrink-0">
        {/* Back to reader */}
        <Link
          href="/dashboard"
          className="flex items-center gap-2 px-4 h-14 border-b border-[var(--wp-border)] text-sm font-black text-[var(--wp-text)]"
        >
          ← bungopad
        </Link>

        <nav className="flex flex-col gap-0.5 p-2 flex-1">
          {DEN_NAV.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-[var(--wp-radius-md)] text-sm
                         text-[var(--wp-text-secondary)] hover:text-[var(--wp-text)] hover:bg-[var(--wp-surface-raised)]
                         transition-colors duration-[var(--wp-motion-quick)]"
            >
              <Icon size={16} strokeWidth={1.5} />
              {label}
            </Link>
          ))}

          {/* Phase 4 stub */}
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-[var(--wp-radius-md)] text-sm
                          text-[var(--wp-text-muted)] cursor-not-allowed opacity-50 mt-auto">
            <DEN_STUB.icon size={16} strokeWidth={1.5} />
            {DEN_STUB.label}
            <span className="ml-auto text-[10px] bg-[var(--wp-surface-raised)] px-1.5 py-0.5 rounded">Soon</span>
          </div>
        </nav>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile nav */}
        <div className="lg:hidden overflow-x-auto border-b border-[var(--wp-border)] bg-[var(--wp-surface)]">
          <div className="flex px-4 gap-1 py-2 min-w-max">
            <Link href="/dashboard" className="flex items-center gap-1 px-3 py-1.5 text-xs text-[var(--wp-accent)] font-medium mr-2">
              ← Reader
            </Link>
            {DEN_NAV.map(({ href, icon: Icon, label }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--wp-radius-md)] text-xs
                           text-[var(--wp-text-secondary)] hover:text-[var(--wp-text)] hover:bg-[var(--wp-surface-raised)]
                           whitespace-nowrap transition-colors"
              >
                <Icon size={13} strokeWidth={1.5} />
                {label}
              </Link>
            ))}
          </div>
        </div>

        <main className="flex-1 p-6 max-w-[var(--wp-container-den)]">
          {children}
        </main>
      </div>
    </div>
  );
}
