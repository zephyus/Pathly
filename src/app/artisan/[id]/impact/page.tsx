'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CATEGORY_CONFIG } from '@/lib/constants';
import { useAppData } from '@/lib/app-store';
import type { ArtisanCategory } from '@/lib/types';
import StarRating from '@/components/shared/StarRating';

function AnimatedNumber({
  value,
  suffix,
}: {
  value: number | string;
  suffix?: string;
}) {
  const [display, setDisplay] = useState(0);
  const numericValue = typeof value === 'number' ? value : parseFloat(value) || 0;

  useEffect(() => {
    if (numericValue === 0) {
      setDisplay(0);
      return;
    }

    let frame = 0;
    const duration = 800;
    const start = performance.now();
    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(eased * numericValue);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [numericValue]);

  const isFloat =
    typeof value === 'string' || (typeof value === 'number' && !Number.isInteger(value));

  return (
    <span>
      {isFloat ? display.toFixed(1) : Math.round(display)}
      {suffix}
    </span>
  );
}

export default function ImpactPage() {
  const params = useParams<{ id: string }>();
  const app = useAppData();
  const artisan = app.getArtisan(params.id);

  if (!artisan) {
    return (
      <div className="grid min-h-screen place-items-center bg-surface-50 px-4">
        <div className="glass-card max-w-sm p-10 text-center" style={{ cursor: 'default' }}>
          <div className="brand-mark mx-auto mb-5 h-12 w-12 text-base">P</div>
          <h1 className="mb-2 text-xl font-bold tracking-tight text-dark-900">
            找不到影響力頁面
          </h1>
          <Link href="/map" className="btn-primary mt-5">
            回到地圖
          </Link>
        </div>
      </div>
    );
  }

  const profile = app.getProfile(artisan.user_id);
  const config = CATEGORY_CONFIG[artisan.category as ArtisanCategory];
  const impact = app.summarizeArtisanImpact(artisan.id);

  return (
    <div className="bg-gradient-mesh min-h-screen">
      <div
        className="relative px-5 pb-28 pt-5"
        style={{
          background: `linear-gradient(160deg, ${config.color}18 0%, rgba(255,255,255,0.3) 60%, transparent 100%)`,
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at 30% 100%, ${config.color}10, transparent 60%)`,
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-5xl">
          <Link
            href={`/artisan/${artisan.id}`}
            className="mb-8 inline-flex items-center gap-2 text-sm text-dark-700/50 transition-colors duration-250 hover:text-dark-900"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M10 12L6 8L10 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            回到職人頁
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
              <h1 className="mb-1.5 text-2xl font-bold tracking-tight text-dark-900 md:text-3xl">
                {profile?.name}
              </h1>
              <p className="text-lg font-semibold" style={{ color: config.color }}>
                {artisan.title}
              </p>
            </div>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-dark-700/45 md:mt-0">
              用完成參訪數、學生覆蓋與實際回饋，呈現這位職人在 Pathly 上的教學影響力。
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto -mt-18 w-full max-w-5xl px-5" style={{ marginTop: '-72px' }}>
        <div className="mb-10 grid grid-cols-3 gap-3 sm:gap-4">
          {[
            { value: impact.totalVisits, label: '完成參訪', color: config.color, icon: 'V' },
            { value: impact.totalStudents, label: '累積學生', color: '#0A5CD4', icon: 'S' },
            {
              value: impact.avgRating ? impact.avgRating.toFixed(1) : '-',
              label: '平均評價',
              color: '#B9872D',
              icon: 'R',
            },
          ].map((stat, index) => (
            <div
              key={stat.label}
              className="glass-card animate-count-pop p-4 text-center sm:p-6"
              style={{ cursor: 'default', animationDelay: `${index * 0.12}s` }}
            >
              <div className="mb-2 text-2xl">{stat.icon}</div>
              <div
                className="mb-1 text-2xl font-bold tracking-tight sm:text-4xl"
                style={{ color: stat.color }}
              >
                {stat.value === '-' ? '-' : <AnimatedNumber value={stat.value} />}
              </div>
              <div className="text-xs font-medium text-dark-700/40">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="mb-10 text-center">
          <h2 className="mb-2 text-xl font-bold tracking-tight text-dark-900 md:text-2xl">
            最近回饋
          </h2>
          <p className="text-sm text-dark-700/40">
            來自老師或學生完成參訪後的實際評語
          </p>
        </div>

        {impact.reviews.length > 0 ? (
          <div className="space-y-4 pb-10">
            {impact.reviews.map((review, index) => {
              const reviewer = app.getProfile(review.reviewer_id);
              return (
                <div
                  key={review.id}
                  className="glass-card animate-fade-in-up p-6"
                  style={{ animationDelay: `${index * 0.06}s`, cursor: 'default' }}
                >
                  <div
                    className="mb-2 font-serif text-4xl leading-none opacity-12"
                    style={{ color: config.color }}
                  >
                    &ldquo;
                  </div>
                  {review.comment && (
                    <p className="mb-4 text-[0.95rem] leading-relaxed text-dark-700">
                      {review.comment}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <StarRating rating={review.rating} size="sm" />
                      <span className="text-sm font-medium text-dark-700/50">
                        {reviewer?.name || '匿名'}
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
            <div className="mb-4 text-4xl opacity-25">-</div>
            <p className="text-dark-700/45">目前還沒有公開回饋。</p>
            <p className="mt-1.5 text-sm text-dark-700/30">完成更多參訪後會出現在這裡。</p>
          </div>
        )}
      </div>
    </div>
  );
}
