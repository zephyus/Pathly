'use client';

import { useState, useCallback } from 'react';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useArtisans } from '@/hooks/useArtisans';
import CategoryChip from '@/components/shared/CategoryChip';
import ArtisanCardCarousel from '@/components/map/ArtisanCardCarousel';
import MapView from '@/components/map/MapView';
import type { ArtisanCategory, NearbyArtisan } from '@/lib/types';
import Link from 'next/link';

export default function MapPage() {
  const [selectedCategory, setSelectedCategory] = useState<ArtisanCategory | null>(null);
  const [selectedArtisanId, setSelectedArtisanId] = useState<string | null>(null);
  const { latitude, longitude, loading: geoLoading, error: geoError } = useGeolocation();

  const { artisans, loading: artisansLoading } = useArtisans({
    latitude,
    longitude,
    category: selectedCategory,
  });

  const handleArtisanClick = useCallback((artisan: NearbyArtisan) => {
    setSelectedArtisanId((prev) => (prev === artisan.id ? null : artisan.id));
  }, []);

  return (
    <div className="relative h-screen w-full flex flex-col overflow-hidden bg-surface-50">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-30">
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="brand-mark text-sm">P</div>
            <span className="font-semibold text-dark-900 text-lg tracking-tight">Pathly</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-full text-sm font-semibold text-dark-700 bg-white/78 backdrop-blur-2xl border border-black/5 hover:bg-white transition-all shadow-sm"
            >
              後台
            </Link>
            <Link
              href="/auth/login"
              className="px-4 py-2 rounded-full text-sm font-semibold text-white bg-dark-900 hover:bg-dark-800 transition-all shadow-sm"
            >
              登入
            </Link>
          </div>
        </div>

        {/* Category Filter */}
        <div className="bg-white/55 backdrop-blur-3xl border-y border-white/55 shadow-[0_1px_0_rgba(29,29,31,0.04)]">
          <CategoryChip
            selectedCategory={selectedCategory}
            onSelect={setSelectedCategory}
          />
        </div>
      </header>

      {/* Map */}
      <div className="flex-1 relative">
        {geoLoading ? (
          <div className="w-full h-full flex items-center justify-center bg-surface-100">
            <div className="text-center animate-fade-in-up">
              <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-primary-100 flex items-center justify-center text-2xl animate-float">
                P
              </div>
              <p className="text-dark-700/65 font-medium">正在定位...</p>
              <p className="text-sm text-dark-700/35 mt-1.5">請允許瀏覽器定位權限</p>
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

        {/* Geo error toast */}
        {geoError && (
          <div className="absolute top-28 left-1/2 -translate-x-1/2 z-20 bg-warning-500 text-white px-5 py-2.5 rounded-2xl text-sm font-medium shadow-lg animate-fade-in-up">
            {geoError}
          </div>
        )}

        {/* Loading overlay */}
        {artisansLoading && !geoLoading && (
          <div className="absolute top-28 left-1/2 -translate-x-1/2 z-20 bg-white/92 backdrop-blur-xl px-5 py-2.5 rounded-2xl text-sm text-dark-700/65 shadow-md animate-fade-in">
            載入職人資料中...
          </div>
        )}
      </div>

      {/* Bottom Card Carousel */}
      <div className="relative z-20 bg-white/85 backdrop-blur-3xl border-t border-white/65 shadow-[0_-20px_60px_rgba(0,0,0,0.06)]">
        <div className="px-4 pt-3.5 pb-1">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-dark-900 tracking-tight">
              附近開放參訪的職人
            </h2>
            <span className="text-xs text-dark-700/35 font-medium">
              {artisans.length} 位
            </span>
          </div>
        </div>
        <ArtisanCardCarousel
          artisans={artisans}
          selectedArtisanId={selectedArtisanId}
          onCardClick={handleArtisanClick}
        />
        {/* Bottom safe area */}
        <div className="h-2" />
      </div>
    </div>
  );
}
