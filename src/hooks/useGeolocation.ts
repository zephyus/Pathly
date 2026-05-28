'use client';

import { MAP_CONFIG } from '@/lib/constants';

export function useGeolocation() {
  return {
    latitude: MAP_CONFIG.defaultCenter[1],
    longitude: MAP_CONFIG.defaultCenter[0],
    loading: false,
    error: null as string | null,
  };
}
