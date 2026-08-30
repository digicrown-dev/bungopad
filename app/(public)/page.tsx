import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, PenLine, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'BungoPad — Home for African Writers',
  description: 'Discover, read, and publish stories that matter. The home for African writers and readers.',
};

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-[var(--wp-bg)] flex flex-col">
      {/* Minimal header for public page */}
      <header className="h-14 border-b border-[var(--wp-border)] flex items-center px-6 justify-between">
        <span className="font-display font-black text-xl text-[var(--wp-text)] tracking-tight">bungopad</span>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-[var(--wp-text-secondary)] hover:text-[var(--wp-text)]">
            Sign in
          </Link>
          <Link
            href="/signup"
            className="text-sm bg-[var(--wp-accent)] text-[var(--wp-text-inverse)] px-4 py-2
                       rounded-[var(--wp-radius-md)] font-medium hover:bg-[var(--wp-accent-hover)]
                       transition-colors duration-[var(--wp-motion-quick)]"
          >
            Get started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center">
        <div className="max-w-2xl mx-auto">
          <h1 className="font-display font-black text-4xl md:text-6xl text-[var(--wp-text)] leading-[1.1] tracking-tight mb-6">
            Stories from the{' '}
            <span className="text-[var(--wp-accent)]">African imagination</span>
          </h1>
          <p className="text-lg text-[var(--wp-text-secondary)] mb-10 max-w-xl mx-auto leading-relaxed">
            Discover serialized fiction, articles, and gists from African writers.
            Read free. Support creators directly. Get paid in Naira.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/signup"
              className="bg-[var(--wp-accent)] text-[var(--wp-text-inverse)] px-8 py-4 rounded-[var(--wp-radius-md)]
                         font-bold text-lg hover:bg-[var(--wp-accent-hover)] transition-colors duration-[var(--wp-motion-quick)]"
            >
              Start reading free
            </Link>
            <Link
              href="/signup?intent=author"
              className="border border-[var(--wp-border)] text-[var(--wp-text)] px-8 py-4 rounded-[var(--wp-radius-md)]
                         font-bold text-lg hover:bg-[var(--wp-surface)] transition-colors duration-[var(--wp-motion-quick)]"
            >
              Start writing ✍️
            </Link>
          </div>
        </div>
      </section>

      {/* Three value props */}
      <section className="border-t border-[var(--wp-border)] py-16 px-6">
        <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-8">
          {[
            {
              icon: BookOpen,
              title: 'Read everything',
              body: 'Serialized fiction, long-form articles, and quick takes — all in one place, optimized for your phone.',
            },
            {
              icon: PenLine,
              title: 'Publish and earn',
              body: 'Write, publish, and get paid in Naira. Coin unlocks, ad revenue, and a Premium reading pool — all yours.',
            },
            {
              icon: ShieldCheck,
              title: 'Your work is stamped',
              body: 'Every chapter you publish gets a cryptographic timestamp. Proof of prior publication, yours forever.',
            },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex flex-col gap-3">
              <div className="w-10 h-10 rounded-[var(--wp-radius-md)] bg-[var(--wp-accent-subtle)] flex items-center justify-center">
                <Icon size={20} className="text-[var(--wp-accent)]" />
              </div>
              <h3 className="font-semibold text-[var(--wp-text)]">{title}</h3>
              <p className="text-sm text-[var(--wp-text-secondary)] leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--wp-border)] py-6 px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="text-sm text-[var(--wp-text-muted)]">
          © 2026 BungoPad. For African creators.
        </span>
        <div className="flex items-center gap-4 text-sm text-[var(--wp-text-muted)]">
          <Link href="/legal/terms" className="hover:text-[var(--wp-text)]">Terms</Link>
          <Link href="/legal/privacy" className="hover:text-[var(--wp-text)]">Privacy</Link>
          <Link href="/legal/content" className="hover:text-[var(--wp-text)]">Content Policy</Link>
        </div>
      </footer>
    </div>
  );
}
