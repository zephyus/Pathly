'use client';

import { STATUS_CONFIG } from '@/lib/constants';
import type { SlotAvailability } from '@/lib/types';

interface StatusBadgeProps {
  availability: SlotAvailability;
  showCount?: boolean;
}

export default function StatusBadge({
  availability,
  showCount = true,
}: StatusBadgeProps) {
  const config = STATUS_CONFIG[availability.status];

  return (
    <span
      className="badge"
      style={{
        backgroundColor: config.bgColor,
        color: config.color,
      }}
    >
      <span
        className="inline-block h-[6px] w-[6px] rounded-full"
        style={{
          backgroundColor: config.color,
          animation:
            availability.status === 'filling'
              ? 'pulse-soft 2s ease-in-out infinite'
              : undefined,
          boxShadow:
            availability.status === 'available'
              ? `0 0 6px ${config.color}40`
              : undefined,
        }}
      />
      {config.label}
      {showCount && availability.status !== 'full' && (
        <span className="ml-0.5 opacity-75">剩 {availability.remaining}</span>
      )}
    </span>
  );
}
