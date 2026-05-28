'use client';

import Link from 'next/link';
import { CATEGORY_CONFIG } from '@/lib/constants';
import type { ArtisanCategory, NearbyArtisan } from '@/lib/types';

interface MapViewProps {
  artisans: NearbyArtisan[];
  userLat: number;
  userLng: number;
  onArtisanClick?: (artisan: NearbyArtisan) => void;
  selectedArtisanId?: string | null;
}

const MAP_BOUNDS = {
  minLng: 120.276,
  maxLng: 120.322,
  minLat: 22.617,
  maxLat: 22.637,
};

export default function MapView({
  artisans,
  userLat,
  userLng,
  onArtisanClick,
  selectedArtisanId,
}: MapViewProps) {
  const selectedArtisan =
    artisans.find((artisan) => artisan.id === selectedArtisanId) ?? null;
  const userPosition = toMapPosition(userLat, userLng);

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background: '#edf1ef' }}>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(0deg, rgba(255,255,255,0.3) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 720 C150 670 210 730 360 680 C550 615 690 650 1000 570 L1000 1000 L0 1000 Z"
          fill="#d4e8ef"
        />
        <path
          d="M-40 300 C180 250 320 350 510 290 C690 236 790 270 1040 205"
          fill="none"
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="44"
          strokeLinecap="round"
        />
        <path
          d="M-40 300 C180 250 320 350 510 290 C690 236 790 270 1040 205"
          fill="none"
          stroke="#bcc8d6"
          strokeWidth="2"
          strokeDasharray="20 16"
          opacity="0.6"
        />
        <path
          d="M120 930 C170 780 215 650 260 500 C312 328 370 180 440 40"
          fill="none"
          stroke="rgba(255,255,255,0.92)"
          strokeWidth="38"
          strokeLinecap="round"
        />
        <path
          d="M120 930 C170 780 215 650 260 500 C312 328 370 180 440 40"
          fill="none"
          stroke="#bcc8d6"
          strokeWidth="2"
          strokeDasharray="18 14"
          opacity="0.6"
        />
        <path
          d="M760 1010 C735 820 730 680 745 540 C765 365 835 230 930 25"
          fill="none"
          stroke="rgba(255,255,255,0.92)"
          strokeWidth="36"
          strokeLinecap="round"
        />
        <path
          d="M760 1010 C735 820 730 680 745 540 C765 365 835 230 930 25"
          fill="none"
          stroke="#bcc8d6"
          strokeWidth="2"
          strokeDasharray="16 12"
          opacity="0.6"
        />
        <path
          d="M-20 540 C190 500 300 545 470 500 C620 460 760 440 1030 455"
          fill="none"
          stroke="rgba(255,255,255,0.94)"
          strokeWidth="32"
          strokeLinecap="round"
        />
        <path
          d="M-20 540 C190 500 300 545 470 500 C620 460 760 440 1030 455"
          fill="none"
          stroke="#bcc8d6"
          strokeWidth="2"
          strokeDasharray="14 12"
          opacity="0.65"
        />
      </svg>

      <MapLabel label="鹽埕" className="left-[13%] top-[58%]" />
      <MapLabel label="駁二藝術特區" className="left-[8%] top-[70%]" />
      <MapLabel label="文化中心" className="right-[17%] top-[43%]" />
      <MapLabel label="衛武營" className="right-[9%] top-[27%]" />
      <MapLabel label="高雄港" className="left-[8%] bottom-[11%]" muted />

      <div
        className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
        style={{ left: `${userPosition.x}%`, top: `${userPosition.y}%` }}
      >
        <div
          className="absolute inset-0 rounded-full"
          style={{
            width: '36px',
            height: '36px',
            top: '-10px',
            left: '-10px',
            border: '2px solid rgba(10, 92, 212, 0.3)',
            animation: 'pin-pulse 2s ease-out infinite',
          }}
        />
        <div className="relative h-4 w-4 rounded-full border-[3px] border-white bg-primary-600 shadow-[0_2px_12px_rgba(10,92,212,0.35)]" />
      </div>

      {artisans.map((artisan) => {
        const config = CATEGORY_CONFIG[artisan.category as ArtisanCategory];
        const position = toMapPosition(artisan.lat, artisan.lng);
        const isSelected = artisan.id === selectedArtisanId;

        return (
          <button
            key={artisan.id}
            type="button"
            onClick={() => onArtisanClick?.(artisan)}
            className={`absolute z-20 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[2.5px] border-white transition-all duration-300 ${
              isSelected ? 'h-[52px] w-[52px] scale-110' : 'h-11 w-11 hover:scale-110'
            }`}
            style={{
              left: `${position.x}%`,
              top: `${position.y}%`,
              backgroundColor: config.color,
              boxShadow: isSelected
                ? `0 16px 40px ${config.color}35, 0 0 0 6px rgba(255,255,255,0.4)`
                : `0 8px 24px ${config.color}28`,
            }}
            aria-label={`${artisan.artisan_name} ${artisan.title}`}
          >
            <span className={isSelected ? 'text-sm font-black text-white' : 'text-xs font-black text-white'}>
              {config.icon}
            </span>
          </button>
        );
      })}

      <div className="absolute right-4 top-32 z-20 hidden rounded-full border border-black/5 bg-white/78 px-3.5 py-2 text-xs font-medium text-dark-700 shadow-sm backdrop-blur-2xl sm:block">
        <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-primary-600" />
        Kaohsiung pilot map
      </div>

      {selectedArtisan && (
        <div
          className="animate-scale-in absolute left-4 right-4 top-32 z-30 mx-auto max-w-sm rounded-2xl border border-white/70 bg-white/88 p-5 backdrop-blur-3xl md:left-auto md:right-6 md:top-28"
          style={{
            boxShadow: '0 24px 60px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.04)',
          }}
        >
          <div className="flex items-start gap-3.5">
            <div
              className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-sm font-black"
              style={{
                backgroundColor: CATEGORY_CONFIG[selectedArtisan.category].bgColor,
              }}
            >
              {CATEGORY_CONFIG[selectedArtisan.category].icon}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-base font-bold tracking-tight text-dark-900">
                {selectedArtisan.artisan_name}
              </p>
              <p
                className="text-sm font-semibold"
                style={{ color: CATEGORY_CONFIG[selectedArtisan.category].color }}
              >
                {selectedArtisan.title}
              </p>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-dark-700/55">
                {selectedArtisan.bio}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-dark-700/45">
              距離 {(selectedArtisan.dist_meters / 1000).toFixed(1)} km
            </span>
            <Link
              href={`/artisan/${selectedArtisan.id}`}
              className="btn-primary !rounded-full !px-5 !py-2.5 !text-sm"
            >
              查看詳情
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function MapLabel({
  label,
  className,
  muted = false,
}: {
  label: string;
  className: string;
  muted?: boolean;
}) {
  return (
    <div
      className={`absolute z-10 rounded-full border border-white/65 px-3.5 py-1.5 text-xs font-semibold shadow-sm backdrop-blur-md ${className} ${
        muted ? 'bg-sky-50/55 text-sky-800/50' : 'bg-white/52 text-dark-700/45'
      }`}
    >
      {label}
    </div>
  );
}

function toMapPosition(lat: number, lng: number) {
  const x =
    ((lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng)) * 100;
  const y =
    (1 - (lat - MAP_BOUNDS.minLat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) *
    100;

  return {
    x: clamp(x, 7, 93),
    y: clamp(y, 12, 88),
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
