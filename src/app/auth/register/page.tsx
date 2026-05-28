'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { isLiveMode } from '@/lib/app-mode';
import { ROLE_CONFIG } from '@/lib/constants';
import type { UserRole } from '@/lib/types';

const liveRoles: UserRole[] = ['teacher', 'parent', 'artisan', 'school_admin'];

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>('teacher');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isLiveMode()) {
      router.push('/demo-access');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const supabase = createClient();
      const { error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            name: name.trim(),
            role,
          },
        },
      });
      if (signUpError) throw signUpError;
      router.push('/auth/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : '註冊失敗，請稍後再試。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hero-dark flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl rounded-[28px] border border-white/10 bg-white/6 p-8 backdrop-blur-3xl">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-3 text-white">
            <div className="grid h-11 w-11 place-items-center rounded-2xl border border-white/12 bg-white/10 text-sm font-black">
              P
            </div>
            <span className="text-3xl font-semibold tracking-tight">Pathly</span>
          </Link>
          <p className="mt-4 text-sm text-white/45">
            {isLiveMode()
              ? '建立正式 live mode 帳號'
              : '目前為 demo mode，會轉到 Demo Access'}
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-white/70">角色</label>
            <div className="grid gap-2 sm:grid-cols-2">
              {liveRoles.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setRole(item)}
                  className={`rounded-2xl border px-4 py-3 text-left text-sm transition-all ${
                    role === item
                      ? 'border-white/25 bg-white/12 text-white'
                      : 'border-white/10 bg-white/6 text-white/60'
                  }`}
                >
                  <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-white/10 text-xs font-black">
                    {ROLE_CONFIG[item].icon}
                  </span>
                  {ROLE_CONFIG[item].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-white/70">姓名</label>
            <input
              type="text"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="input-field !border-white/12 !bg-white/8 !text-white placeholder:!text-white/25"
              placeholder="王老師"
            />
          </div>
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
              minLength={8}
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
            {loading ? '建立帳號中...' : isLiveMode() ? '建立帳號' : '前往 Demo Access'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-white/45">
          已有帳號？{' '}
          <Link href="/auth/login" className="text-white/70 underline underline-offset-4">
            登入
          </Link>
        </p>
      </div>
    </div>
  );
}
