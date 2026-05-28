'use client';

import Link from 'next/link';
import { CATEGORY_CONFIG, ARTISAN_TAGS } from '@/lib/constants';
import { getSlotAvailability } from '@/lib/types';
import StatusBadge from '@/components/shared/StatusBadge';
import StarRating from '@/components/shared/StarRating';
import type { ArtisanProfile, ArtisanCategory, Profile, TimeSlot, Review } from '@/lib/types';
import { formatDateLabel, formatTimeRange } from '@/lib/demo-data';

interface ArtisanDetailProps {
  artisan: ArtisanProfile;
  profile: Profile;
  slots: TimeSlot[];
  reviews: Review[];
  totalStudents: number;
  totalVisits: number;
  avgRating: number | null;
}

export default function ArtisanDetail({
  artisan,
  profile,
  slots,
  reviews,
  totalStudents,
  totalVisits,
  avgRating,
}: ArtisanDetailProps) {
  const config = CATEGORY_CONFIG[artisan.category as ArtisanCategory];
  const firstAvailableSlot = slots.find((slot) => getSlotAvailability(slot).status !== 'full');

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Hero Section — cinematic gradient */}
      <div
        className="relative h-[240px] overflow-visible md:h-[320px]"
        style={{
          background: `linear-gradient(160deg, ${config.color}18 0%, ${config.color}08 60%, transparent 100%)`,
        }}
      >
        {/* Subtle radial glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at 50% 120%, ${config.color}12, transparent 70%)`,
          }}
        />

        {/* Back button */}
        <Link
          href="/map"
          className="absolute top-4 left-4 z-10 w-11 h-11 rounded-full bg-white/82 backdrop-blur-xl flex items-center justify-center shadow-md hover:shadow-lg hover:bg-white transition-all duration-300"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M12.5 15L7.5 10L12.5 5" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </Link>

        {/* Impact link */}
        <Link
          href={`/artisan/${artisan.id}/impact`}
          className="absolute top-4 right-4 z-10 rounded-full border border-black/5 bg-white/82 px-5 py-2.5 text-sm font-semibold text-dark-700 shadow-sm backdrop-blur-2xl transition-all hover:bg-white hover:shadow-md duration-300"
        >
          影響力
        </Link>

        {/* Photo / Icon — centered floating circle */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 z-10">
          <div
            className="w-28 h-28 rounded-[28px] border-4 border-white shadow-xl flex items-center justify-center text-3xl font-black transition-transform duration-300 hover:scale-105"
            style={{
              backgroundColor: config.bgColor,
              boxShadow: `0 16px 48px ${config.color}20, 0 4px 12px rgba(0,0,0,0.06)`,
            }}
          >
            {artisan.photo_url ? (
              <img
                src={artisan.photo_url}
                alt={profile.name || ''}
                className="w-full h-full rounded-[24px] object-cover"
              />
            ) : (
              config.icon
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 px-5 pb-28 max-w-2xl mx-auto md:pb-8">
        {/* Name & Title */}
        <div className="text-center pt-[72px] pb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-dark-900 mb-1.5 tracking-tight">
            {profile.name}
          </h1>
          <p className="font-semibold text-lg mb-3" style={{ color: config.color }}>
            {artisan.title}
          </p>
          {avgRating && (
            <div className="flex items-center justify-center gap-2.5 mb-4">
              <StarRating rating={avgRating} size="sm" />
              <span className="text-sm text-dark-700/55">
                {avgRating.toFixed(1)} ({reviews.length} 則評價)
              </span>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-sm text-dark-700/50">
            <span className="flex items-center gap-1.5">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="opacity-50">
                <path d="M7 1.75C4.65 1.75 2.75 3.65 2.75 6C2.75 9.19 7 12.25 7 12.25C7 12.25 11.25 9.19 11.25 6C11.25 3.65 9.35 1.75 7 1.75Z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="7" cy="6" r="1.5" stroke="currentColor" strokeWidth="1.2"/>
              </svg>
              {artisan.address || '高雄市'}
            </span>
            {artisan.years_experience > 0 && (
              <span>{artisan.years_experience} 年經驗</span>
            )}
          </div>
        </div>

        {/* Tags */}
        {artisan.tags && artisan.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 justify-center mb-8">
            {artisan.tags.map((tag) => {
              const tagConfig = ARTISAN_TAGS.find((t) => t.value === tag);
              return (
                <span key={tag} className="tag">
                  {tagConfig?.icon} {tag}
                </span>
              );
            })}
          </div>
        )}

        {/* Bio */}
        {artisan.bio && (
          <div className="glass-card p-6 mb-8" style={{ cursor: 'default' }}>
            <h2 className="text-xs font-semibold text-dark-700/40 mb-3 uppercase tracking-wider">自我介紹</h2>
            <p className="text-dark-800 leading-relaxed text-[0.95rem]">
              {artisan.bio}
            </p>
          </div>
        )}

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { label: '參訪次數', value: totalVisits, icon: '📋' },
            { label: '學生人數', value: totalStudents, icon: '👥' },
            { label: '開放時段', value: slots.length, icon: '📅' },
          ].map((stat, i) => (
            <div
              key={stat.label}
              className="glass-card p-4 sm:p-5 text-center animate-fade-in-up"
              style={{ cursor: 'default', animationDelay: `${i * 0.08}s` }}
            >
              <div className="text-lg mb-1">{stat.icon}</div>
              <div className="text-xl sm:text-2xl font-bold text-dark-900 tracking-tight">{stat.value}</div>
              <div className="text-xs text-dark-700/45 mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Time Slots */}
        <div className="mb-10">
          <h2 className="text-xl font-bold text-dark-900 mb-5 tracking-tight">開放參訪時段</h2>

          {slots.length === 0 ? (
            <div className="glass-card p-8 text-center" style={{ cursor: 'default' }}>
              <p className="text-dark-700/45">目前沒有開放的時段</p>
            </div>
          ) : (
            <div className="space-y-3">
              {slots.map((slot, i) => {
                const availability = getSlotAvailability(slot);
                const isFull = availability.status === 'full';

                return (
                  <div
                    key={slot.id}
                    className="glass-card p-5 flex items-center justify-between animate-fade-in-up"
                    style={{ cursor: 'default', animationDelay: `${i * 0.05}s` }}
                  >
                    <div>
                      <p className="font-semibold text-dark-900 tracking-tight">
                        {formatDateLabel(slot.date)}
                      </p>
                      <p className="text-sm text-dark-700/55 mt-0.5">
                        {formatTimeRange(slot)}
                      </p>
                      <div className="mt-2">
                        <StatusBadge availability={availability} />
                      </div>
                    </div>

                    <Link
                      href={isFull ? '#' : `/booking/${slot.id}`}
                      className={`px-6 py-2.5 rounded-full font-semibold text-sm transition-all duration-300 ${
                        isFull
                          ? 'bg-surface-100 text-dark-700/25 cursor-not-allowed'
                          : 'btn-primary'
                      }`}
                      onClick={(e) => isFull && e.preventDefault()}
                    >
                      {isFull ? '已額滿' : '報名'}
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Reviews */}
        {reviews.length > 0 && (
          <div className="mb-10">
            <h2 className="text-xl font-bold text-dark-900 mb-5 tracking-tight">參訪心得</h2>
            <div className="space-y-3">
              {reviews.map((review, i) => (
                <div
                  key={review.id}
                  className="glass-card p-5 animate-fade-in-up"
                  style={{ cursor: 'default', animationDelay: `${i * 0.05}s` }}
                >
                  {/* Quote mark */}
                  <div
                    className="text-3xl font-serif leading-none mb-2 opacity-15"
                    style={{ color: config.color }}
                  >
                    &ldquo;
                  </div>
                  {review.comment && (
                    <p className="text-sm text-dark-700 leading-relaxed mb-3">
                      {review.comment}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <StarRating rating={review.rating} size="sm" />
                    <span className="text-xs text-dark-700/35">
                      {new Date(review.created_at).toLocaleDateString('zh-TW')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Fixed CTA */}
      {firstAvailableSlot && (
        <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-white/92 backdrop-blur-2xl border-t border-surface-200/40 md:hidden">
          <Link
            href={`/booking/${firstAvailableSlot.id}`}
            className="btn-primary w-full text-center block !py-3.5"
          >
            立即報名
          </Link>
        </div>
      )}
    </div>
  );
}
