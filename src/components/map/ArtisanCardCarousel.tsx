'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { CATEGORY_CONFIG } from '@/lib/constants';
import { useAppData } from '@/lib/app-store';
import { getSlotAvailability } from '@/lib/types';
import type {
  ArtisanCategory,
  NearbyArtisan,
  TimeSlot,
} from '@/lib/types';
import StatusBadge from '@/components/shared/StatusBadge';

interface ArtisanCardCarouselProps {
  artisans: NearbyArtisan[];
  selectedArtisanId?: string | null;
  onCardClick?: (artisan: NearbyArtisan) => void;
}

export default function ArtisanCardCarousel({
  artisans,
  selectedArtisanId,
  onCardClick,
}: ArtisanCardCarouselProps) {
  const app = useAppData();
  const slotsMap = useMemo<Record<string, TimeSlot[]>>(() => {
    const grouped: Record<string, TimeSlot[]> = {};
    artisans.forEach((artisan) => {
      grouped[artisan.id] = app.getSlotsForArtisan(artisan.id);
    });
    return grouped;
  }, [app, artisans]);

  if (artisans.length === 0) {
    return (
      <div className="p-8 text-center text-dark-700/45">
        <p className="mb-2 text-lg font-semibold">目前沒有符合條件的職人</p>
        <p className="text-sm">換個類別或移動地圖中心後再試一次。</p>
      </div>
    );
  }

  return (
    <div className="card-carousel">
      {artisans.map((artisan, index) => {
        const config = CATEGORY_CONFIG[artisan.category as ArtisanCategory];
        const slots = slotsMap[artisan.id] || [];
        const nextSlot = slots[0];
        const availability = nextSlot ? getSlotAvailability(nextSlot) : null;
        const isSelected = artisan.id === selectedArtisanId;

        return (
          <div
            key={artisan.id}
            onClick={() => onCardClick?.(artisan)}
            className={`card-premium relative w-[280px] cursor-pointer transition-all duration-350 ${
              isSelected
                ? 'scale-[1.02] shadow-lg ring-1 ring-dark-900/15'
                : 'hover:-translate-y-1'
            }`}
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <div
              className="h-[5px]"
              style={{
                background: `linear-gradient(90deg, ${config.color}, ${config.color}66)`,
              }}
            />

            <div className="p-[18px]">
              <div className="mb-3.5 flex items-start gap-3">
                <div
                  className="symbol-badge flex-shrink-0"
                  style={{ backgroundColor: config.bgColor }}
                >
                  {artisan.photo_url ? (
                    <img
                      src={artisan.photo_url}
                      alt={artisan.artisan_name}
                      className="h-full w-full rounded-[10px] object-cover"
                    />
                  ) : (
                    config.icon
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-[0.95rem] font-bold tracking-tight text-dark-900">
                    {artisan.artisan_name}
                  </h3>
                  <p className="truncate text-xs font-semibold" style={{ color: config.color }}>
                    {artisan.title}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-dark-700/45">
                  {artisan.dist_meters < 1000
                    ? `${Math.round(artisan.dist_meters)}m`
                    : `${(artisan.dist_meters / 1000).toFixed(1)}km`}
                </span>
                {availability && <StatusBadge availability={availability} showCount={false} />}
              </div>

              <div className="mt-3 grid gap-1 text-xs text-dark-700/50">
                <p>適齡：{artisan.age_range || '不限'}</p>
                <p>容量：最多 {artisan.max_group_size} 人</p>
                <p>{artisan.requires_parent_consent ? '需家長同意' : '無需另附家長同意'}</p>
              </div>

              {nextSlot && (
                <div className="mt-3 border-t border-surface-200/60 pt-3">
                  <p className="text-xs text-dark-700/50">
                    最早可約 {nextSlot.date} {nextSlot.start_time.slice(0, 5)}
                  </p>
                </div>
              )}

              <Link
                href={`/artisan/${artisan.id}`}
                className="mt-3.5 block rounded-full py-2.5 text-center text-sm font-semibold transition-all duration-250 hover:opacity-85"
                style={{
                  background: `${config.color}0F`,
                  color: config.color,
                }}
                onClick={(event) => event.stopPropagation()}
              >
                查看詳情
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
