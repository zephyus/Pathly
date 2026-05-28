'use client';

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

const sizeMap = {
  sm: 16,
  md: 22,
  lg: 28,
};

export default function StarRating({
  rating,
  maxStars = 5,
  size = 'md',
  interactive = false,
  onChange,
}: StarRatingProps) {
  const starSize = sizeMap[size];
  const activeColor = '#B9872D';
  const emptyFill = '#ECECEF';
  const emptyStroke = '#D8D8DE';

  return (
    <div className="inline-flex gap-0.5">
      {Array.from({ length: maxStars }, (_, i) => {
        const filled = i < Math.floor(rating);
        const halfFilled = !filled && i < rating;
        const gradientId = `half-${i}-${Math.random().toString(36).slice(2, 6)}`;

        return (
          <button
            key={i}
            type="button"
            disabled={!interactive}
            onClick={() => onChange?.(i + 1)}
            className={`transition-all duration-250 ${
              interactive ? 'cursor-pointer hover:scale-125 hover:drop-shadow-sm' : 'cursor-default'
            }`}
            style={{ lineHeight: 0 }}
          >
            <svg
              width={starSize}
              height={starSize}
              viewBox="0 0 24 24"
              fill={filled ? activeColor : halfFilled ? `url(#${gradientId})` : emptyFill}
              stroke={filled || halfFilled ? activeColor : emptyStroke}
              strokeWidth="1"
              style={{
                filter: filled ? `drop-shadow(0 1px 3px ${activeColor}30)` : undefined,
                transition: 'all 0.2s ease',
              }}
            >
              {halfFilled && (
                <defs>
                  <linearGradient id={gradientId}>
                    <stop offset="50%" stopColor={activeColor} />
                    <stop offset="50%" stopColor={emptyFill} />
                  </linearGradient>
                </defs>
              )}
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
