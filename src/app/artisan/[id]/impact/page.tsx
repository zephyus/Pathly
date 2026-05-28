'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import StarRating from '@/components/shared/StarRating';
import { CATEGORY_CONFIG } from '@/lib/constants';
import { useDemoData } from '@/lib/demo-store';
import type { ArtisanCategory } from '@/lib/types';

function AnimatedNumber({ value, suffix }: { value: number | string; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  const numValue = typeof value === 'number' ? value : parseFloat(value) || 0;

  useEffect(() => {
    if (numValue === 0) {
      setDisplay(0);
      return;
    }
    let frame: number;
    const duration = 800;
    const start = performance.now();
    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(eased * numValue);
      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [numValue]);

  const isFloat = typeof value === 'string' || (typeof value === 'number' && !Number.isInteger(value));

  return (
    <span>
      {isFloat ? display.toFixed(1) : Math.round(display)}
      {suffix}
    </span>
  );
}

export default function ImpactPage() {
  const params = useParams<{ id: string }>();
  const demo = useDemoData();
  const artisan = demo.getArtisan(params.id);

  if (!artisan) {
    return (
      <div className="min-h-screen bg-surface-50 grid place-items-center px-4">
        <div className="glass-card max-w-sm p-10 text-center" style={{ cursor: 'default' }}>
          <div className="brand-mark mx-auto mb-5 h-12 w-12 text-base">P</div>
          <h1 className="mb-2 text-xl font-bold text-dark-900 tracking-tight">找不到影響力資料</h1>
          <Link href="/map" className="btn-primary mt-5">
            返回地圖
          </Link>
        </div>
      </div>
    );
  }

  const profile = demo.getProfile(artisan.user_id);
  const config = CATEGORY_CONFIG[artisan.category as ArtisanCategory];
  const impact = demo.summarizeArtisanImpact(artisan.id);

  return (
    <div className="min-h-screen bg-gradient-mesh">
      {/* Hero */}
      <div
        className="relative px-5 pt-5 pb-28"
        style={{
          background: `linear-gradient(160deg, ${config.color}18 0%, rgba(255,255,255,0.3) 60%, transparent 100%)`,
        }}
      >
        {/* Subtle radial glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at 30% 100%, ${config.color}10, transparent 60%)`,
          }}
        />

        <div className="mx-auto w-full max-w-5xl relative z-10">
          <Link
            href={`/artisan/${artisan.id}`}
            className="inline-flex items-center gap-2 text-sm text-dark-700/50 hover:text-dark-900 transition-colors duration-250 mb-8"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            返回職人頁面
          </Link>

          <div className="flex flex-col items-center text-center md:flex-row md:items-end md:justify-between md:text-left">
            <div className="flex flex-col items-center md:items-start">
              <div
                className="mb-5 flex h-20 w-20 items-center justify-center rounded-[22px] text-2xl font-black transition-transform duration-300 hover:scale-105"
                style={{
                  backgroundColor: config.bgColor,
                  boxShadow: `0 12px 36px ${config.color}15`,
                }}
              >
                {config.icon}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-dark-900 mb-1.5 tracking-tight">
                {profile?.name}
              </h1>
              <p className="font-semibold text-lg" style={{ color: config.color }}>
                {artisan.title}
              </p>
            </div>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-dark-700/45 md:mt-0">
              每一次參訪，都留下學生接近真實職業現場的痕跡。
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mx-auto w-full max-w-5xl px-5 -mt-18" style={{ marginTop: '-72px' }}>
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-10">
          {[
            { value: impact.totalVisits, label: '參訪次數', color: config.color, icon: '📋' },
            { value: impact.totalStudents, label: '學生人數', color: '#0A5CD4', icon: '👥' },
            {
              value: impact.avgRating ? impact.avgRating.toFixed(1) : '—',
              label: '平均評分',
              color: '#B9872D',
              icon: '⭐',
            },
          ].map((stat, i) => (
            <div
              key={stat.label}
              className="glass-card p-4 sm:p-6 text-center animate-count-pop"
              style={{ cursor: 'default', animationDelay: `${i * 0.12}s` }}
            >
              <div className="text-2xl mb-2">{stat.icon}</div>
              <div className="text-2xl sm:text-4xl font-bold mb-1 tracking-tight" style={{ color: stat.color }}>
                {typeof stat.value === 'number' ? (
                  <AnimatedNumber value={stat.value} />
                ) : stat.value !== '—' ? (
                  <AnimatedNumber value={stat.value} />
                ) : (
                  '—'
                )}
              </div>
              <div className="text-xs text-dark-700/40 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Section title */}
        <div className="text-center mb-10">
          <h2 className="text-xl md:text-2xl font-bold text-dark-900 mb-2 tracking-tight">影響力足跡</h2>
          <p className="text-sm text-dark-700/40">
            每一次參訪，都讓學生更靠近真實的職業現場
          </p>
        </div>

        {/* Reviews */}
        {impact.reviews.length > 0 ? (
          <div className="space-y-4 pb-10">
            {impact.reviews.map((review, index) => {
              const reviewer = demo.getProfile(review.reviewer_id);
              return (
                <div
                  key={review.id}
                  className="glass-card p-6 animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.06}s`, cursor: 'default' }}
                >
                  {/* Decorative quote */}
                  <div
                    className="text-4xl font-serif leading-none mb-2 opacity-12"
                    style={{ color: config.color }}
                  >
                    &ldquo;
                  </div>

                  {review.comment && (
                    <p className="text-dark-700 leading-relaxed text-[0.95rem] mb-4">
                      {review.comment}
                    </p>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <StarRating rating={review.rating} size="sm" />
                      <span className="text-sm text-dark-700/50 font-medium">
                        — {reviewer?.name || '匿名'}
                      </span>
                    </div>
                    <span className="text-xs text-dark-700/30">
                      {new Date(review.created_at).toLocaleDateString('zh-TW')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="glass-card p-12 text-center" style={{ cursor: 'default' }}>
            <div className="text-4xl mb-4 opacity-25">💬</div>
            <p className="text-dark-700/45">還沒有心得評價</p>
            <p className="text-sm text-dark-700/30 mt-1.5">完成參訪後就能累積第一則回饋</p>
          </div>
        )}
      </div>
    </div>
  );
}
