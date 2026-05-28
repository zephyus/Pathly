import { NextResponse } from 'next/server';
import { createDemoState, getNearbyArtisans } from '@/lib/demo-data';
import type { ArtisanCategory, VerificationStatus } from '@/lib/types';
import {
  createNotificationEvent,
  createServiceClient,
  getSessionContext,
  hasLiveConfiguration,
  loadLiveState,
} from '@/lib/live-repository';

function error(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get('lat') || '22.6273');
  const lng = Number(searchParams.get('lng') || '120.3014');
  const radius = Number(searchParams.get('radius') || '10000');
  const category = searchParams.get('category') as ArtisanCategory | null;
  const verificationStatus = searchParams.get('verification_status') as
    | VerificationStatus
    | null;
  const page = Math.max(1, Number(searchParams.get('page') || '1'));
  const pageSize = Math.min(24, Math.max(1, Number(searchParams.get('pageSize') || '12')));

  if (!hasLiveConfiguration()) {
    const items = getNearbyArtisans(createDemoState(), lat, lng, category, radius);
    return NextResponse.json({
      items: items.slice((page - 1) * pageSize, page * pageSize),
      total: items.length,
      page,
      pageSize,
    });
  }

  const session = await getSessionContext();
  const state = await loadLiveState();
  let artisans = getNearbyArtisans(state, lat, lng, category, radius);

  if (verificationStatus) {
    if (session.profile?.role !== 'staff_admin') {
      return error('Only staff admins can filter by verification status.', 403);
    }
    artisans = artisans.filter((item) => item.verification_status === verificationStatus);
  } else {
    artisans = artisans.filter((item) => item.verification_status === 'approved');
  }

  return NextResponse.json({
    items: artisans.slice((page - 1) * pageSize, page * pageSize),
    total: artisans.length,
    page,
    pageSize,
  });
}

export async function PATCH(request: Request) {
  if (!hasLiveConfiguration()) return error('Live mode is not configured.', 503);
  const session = await getSessionContext();
  if (!session.profile) return error('Unauthorized.', 401);

  const body = (await request.json()) as
    | {
        artisanId: string;
        patch: Record<string, unknown>;
      }
    | {
        action: 'verify';
        artisanId: string;
        status: VerificationStatus;
        reviewerId: string;
        note?: string | null;
      };

  const state = await loadLiveState();
  const artisan = state.artisans.find((item) => item.id === body.artisanId);
  if (!artisan) return error('Artisan not found.', 404);

  const client = createServiceClient();

  if ('action' in body && body.action === 'verify') {
    if (session.profile.role !== 'staff_admin') return error('Forbidden.', 403);
    const timestamp = new Date().toISOString();
    const { error: artisanError } = await client
      .from('artisan_profiles')
      .update({
        verification_status: body.status,
        verified: body.status === 'approved',
        updated_at: timestamp,
      })
      .eq('id', artisan.id);
    if (artisanError) return error(artisanError.message, 500);

    const existingVerification = state.artisanVerifications.find(
      (item) => item.artisan_id === artisan.id
    );
    const payload = {
      id: existingVerification?.id || `verification-${artisan.id}`,
      artisan_id: artisan.id,
      status: body.status,
      reviewer_id: body.reviewerId,
      note: body.note?.trim() || null,
      reviewed_at: timestamp,
      created_at: existingVerification?.created_at || timestamp,
    };
    const { error: verificationError } = await client
      .from('artisan_verifications')
      .upsert(payload, { onConflict: 'id' });
    if (verificationError) return error(verificationError.message, 500);

    await createNotificationEvent({
      type: 'visit_reminder',
      title: '職人審核狀態更新',
      message: `你的職人頁面狀態已更新為 ${body.status}。`,
      target_profile_id: artisan.user_id,
      related_id: artisan.id,
    });

    return NextResponse.json({ success: true });
  }

  if (artisan.user_id !== session.profile.id && session.profile.role !== 'staff_admin') {
    return error('Forbidden.', 403);
  }

  const { error: updateError } = await client
    .from('artisan_profiles')
    .update({
      ...('patch' in body ? body.patch : {}),
      updated_at: new Date().toISOString(),
    })
    .eq('id', artisan.id);
  if (updateError) return error(updateError.message, 500);
  return NextResponse.json({ success: true });
}
