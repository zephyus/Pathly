'use client';

import { ALL_CATEGORIES, CATEGORY_CONFIG } from '@/lib/constants';
import type { ArtisanCategory } from '@/lib/types';

interface CategoryChipProps {
  selectedCategory: ArtisanCategory | null;
  onSelect: (category: ArtisanCategory | null) => void;
}

export default function CategoryChip({
  selectedCategory,
  onSelect,
}: CategoryChipProps) {
  return (
    <div
      className="card-carousel flex gap-2.5 overflow-x-auto px-4 py-2.5 scrollbar-hide"
      style={{ padding: '10px 16px' }}
    >
      <button
        onClick={() => onSelect(null)}
        className={`chip ${
          selectedCategory === null
            ? 'chip-active bg-dark-900 text-white'
            : 'bg-white/72 text-dark-700 hover:bg-white'
        }`}
        style={{
          backdropFilter: 'blur(20px)',
          border:
            selectedCategory === null
              ? '1px solid rgba(29,29,31,0.9)'
              : '1px solid rgba(29,29,31,0.06)',
        }}
      >
        <span
          className="inline-block h-[5px] w-[5px] rounded-full bg-current"
          style={{ opacity: selectedCategory === null ? 0.8 : 0.5 }}
        />
        <span>全部</span>
      </button>

      {ALL_CATEGORIES.map((category) => {
        const config = CATEGORY_CONFIG[category];
        const isActive = selectedCategory === category;

        return (
          <button
            key={category}
            onClick={() => onSelect(isActive ? null : category)}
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
