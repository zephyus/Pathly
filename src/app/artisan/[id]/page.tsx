'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import ArtisanDetail from '@/components/artisan/ArtisanDetail';
import { useAppData } from '@/lib/app-store';

export default function ArtisanPage() {
  const params = useParams<{ id: string }>();
  const app = useAppData();
  const artisan = app.getArtisan(params.id);

  if (!artisan) {
    return (
      <div className="grid min-h-screen place-items-center bg-surface-50 px-4">
        <div className="glass-card max-w-sm p-8 text-center" style={{ cursor: 'default' }}>
          <div className="brand-mark mx-auto mb-4">P</div>
          <h1 className="mb-2 text-xl font-bold text-dark-900">找不到這位職人</h1>
          <p className="mb-6 text-sm text-dark-700/60">
            這個頁面可能不存在，或該職人尚未公開上架。
          </p>
          <Link href="/map" className="btn-primary">
            回到地圖
          </Link>
        </div>
      </div>
    );
  }

  const profile = app.getProfile(artisan.user_id);
  const slots = app.getSlotsForArtisan(artisan.id);
  const impact = app.summarizeArtisanImpact(artisan.id);

  if (!profile) return null;

  return (
    <ArtisanDetail
      artisan={artisan}
      profile={profile}
      slots={slots}
      reviews={impact.reviews}
      totalStudents={impact.totalStudents}
      totalVisits={impact.totalVisits}
      avgRating={impact.avgRating}
    />
  );
}
