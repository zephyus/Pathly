'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import ArtisanDetail from '@/components/artisan/ArtisanDetail';
import { useDemoData } from '@/lib/demo-store';

export default function ArtisanPage() {
  const params = useParams<{ id: string }>();
  const demo = useDemoData();
  const artisan = demo.getArtisan(params.id);

  if (!artisan) {
    return (
      <div className="min-h-screen bg-surface-50 grid place-items-center px-4">
        <div className="glass-card max-w-sm p-8 text-center" style={{ cursor: 'default' }}>
          <div className="brand-mark mx-auto mb-4">P</div>
          <h1 className="mb-2 text-xl font-bold text-dark-900">找不到這位職人</h1>
          <p className="mb-6 text-sm text-dark-700/60">Demo 資料中沒有這個職人頁面。</p>
          <Link href="/map" className="btn-primary">
            返回地圖
          </Link>
        </div>
      </div>
    );
  }

  const profile = demo.getProfile(artisan.user_id);
  const slots = demo.getSlotsForArtisan(artisan.id);
  const impact = demo.summarizeArtisanImpact(artisan.id);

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
