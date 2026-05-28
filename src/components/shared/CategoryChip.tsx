'use client';

import { CATEGORY_CONFIG, ALL_CATEGORIES } from '@/lib/constants';
import type { ArtisanCategory } from '@/lib/types';

interface CategoryChipProps {
  selectedCategory: ArtisanCategory | null;
  onSelect: (category: ArtisanCategory | null) => void;
}

export default function CategoryChip({ selectedCategory, onSelect }: CategoryChipProps) {
  return (
    <div className="flex gap-2.5 overflow-x-auto px-4 py-2.5 scrollbar-hide card-carousel" style={{ padding: '10px 16px' }}>
      {/* All chip */}
      <button
        onClick={() => onSelect(null)}
        className={`chip ${
          selectedCategory === null
            ? 'bg-dark-900 text-white chip-active'
            : 'bg-white/72 text-dark-700 hover:bg-white'
        }`}
        style={{
          backdropFilter: 'blur(20px)',
          border: selectedCategory === null ? '1px solid rgba(29,29,31,0.9)' : '1px solid rgba(29,29,31,0.06)',
        }}
      >
        <span
          className="inline-block h-[5px] w-[5px] rounded-full bg-current"
          style={{ opacity: selectedCategory === null ? 0.8 : 0.5 }}
        />
        <span>全部</span>
      </button>

      {ALL_CATEGORIES.map((cat) => {
        const config = CATEGORY_CONFIG[cat];
        const isActive = selectedCategory === cat;

        return (
          <button
            key={cat}
            onClick={() => onSelect(isActive ? null : cat)}
            className={`chip ${isActive ? 'chip-active text-white' : 'bg-white/72 hover:bg-white'}`}
            style={{
              backgroundColor: isActive ? config.color : undefined,
              color: isActive ? 'white' : config.color,
              border: isActive ? `1px solid ${config.color}` : `1px solid ${config.color}18`,
              backdropFilter: 'blur(20px)',
            }}
          >
            <span
              className="inline-block h-[5px] w-[5px] rounded-full"
              style={{ backgroundColor: isActive ? 'white' : config.color }}
            />
            <span>{config.label}</span>
          </button>
        );
      })}
    </div>
  );
}
