'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: identifier,
      password,
    });

    if (authError) {
      setError('Invalid credentials — check your email and password.');
      setLoading(false);
      return;
    }

    router.push('/dashboard');
    router.refresh();
  }

  return (
    <div className="min-h-dvh bg-[var(--wp-bg)] flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-[var(--wp-container-form)]">
        {/* Logo */}
        <Link href="/" className="block font-display font-black text-2xl text-[var(--wp-text)] mb-8 text-center">
          bungopad
        </Link>

        <div className="bg-[var(--wp-surface)] border border-[var(--wp-border)] rounded-[var(--wp-radius-xl)] p-8">
          <h1 className="font-display font-black text-2xl text-[var(--wp-text)] mb-1">Welcome back</h1>
          <p className="text-sm text-[var(--wp-text-muted)] mb-6">Sign in to continue reading</p>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div>
              <label htmlFor="identifier" className="block text-sm font-medium text-[var(--wp-text)] mb-1.5">
                Email or phone
              </label>
              <input
                id="identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                required
                className="w-full bg-[var(--wp-surface-sunken)] border border-[var(--wp-border)] rounded-[var(--wp-radius-md)]
                           px-3 py-2.5 text-sm text-[var(--wp-text)] placeholder:text-[var(--wp-text-muted)]
                           focus:outline-none focus:ring-2 focus:ring-[var(--wp-focus)] focus:border-transparent"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="text-sm font-medium text-[var(--wp-text)]">Password</label>
                <Link href="/reset" className="text-xs text-[var(--wp-accent)] hover:underline">Forgot password?</Link>
              </div>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="w-full bg-[var(--wp-surface-sunken)] border border-[var(--wp-border)] rounded-[var(--wp-radius-md)]
                           px-3 py-2.5 text-sm text-[var(--wp-text)] placeholder:text-[var(--wp-text-muted)]
                           focus:outline-none focus:ring-2 focus:ring-[var(--wp-focus)] focus:border-transparent"
                placeholder="••••••••"
              />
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
              {loading ? 'Signing in…' : 'Continue reading'}
            </button>
          </form>

          <p className="text-sm text-center text-[var(--wp-text-muted)] mt-6">
            New to BungoPad?{' '}
            <Link href="/signup" className="text-[var(--wp-accent)] hover:underline font-medium">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
