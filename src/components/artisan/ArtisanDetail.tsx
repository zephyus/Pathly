'use client';

import Link from 'next/link';
import { ARTISAN_TAGS, CATEGORY_CONFIG } from '@/lib/constants';
import { formatDateLabel, formatTimeRange } from '@/lib/demo-data';
import { getSlotAvailability } from '@/lib/types';
import type {
  ArtisanCategory,
  ArtisanProfile,
  Profile,
  Review,
  TimeSlot,
} from '@/lib/types';
import StatusBadge from '@/components/shared/StatusBadge';
import StarRating from '@/components/shared/StarRating';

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
  const firstAvailableSlot = slots.find(
    (slot) => getSlotAvailability(slot).status !== 'full'
  );

  return (
    <div className="min-h-screen bg-surface-50">
      <div
        className="relative h-[240px] overflow-visible md:h-[320px]"
        style={{
          background: `linear-gradient(160deg, ${config.color}18 0%, ${config.color}08 60%, transparent 100%)`,
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at 50% 120%, ${config.color}12, transparent 70%)`,
          }}
        />

        <Link
          href="/map"
          className="absolute left-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/82 shadow-md backdrop-blur-xl transition-all duration-300 hover:bg-white hover:shadow-lg"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
              d="M12.5 15L7.5 10L12.5 5"
              stroke="#1E293B"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>

        <Link
          href={`/artisan/${artisan.id}/impact`}
          className="absolute right-4 top-4 z-10 rounded-full border border-black/5 bg-white/82 px-5 py-2.5 text-sm font-semibold text-dark-700 shadow-sm backdrop-blur-2xl transition-all duration-300 hover:bg-white hover:shadow-md"
        >
          影響力
        </Link>

        <div className="absolute bottom-0 left-1/2 z-10 -translate-x-1/2 translate-y-1/2">
          <div
            className="flex h-28 w-28 items-center justify-center rounded-[28px] border-4 border-white text-3xl font-black shadow-xl transition-transform duration-300 hover:scale-105"
            style={{
              backgroundColor: config.bgColor,
              boxShadow: `0 16px 48px ${config.color}20, 0 4px 12px rgba(0,0,0,0.06)`,
            }}
          >
            {artisan.photo_url ? (
              <img
                src={artisan.photo_url}
                alt={profile.name || ''}
                className="h-full w-full rounded-[24px] object-cover"
              />
            ) : (
              config.icon
            )}
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-3xl px-5 pb-28 md:pb-10">
        <div className="pb-8 pt-[72px] text-center">
          <h1 className="mb-1.5 text-2xl font-bold tracking-tight text-dark-900 md:text-3xl">
            {profile.name}
          </h1>
          <p className="mb-3 text-lg font-semibold" style={{ color: config.color }}>
            {artisan.title}
          </p>
          {avgRating ? (
            <div className="mb-4 flex items-center justify-center gap-2.5">
              <StarRating rating={avgRating} size="sm" />
              <span className="text-sm text-dark-700/55">
                {avgRating.toFixed(1)} ({reviews.length} 則評價)
              </span>
            </div>
          ) : (
            <p className="mb-4 text-sm text-dark-700/45">目前尚無公開評價</p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-sm text-dark-700/50">
            <span>{artisan.address || '高雄市區'}</span>
            <span>{artisan.years_experience} 年經驗</span>
            <span>{artisan.age_range || '不限年齡'}</span>
          </div>
        </div>

        {artisan.tags?.length > 0 && (
          <div className="mb-8 flex flex-wrap justify-center gap-2">
            {artisan.tags.map((tag) => {
              const tagConfig = ARTISAN_TAGS.find((item) => item.value === tag);
              return (
                <span key={tag} className="tag">
                  {tagConfig?.icon} {tag}
                </span>
              );
            })}
          </div>
        )}

        <div className="mb-8 grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
          {artisan.bio && (
            <div className="glass-card p-6" style={{ cursor: 'default' }}>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-dark-700/40">
                職人介紹
              </h2>
              <p className="text-[0.95rem] leading-relaxed text-dark-800">{artisan.bio}</p>
            </div>
          )}

          <div className="glass-card p-6" style={{ cursor: 'default' }}>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-dark-700/40">
              接待條件
            </h2>
            <div className="grid gap-2 text-sm text-dark-700/60">
              <p>最大容量：{artisan.max_group_size} 人</p>
              <p>{artisan.requires_parent_consent ? '需要家長同意' : '無需另附家長同意'}</p>
              <p>{artisan.accepts_group_booking ? '接受班級參訪' : '僅接受個別體驗'}</p>
              <p>審核狀態：{artisan.verification_status}</p>
            </div>
            {artisan.safety_notes && (
              <p className="mt-4 rounded-2xl bg-surface-100 px-4 py-3 text-sm leading-relaxed text-dark-700/60">
                {artisan.safety_notes}
              </p>
            )}
          </div>
        </div>

        <div className="mb-8 grid grid-cols-3 gap-3">
          {[
            { label: '完成參訪', value: totalVisits, icon: 'V' },
            { label: '累積學生', value: totalStudents, icon: 'S' },
            { label: '可預約時段', value: slots.length, icon: 'T' },
          ].map((stat, index) => (
            <div
              key={stat.label}
              className="glass-card animate-fade-in-up p-4 text-center sm:p-5"
              style={{ cursor: 'default', animationDelay: `${index * 0.08}s` }}
            >
              <div className="mb-1 text-lg">{stat.icon}</div>
              <div className="text-xl font-bold tracking-tight text-dark-900 sm:text-2xl">
                {stat.value}
              </div>
              <div className="mt-0.5 text-xs text-dark-700/45">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="mb-10">
          <h2 className="mb-5 text-xl font-bold tracking-tight text-dark-900">可預約時段</h2>
          {slots.length === 0 ? (
            <div className="glass-card p-8 text-center" style={{ cursor: 'default' }}>
              <p className="text-dark-700/45">目前尚未釋出未來時段。</p>
            </div>
          ) : (
            <div className="space-y-3">
              {slots.map((slot, index) => {
                const availability = getSlotAvailability(slot);
                const isFull = availability.status === 'full';

                return (
                  <div
                    key={slot.id}
                    className="glass-card animate-fade-in-up flex items-center justify-between p-5"
                    style={{ cursor: 'default', animationDelay: `${index * 0.05}s` }}
                  >
                    <div>
                      <p className="font-semibold tracking-tight text-dark-900">
                        {formatDateLabel(slot.date)}
                      </p>
                      <p className="mt-0.5 text-sm text-dark-700/55">
                        {formatTimeRange(slot)}
                      </p>
                      <div className="mt-2">
                        <StatusBadge availability={availability} />
                      </div>
                    </div>

                    <Link
                      href={isFull ? '#' : `/booking/${slot.id}`}
                      className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all duration-300 ${
                        isFull
                          ? 'cursor-not-allowed bg-surface-100 text-dark-700/25'
                          : 'btn-primary'
                      }`}
                      onClick={(event) => isFull && event.preventDefault()}
                    >
                      {isFull ? '已額滿' : '立即預約'}
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {reviews.length > 0 && (
          <div className="mb-10">
            <h2 className="mb-5 text-xl font-bold tracking-tight text-dark-900">參訪回饋</h2>
            <div className="space-y-3">
              {reviews.map((review, index) => (
                <div
                  key={review.id}
                  className="glass-card animate-fade-in-up p-5"
                  style={{ cursor: 'default', animationDelay: `${index * 0.05}s` }}
                >
                  <div className="mb-2 font-serif text-3xl leading-none opacity-15" style={{ color: config.color }}>
                    &ldquo;
                  </div>
                  {review.comment && (
                    <p className="mb-3 text-sm leading-relaxed text-dark-700">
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

      {firstAvailableSlot && (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-surface-200/40 bg-white/92 p-4 backdrop-blur-2xl md:hidden">
          <Link
            href={`/booking/${firstAvailableSlot.id}`}
            className="btn-primary block w-full text-center !py-3.5"
          >
            立即預約
          </Link>
        </div>
      )}
    </div>
  );
}
