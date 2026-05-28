'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ROLE_CONFIG } from '@/lib/constants';
import { setDemoRole } from '@/lib/demo-store';
import type { UserRole } from '@/lib/types';
import Link from 'next/link';

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/map';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!email || !password) {
      setError('Demo 登入仍需要填寫 Email 和密碼欄位');
      setLoading(false);
      return;
    }

    setDemoRole(role, {
      email,
      name: ROLE_CONFIG[role].label === '職人' ? '陳木匠' : `Demo ${ROLE_CONFIG[role].label}`,
    });

    setTimeout(() => {
      router.push(redirect);
      router.refresh();
    }, 250);
  };

  return (
    <div className="min-h-screen flex items-center justify-center hero-dark px-4">
      {/* Ambient orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute rounded-full"
          style={{
            top: '20%',
            left: '30%',
            width: '400px',
            height: '400px',
            background: 'radial-gradient(circle, rgba(41,121,232,0.1) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            bottom: '20%',
            right: '20%',
            width: '350px',
            height: '350px',
            background: 'radial-gradient(circle, rgba(185,135,45,0.08) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
      </div>

      <div className="w-full max-w-md relative z-10 animate-scale-in">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-5">
            <div
              className="h-12 w-12 text-base rounded-[14px] grid place-items-center font-extrabold"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'white',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
              }}
            >
              P
            </div>
            <span className="text-3xl font-semibold tracking-tight text-white">
              Pathly
            </span>
          </Link>
          <p style={{ color: 'rgba(255,255,255,0.4)' }}>Demo 登入，不需要真實帳號</p>
        </div>

        <div
          className="p-8 rounded-2xl"
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(40px)',
          }}
        >
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold mb-3" style={{ color: 'rgba(255,255,255,0.7)' }}>
                Demo 身份
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {(Object.entries(ROLE_CONFIG) as [UserRole, typeof ROLE_CONFIG[UserRole]][]).map(([key, config]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRole(key)}
                    className={`rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all duration-250 ${
                      role === key
                        ? 'border-white/25 bg-white/10 text-white'
                        : 'border-white/[0.06] bg-white/[0.03] text-white/45 hover:bg-white/[0.06] hover:border-white/[0.1]'
                    }`}
                  >
                    <span
                      className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-md text-[0.68rem] font-bold"
                      style={{
                        background: role === key ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.06)',
                        color: role === key ? 'white' : 'rgba(255,255,255,0.5)',
                      }}
                    >
                      {config.icon}
                    </span>
                    {config.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: 'rgba(255,255,255,0.7)' }}>
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field !bg-white/[0.06] !border-white/[0.08] !text-white placeholder:!text-white/25 focus:!border-white/25 focus:!shadow-[0_0_0_4px_rgba(255,255,255,0.04)]"
                placeholder="demo@pathly.local"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: 'rgba(255,255,255,0.7)' }}>
                密碼
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field !bg-white/[0.06] !border-white/[0.08] !text-white placeholder:!text-white/25 focus:!border-white/25 focus:!shadow-[0_0_0_4px_rgba(255,255,255,0.04)]"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="text-sm text-danger-400 bg-danger-400/10 px-4 py-2.5 rounded-xl">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full font-semibold text-dark-900 bg-white hover:bg-white/90 transition-all duration-300 disabled:opacity-40 shadow-[0_4px_20px_rgba(255,255,255,0.15)]"
            >
              {loading ? '登入中...' : '登入'}
            </button>
          </form>

          <div className="mt-7 text-center">
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>
              還沒有帳號？{' '}
              <Link href="/auth/register" className="font-semibold transition-colors hover:text-white/70" style={{ color: 'rgba(255,255,255,0.55)' }}>
                註冊
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link href="/map" className="text-sm transition-colors hover:text-white/45" style={{ color: 'rgba(255,255,255,0.25)' }}>
            先逛逛地圖
          </Link>
        </div>
      </div>
    </div>
  );
}

function LoginFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center hero-dark px-4">
      <div className="text-center relative z-10">
        <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-white/60" />
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>載入 Demo 登入...</p>
      </div>
    </div>
  );
}
