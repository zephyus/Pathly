'use client';

import { useMemo } from 'react';
import { MAP_CONFIG } from '@/lib/constants';
import { useAppData } from '@/lib/app-store';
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
  const app = useAppData();

  const artisans = useMemo(
    () => app.getNearbyArtisans(latitude, longitude, category, radius),
    [app, category, latitude, longitude, radius]
  );

  return {
    artisans,
    loading: app.loading ?? false,
    error: null,
    refetch: app.refresh,
  };
}
