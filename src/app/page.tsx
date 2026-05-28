'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ROLE_CONFIG } from '@/lib/constants';
import { getAppModeLabel, getLoginHref, getRegisterHref, isLiveMode } from '@/lib/app-mode';
import { setDemoRole } from '@/lib/demo-store';
import type { UserRole } from '@/lib/types';

export default function HomePage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<UserRole>('teacher');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleDemoEntry = (role: UserRole) => {
    setSelectedRole(role);
    setIsTransitioning(true);
    setDemoRole(role);

    const destination =
      role === 'staff_admin'
        ? '/admin'
        : role === 'artisan'
          ? '/dashboard/inbox'
          : role === 'parent'
            ? '/consent/participant-2'
            : role === 'student'
              ? '/student/reviews'
              : '/dashboard/visits';

    setTimeout(() => {
      router.push(destination);
    }, 450);
  };

  return (
    <main className="hero-dark relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute rounded-full"
          style={{
            top: '10%',
            left: '20%',
            width: '600px',
            height: '600px',
            background: 'radial-gradient(circle, rgba(41, 121, 232, 0.12) 0%, transparent 70%)',
            filter: 'blur(80px)',
            animation: 'hero-glow 8s ease-in-out infinite',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            bottom: '10%',
            right: '15%',
            width: '500px',
            height: '500px',
            background: 'radial-gradient(circle, rgba(185, 135, 45, 0.1) 0%, transparent 70%)',
            filter: 'blur(80px)',
            animation: 'hero-glow 10s ease-in-out infinite',
            animationDelay: '3s',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '80px 80px',
          }}
        />
      </div>

      <div
        className={`relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-16 transition-all duration-700 ${
          isTransitioning
            ? 'scale-95 opacity-0 blur-sm'
            : mounted
              ? 'scale-100 opacity-100'
              : 'scale-100 opacity-0'
        }`}
      >
        <div className="mb-14 text-center md:mb-20">
          <div className="mb-8 inline-flex items-center gap-3.5">
            <div
              className="grid h-14 w-14 place-items-center rounded-[16px] text-lg font-extrabold"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'white',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
              }}
            >
              P
            </div>
            <h1 className="text-5xl font-bold tracking-tight text-white md:text-6xl">
              Pathly
            </h1>
          </div>

          <p className="mb-4 text-xl font-semibold tracking-tight text-white/80 md:text-2xl">
            校外參訪與職人體驗的協作中台
          </p>

          <div className="mx-auto max-w-2xl">
            <p className="text-lg leading-relaxed text-white/45 md:text-xl">
              讓老師找得到可合作的職人，讓家長同意流程可追蹤，讓學生的參訪與心得被完整留存。
            </p>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-center gap-3 text-sm text-white/50">
          <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">
            {getAppModeLabel()}
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">
            高雄 pilot scenario
          </span>
        </div>

        <div className="w-full max-w-5xl">
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-white/40">選一個角色直接進入完整流程</p>
            <div className="flex items-center gap-3 text-sm">
              <Link
                href="/map"
                className="rounded-full border border-white/12 bg-white/8 px-4 py-2 text-white/75 transition-colors hover:bg-white/12"
              >
                先看地圖
              </Link>
              <Link
                href={getLoginHref()}
                className="rounded-full bg-white px-4 py-2 font-semibold text-dark-900"
              >
                {isLiveMode() ? '登入正式環境' : '進入 Demo'}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {(Object.entries(ROLE_CONFIG) as [UserRole, (typeof ROLE_CONFIG)[UserRole]][]).map(
              ([role, config]) => (
                <button
                  key={role}
                  onClick={() => handleDemoEntry(role)}
                  className={`group relative overflow-hidden rounded-2xl border p-7 text-left transition-all duration-300 ${
                    selectedRole === role
                      ? 'border-white/30 bg-white/12'
                      : 'border-white/[0.06] bg-white/[0.04] hover:border-white/[0.12] hover:bg-white/[0.08]'
                  }`}
                  style={{ backdropFilter: 'blur(40px)' }}
                >
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 50%)',
                    }}
                  />
                  <div
                    className="mb-5 grid h-10 w-10 place-items-center rounded-xl text-sm font-extrabold"
                    style={{
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: 'rgba(255,255,255,0.7)',
                    }}
                  >
                    {config.icon}
                  </div>
                  <h2 className="mb-1.5 text-lg font-semibold tracking-tight text-white/92">
                    {config.label}
                  </h2>
                  <p className="text-sm leading-relaxed text-white/38">{config.description}</p>
                </button>
              )
            )}
          </div>
        </div>

        <div className="mt-14 text-center text-sm text-white/35">
          需要正式帳號流程時，改用{' '}
          <Link
            href={getRegisterHref()}
            className="font-medium text-white/60 underline decoration-white/20 underline-offset-4"
          >
            {isLiveMode() ? '註冊 / 登入' : 'Demo Access'}
          </Link>
        </div>
      </div>
    </main>
  );
}
