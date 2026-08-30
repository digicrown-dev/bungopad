'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { generateSlug } from '@/lib/utils';

export default function SignupPage() {
  const router = useRouter();
  const params = useSearchParams();
  const intent = params.get('intent'); // 'author' to pre-select

  const [displayName, setDisplayName] = useState('');
  const [handle, setHandle] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function onNameChange(v: string) {
    setDisplayName(v);
    if (!handle || handle === generateSlug(displayName)) {
      setHandle(generateSlug(v).slice(0, 20));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName, handle },
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push('/onboarding');
  }

  return (
    <div className="min-h-dvh bg-[var(--wp-bg)] flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-[var(--wp-container-form)]">
        <Link href="/" className="block font-display font-black text-2xl text-[var(--wp-text)] mb-8 text-center">
          bungopad
        </Link>

        <div className="bg-[var(--wp-surface)] border border-[var(--wp-border)] rounded-[var(--wp-radius-xl)] p-8">
          <h1 className="font-display font-black text-2xl text-[var(--wp-text)] mb-1">
            {intent === 'author' ? 'Start writing' : 'Join BungoPad'}
          </h1>
          <p className="text-sm text-[var(--wp-text-muted)] mb-6">Free forever. No credit card needed.</p>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div>
              <label htmlFor="displayName" className="block text-sm font-medium text-[var(--wp-text)] mb-1.5">
                Display name
              </label>
              <input
                id="displayName"
                type="text"
                autoComplete="name"
                value={displayName}
                onChange={e => onNameChange(e.target.value)}
                required
                maxLength={50}
                className="w-full bg-[var(--wp-surface-sunken)] border border-[var(--wp-border)] rounded-[var(--wp-radius-md)]
                           px-3 py-2.5 text-sm text-[var(--wp-text)] placeholder:text-[var(--wp-text-muted)]
                           focus:outline-none focus:ring-2 focus:ring-[var(--wp-focus)] focus:border-transparent"
                placeholder="Amara Okonjo"
              />
            </div>

            <div>
              <label htmlFor="handle" className="block text-sm font-medium text-[var(--wp-text)] mb-1.5">
                Handle
              </label>
              <div className="flex items-center gap-0 bg-[var(--wp-surface-sunken)] border border-[var(--wp-border)] rounded-[var(--wp-radius-md)] focus-within:ring-2 focus-within:ring-[var(--wp-focus)] focus-within:border-transparent overflow-hidden">
                <span className="pl-3 pr-1 text-sm text-[var(--wp-text-muted)]">@</span>
                <input
                  id="handle"
                  type="text"
                  autoComplete="username"
                  value={handle}
                  onChange={e => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20))}
                  required
                  minLength={3}
                  maxLength={20}
                  className="flex-1 bg-transparent py-2.5 pr-3 text-sm text-[var(--wp-text)] focus:outline-none"
                  placeholder="amaraokonjo"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[var(--wp-text)] mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full bg-[var(--wp-surface-sunken)] border border-[var(--wp-border)] rounded-[var(--wp-radius-md)]
                           px-3 py-2.5 text-sm text-[var(--wp-text)] placeholder:text-[var(--wp-text-muted)]
                           focus:outline-none focus:ring-2 focus:ring-[var(--wp-focus)] focus:border-transparent"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[var(--wp-text)] mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength={8}
                className="w-full bg-[var(--wp-surface-sunken)] border border-[var(--wp-border)] rounded-[var(--wp-radius-md)]
                           px-3 py-2.5 text-sm text-[var(--wp-text)] placeholder:text-[var(--wp-text-muted)]
                           focus:outline-none focus:ring-2 focus:ring-[var(--wp-focus)] focus:border-transparent"
                placeholder="At least 8 characters"
              />
              {/* Strength meter */}
              <div className="flex gap-1 mt-1.5">
                {[1,2,3,4].map(i => (
                  <div key={i} className={`h-0.5 flex-1 rounded-full transition-colors duration-[var(--wp-motion-quick)] ${
                    password.length >= i * 3
                      ? i <= 2 ? 'bg-[var(--wp-amber-500)]' : 'bg-[var(--wp-accent)]'
                      : 'bg-[var(--wp-border)]'
                  }`} />
                ))}
              </div>
            </div>

            {error && (
              <p className="text-sm text-[var(--wp-danger)]" role="alert">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[var(--wp-accent)] text-[var(--wp-text-inverse)] py-3 rounded-[var(--wp-radius-md)]
                         font-bold hover:bg-[var(--wp-accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed
                         transition-colors duration-[var(--wp-motion-quick)] mt-2"
            >
              {loading ? 'Creating account…' : 'Create account'}
            </button>

            <p className="text-xs text-center text-[var(--wp-text-muted)]">
              By creating an account you agree to our{' '}
              <Link href="/legal/terms" className="underline">Terms</Link> and{' '}
              <Link href="/legal/privacy" className="underline">Privacy Policy</Link>.
            </p>
          </form>

          <p className="text-sm text-center text-[var(--wp-text-muted)] mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-[var(--wp-accent)] hover:underline font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
