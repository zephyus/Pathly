'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { isLiveMode } from '@/lib/app-mode';

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/map';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isLiveMode()) {
      router.push(`/demo-access?redirect=${encodeURIComponent(redirect)}`);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) throw signInError;
      router.push(redirect);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : '登入失敗，請稍後再試。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hero-dark flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-white/6 p-8 backdrop-blur-3xl">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-3 text-white">
            <div className="grid h-11 w-11 place-items-center rounded-2xl border border-white/12 bg-white/10 text-sm font-black">
              P
            </div>
            <span className="text-3xl font-semibold tracking-tight">Pathly</span>
          </Link>
          <p className="mt-4 text-sm text-white/45">
            {isLiveMode()
              ? '使用正式 Supabase 帳號登入'
              : '目前為 demo mode，會轉到 Demo Access'}
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-white/70">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input-field !border-white/12 !bg-white/8 !text-white placeholder:!text-white/25"
              placeholder="name@school.tw"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-white/70">密碼</label>
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input-field !border-white/12 !bg-white/8 !text-white placeholder:!text-white/25"
              placeholder="至少 8 碼"
            />
          </div>

          {error && (
            <p className="rounded-2xl bg-danger-400/10 px-4 py-3 text-sm text-danger-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-white px-5 py-3.5 text-sm font-semibold text-dark-900 disabled:opacity-40"
          >
            {loading ? '登入中...' : isLiveMode() ? '登入' : '前往 Demo Access'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-white/45">
          還沒有帳號？{' '}
          <Link href="/auth/register" className="text-white/70 underline underline-offset-4">
            註冊
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="hero-dark min-h-screen" />}>
      <LoginPageContent />
    </Suspense>
  );
}
