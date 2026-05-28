'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ROLE_CONFIG } from '@/lib/constants';
import { setDemoRole } from '@/lib/demo-store';
import type { UserRole } from '@/lib/types';

function DemoAccessPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect');
  const [role, setRole] = useState<UserRole>('teacher');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const handleEnter = () => {
    const fallbackName =
      role === 'artisan'
        ? '陳木工'
        : role === 'school_admin'
          ? '林主任'
          : role === 'staff_admin'
            ? '平台營運'
            : `Demo ${ROLE_CONFIG[role].label}`;

    const profile = setDemoRole(role, {
      name: name.trim() || fallbackName,
      email: email.trim() || `${role}@pathly.local`,
      phone: phone.trim() || null,
      organization_id:
        role === 'teacher' || role === 'school_admin' ? 'org-lingya-jh' : null,
    });

    if (role === 'staff_admin') {
      router.push('/admin');
      return;
    }
    if (role === 'artisan') {
      router.push('/dashboard/inbox');
      return;
    }
    if (role === 'student') {
      router.push('/student/reviews');
      return;
    }
    if (role === 'parent') {
      router.push('/consent/participant-2');
      return;
    }
    router.push(
      redirect ||
        (profile?.role === 'school_admin' || role === 'teacher'
          ? '/dashboard/visits'
          : '/map')
    );
  };

  return (
    <div className="hero-dark flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-4xl rounded-[28px] border border-white/10 bg-white/6 p-6 backdrop-blur-3xl md:p-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm text-white/45">Pathly Demo Access</p>
            <h1 className="text-3xl font-bold tracking-tight text-white">直接進入角色流程</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/45">
              這個入口會建立本機 demo session，不經過正式 Supabase Auth，
              適合快速走完整的產品流程與展示腳本。
            </p>
          </div>
          <div className="rounded-full border border-white/10 bg-white/8 px-4 py-2 text-xs font-semibold text-white/60">
            demo only
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {(Object.entries(ROLE_CONFIG) as [UserRole, (typeof ROLE_CONFIG)[UserRole]][]).map(
              ([key, config]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRole(key)}
                  className={`rounded-3xl border p-5 text-left transition-all duration-300 ${
                    role === key
                      ? 'border-white/25 bg-white/12 text-white'
                      : 'border-white/8 bg-white/5 text-white/65 hover:bg-white/8'
                  }`}
                >
                  <div className="mb-4 inline-grid h-10 w-10 place-items-center rounded-2xl bg-white/10 text-sm font-black">
                    {config.icon}
                  </div>
                  <h2 className="text-base font-semibold tracking-tight">{config.label}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-inherit/80">{config.description}</p>
                </button>
              )
            )}
          </div>

          <div className="rounded-3xl border border-white/10 bg-black/15 p-5">
            <h2 className="text-lg font-semibold text-white">登入資料</h2>
            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-white/70">顯示名稱</label>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="input-field !border-white/12 !bg-white/8 !text-white placeholder:!text-white/25"
                  placeholder="可留空，會使用預設 demo 名稱"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-white/70">Email</label>
                <input
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="input-field !border-white/12 !bg-white/8 !text-white placeholder:!text-white/25"
                  placeholder={`${role}@pathly.local`}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-white/70">聯絡電話</label>
                <input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="input-field !border-white/12 !bg-white/8 !text-white placeholder:!text-white/25"
                  placeholder="可選填"
                />
              </div>
            </div>

            <button
              onClick={handleEnter}
              className="mt-6 w-full rounded-full bg-white px-5 py-3.5 text-sm font-semibold text-dark-900"
            >
              以 {ROLE_CONFIG[role].label} 身份進入
            </button>

            <div className="mt-5 text-sm text-white/45">
              需要正式帳號流程？{' '}
              <Link href="/auth/login" className="text-white/70 underline underline-offset-4">
                前往 live auth
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DemoAccessPage() {
  return (
    <Suspense fallback={<div className="hero-dark min-h-screen" />}>
      <DemoAccessPageContent />
    </Suspense>
  );
}
