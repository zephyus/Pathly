'use client';

import { useMemo } from 'react';
import { MAP_CONFIG } from '@/lib/constants';
import { useDemoData } from '@/lib/demo-store';
import type { ArtisanCategory } from '@/lib/types';

interface UseArtisansOptions {
  latitude: number;
  longitude: number;
  category?: ArtisanCategory | null;
  radius?: number;
}

export function useArtisans({
  latitude,
  longitude,
  category = null,
  radius = MAP_CONFIG.searchRadiusMeters,
}: UseArtisansOptions) {
  const demo = useDemoData();

  const artisans = useMemo(
    () => demo.getNearbyArtisans(latitude, longitude, category, radius),
    [category, demo, latitude, longitude, radius]
  );

  return {
    artisans,
    loading: false,
    error: null,
    refetch: demo.refresh,
  };
}
