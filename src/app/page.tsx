'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ROLE_CONFIG } from '@/lib/constants';
import { setDemoRole } from '@/lib/demo-store';
import type { UserRole } from '@/lib/types';

export default function HomePage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setIsTransitioning(true);
    setDemoRole(role);

    setTimeout(() => {
      router.push('/map');
    }, 700);
  };

  return (
    <main className="relative min-h-screen overflow-hidden hero-dark">
      {/* Ambient glow orbs */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Primary blue glow */}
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
        {/* Warm accent glow */}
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
        {/* Subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '80px 80px',
          }}
        />
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[
          { top: '15%', left: '10%', delay: '0s', duration: '7s', size: '2px' },
          { top: '25%', left: '80%', delay: '1s', duration: '8s', size: '3px' },
          { top: '60%', left: '15%', delay: '2s', duration: '6s', size: '2px' },
          { top: '70%', left: '75%', delay: '0.5s', duration: '9s', size: '2px' },
          { top: '40%', left: '50%', delay: '3s', duration: '7s', size: '3px' },
          { top: '85%', left: '40%', delay: '1.5s', duration: '8s', size: '2px' },
        ].map((p, i) => (
          <div
            key={i}
            className="particle"
            style={{
              top: p.top,
              left: p.left,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
              animationDuration: p.duration,
              opacity: 0.25,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center min-h-screen px-6 py-16 transition-all duration-700 ${
          isTransitioning ? 'opacity-0 scale-95 blur-sm' : mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-100'
        }`}
      >
        {/* Logo & Tagline */}
        <div className="text-center mb-16 md:mb-20 animate-fade-in-up">
          <div className="inline-flex items-center gap-3.5 mb-8">
            <div
              className="h-14 w-14 text-lg rounded-[16px] grid place-items-center font-extrabold"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'white',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
              }}
            >
              P
            </div>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-white">
              Pathly
            </h1>
          </div>

          <p className="text-xl md:text-2xl font-semibold tracking-tight mb-4" style={{ color: 'rgba(255,255,255,0.8)' }}>
            職涯地圖
          </p>

          <div className="max-w-lg mx-auto">
            <p
              className="text-lg md:text-xl leading-relaxed"
              style={{ color: 'rgba(255,255,255,0.4)' }}
            >
              探索在地職人的真實世界
              <br />
              找到你的下一步
            </p>
          </div>
        </div>

        {/* Role Selection */}
        <div className="w-full max-w-2xl">
          <p
            className="text-center text-sm mb-8 animate-fade-in-up"
            style={{ color: 'rgba(255,255,255,0.35)', animationDelay: '0.15s' }}
          >
            選擇你的身份，開始探索
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 stagger-children">
            {(Object.entries(ROLE_CONFIG) as [UserRole, typeof ROLE_CONFIG[UserRole]][]).map(
              ([role, config]) => (
                <button
                  key={role}
                  onClick={() => handleRoleSelect(role)}
                  className={`group relative p-7 rounded-2xl text-left transition-all duration-300 cursor-pointer border overflow-hidden ${
                    selectedRole === role
                      ? 'border-white/30 bg-white/12'
                      : 'border-white/[0.06] bg-white/[0.04] hover:bg-white/[0.08] hover:border-white/[0.12]'
                  }`}
                  style={{ backdropFilter: 'blur(40px)' }}
                >
                  {/* Shimmer on hover */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 50%)',
                    }}
                  />

                  {/* Selection indicator */}
                  {selectedRole === role && (
                    <div className="absolute top-4 right-4 w-7 h-7 rounded-full bg-white flex items-center justify-center animate-scale-in">
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M3 7L6 10L11 4" stroke="#1D1D1F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  )}

                  <div
                    className="w-10 h-10 rounded-xl mb-5 grid place-items-center text-sm font-extrabold"
                    style={{
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: 'rgba(255,255,255,0.7)',
                    }}
                  >
                    {config.icon}
                  </div>
                  <h3
                    className="text-lg font-semibold mb-1.5 tracking-tight"
                    style={{ color: 'rgba(255,255,255,0.92)' }}
                  >
                    {config.label}
                  </h3>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: 'rgba(255,255,255,0.35)' }}
                  >
                    {config.description}
                  </p>
                </button>
              )
            )}
          </div>
        </div>

        {/* Login Link */}
        <div className="mt-14 text-center animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>
            已有帳號？{' '}
            <a
              href="/auth/login"
              className="font-medium transition-colors underline underline-offset-4 decoration-white/20 hover:decoration-white/40"
              style={{ color: 'rgba(255,255,255,0.5)' }}
            >
              登入
            </a>
          </p>
        </div>

        {/* Bottom info */}
        <div className="mt-10 text-center animate-fade-in" style={{ animationDelay: '0.6s' }}>
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.15)' }}>
            高雄市苓雅區・鹽埕區 Demo
          </p>
        </div>
      </div>
    </main>
  );
}
