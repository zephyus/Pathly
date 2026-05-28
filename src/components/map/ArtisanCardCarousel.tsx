'use client';

import Link from 'next/link';
import { CATEGORY_CONFIG } from '@/lib/constants';
import { getSlotAvailability } from '@/lib/types';
import type { NearbyArtisan, ArtisanCategory, TimeSlot } from '@/lib/types';
import StatusBadge from '@/components/shared/StatusBadge';
import { useMemo } from 'react';
import { useDemoData } from '@/lib/demo-store';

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
  const demo = useDemoData();
  const slotsMap = useMemo<Record<string, TimeSlot[]>>(() => {
    const grouped: Record<string, TimeSlot[]> = {};
    artisans.forEach((artisan) => {
      grouped[artisan.id] = demo.getSlotsForArtisan(artisan.id);
    });
    return grouped;
  }, [artisans, demo]);

  if (artisans.length === 0) {
    return (
      <div className="p-8 text-center text-dark-700/45">
        <p className="text-lg mb-2 font-semibold">0</p>
        <p className="text-sm">附近沒有找到職人，試試放大搜尋範圍</p>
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
                ? 'ring-1 ring-dark-900/15 shadow-lg scale-[1.02]'
                : 'hover:-translate-y-1'
            }`}
            style={{
              animationDelay: `${index * 0.05}s`,
            }}
          >
            {/* Category color bar — gradient */}
            <div
              className="h-[5px]"
              style={{
                background: `linear-gradient(90deg, ${config.color}, ${config.color}66)`,
              }}
            />

            <div className="p-[18px]">
              {/* Header row */}
              <div className="flex items-start gap-3 mb-3.5">
                <div
                  className="symbol-badge flex-shrink-0"
                  style={{ backgroundColor: config.bgColor }}
                >
                  {artisan.photo_url ? (
                    <img
                      src={artisan.photo_url}
                      alt={artisan.artisan_name}
                      className="w-full h-full rounded-[10px] object-cover"
                    />
                  ) : (
                    config.icon
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-dark-900 text-[0.95rem] truncate tracking-tight">
                    {artisan.artisan_name}
                  </h3>
                  <p
                    className="text-xs font-semibold truncate"
                    style={{ color: config.color }}
                  >
                    {artisan.title}
                  </p>
                </div>
              </div>

              {/* Distance & status */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-dark-700/45 font-medium">
                  {artisan.dist_meters < 1000
                    ? `${Math.round(artisan.dist_meters)}m`
                    : `${(artisan.dist_meters / 1000).toFixed(1)}km`}
                </span>

                {availability && <StatusBadge availability={availability} showCount={false} />}
              </div>

              {/* Next available slot */}
              {nextSlot && (
                <div className="mt-3 pt-3 border-t border-surface-200/60">
                  <p className="text-xs text-dark-700/50">
                    最近可預約：{nextSlot.date} {nextSlot.start_time.slice(0, 5)}
                  </p>
                </div>
              )}

              {/* CTA */}
              <Link
                href={`/artisan/${artisan.id}`}
                className="mt-3.5 block text-center py-2.5 rounded-full text-sm font-semibold transition-all duration-250 hover:opacity-85"
                style={{
                  background: `${config.color}0F`,
                  color: config.color,
                }}
                onClick={(e) => e.stopPropagation()}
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
