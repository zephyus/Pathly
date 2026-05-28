'use client';

import { useDemoSession } from '@/lib/demo-store';

export function useUser() {
  return useDemoSession();
}
