'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useArtisans } from '@/hooks/useArtisans';
import { getLoginHref } from '@/lib/app-mode';
import type { ArtisanCategory, NearbyArtisan } from '@/lib/types';
import CategoryChip from '@/components/shared/CategoryChip';
import ArtisanCardCarousel from '@/components/map/ArtisanCardCarousel';
import MapView from '@/components/map/MapView';

export default function MapPage() {
  const [selectedCategory, setSelectedCategory] =
    useState<ArtisanCategory | null>(null);
  const [selectedArtisanId, setSelectedArtisanId] = useState<string | null>(null);
  const { latitude, longitude, loading: geoLoading, error: geoError } =
    useGeolocation();

  const { artisans, loading: artisansLoading } = useArtisans({
    latitude,
    longitude,
    category: selectedCategory,
  });

  const handleArtisanClick = useCallback((artisan: NearbyArtisan) => {
    setSelectedArtisanId((prev) => (prev === artisan.id ? null : artisan.id));
  }, []);

  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-surface-50">
      <header className="absolute left-0 right-0 top-0 z-30">
        <div className="flex items-center justify-between px-4 pb-2 pt-4">
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="brand-mark text-sm">P</div>
            <span className="text-lg font-semibold tracking-tight text-dark-900">Pathly</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard/visits"
              className="rounded-full border border-black/5 bg-white/78 px-4 py-2 text-sm font-semibold text-dark-700 shadow-sm backdrop-blur-2xl transition-all hover:bg-white"
            >
              教師工作台
            </Link>
            <Link
              href={getLoginHref()}
              className="rounded-full bg-dark-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-dark-800"
            >
              登入
            </Link>
          </div>
        </div>

        <div className="border-y border-white/55 bg-white/55 shadow-[0_1px_0_rgba(29,29,31,0.04)] backdrop-blur-3xl">
          <CategoryChip
            selectedCategory={selectedCategory}
            onSelect={setSelectedCategory}
          />
        </div>
      </header>

      <div className="relative flex-1">
        {geoLoading ? (
          <div className="flex h-full w-full items-center justify-center bg-surface-100">
            <div className="animate-fade-in-up text-center">
              <div className="animate-float mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-100 text-2xl">
                P
              </div>
              <p className="font-medium text-dark-700/65">正在定位你附近的職人體驗</p>
              <p className="mt-1.5 text-sm text-dark-700/35">
                預設以高雄 pilot 區域作為展示範圍
              </p>
            </div>
          </div>
        ) : (
          <MapView
            artisans={artisans}
            userLat={latitude}
            userLng={longitude}
            onArtisanClick={handleArtisanClick}
            selectedArtisanId={selectedArtisanId}
          />
        )}

        {geoError && (
          <div className="animate-fade-in-up absolute left-1/2 top-28 z-20 -translate-x-1/2 rounded-2xl bg-warning-500 px-5 py-2.5 text-sm font-medium text-white shadow-lg">
            {geoError}
          </div>
        )}

        {artisansLoading && !geoLoading && (
          <div className="animate-fade-in absolute left-1/2 top-28 z-20 -translate-x-1/2 rounded-2xl bg-white/92 px-5 py-2.5 text-sm text-dark-700/65 shadow-md backdrop-blur-xl">
            正在整理地圖上的職人與時段
          </div>
        )}
      </div>

      <div className="relative z-20 border-t border-white/65 bg-white/85 shadow-[0_-20px_60px_rgba(0,0,0,0.06)] backdrop-blur-3xl">
        <div className="px-4 pb-1 pt-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-tight text-dark-900">
              可接待職人
            </h2>
            <span className="text-xs font-medium text-dark-700/35">{artisans.length} 位</span>
          </div>
        </div>
        <ArtisanCardCarousel
          artisans={artisans}
          selectedArtisanId={selectedArtisanId}
          onCardClick={handleArtisanClick}
        />
        <div className="h-2" />
      </div>
    </div>
  );
}
