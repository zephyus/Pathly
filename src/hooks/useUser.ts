'use client';

import { useAppSession } from '@/lib/app-store';

export function useUser() {
  return useAppSession();
}
