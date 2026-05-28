import { NextResponse } from 'next/server';
import { demoDate } from '@/lib/demo-data';
import {
  createServiceClient,
  getSessionContext,
  hasLiveConfiguration,
  loadLiveState,
} from '@/lib/live-repository';

function error(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  if (!hasLiveConfiguration()) return error('Live mode is not configured.', 503);
  const session = await getSessionContext();
  if (!session.profile || session.profile.role !== 'artisan') {
    return error('Only artisans can create slots.', 403);
  }

  const body = (await request.json()) as {
    artisan_id: string;
    date: string;
    start_time: string;
    end_time: string;
    max_capacity: number;
  };

  const state = await loadLiveState();
  const artisan = state.artisans.find(
    (item) => item.id === body.artisan_id && item.user_id === session.profile?.id
  );
  if (!artisan) return error('Artisan profile not found.', 404);
  if (!body.date || body.date < demoDate(0)) return error('Slot date must be in the future.');
  if (!body.start_time || !body.end_time || body.start_time >= body.end_time) {
    return error('End time must be later than start time.');
  }
  if (!Number.isFinite(body.max_capacity) || body.max_capacity < 1 || body.max_capacity > 50) {
    return error('Capacity must be between 1 and 50.');
  }

  const client = createServiceClient();
  const slot = {
    id: `slot-${Date.now()}`,
    artisan_id: artisan.id,
    date: body.date,
    start_time: body.start_time,
    end_time: body.end_time,
    max_capacity: Math.round(body.max_capacity),
    booked_count: 0,
    is_active: true,
    created_at: new Date().toISOString(),
  };

  const { error: insertError } = await client.from('time_slots').insert(slot);
  if (insertError) return error(insertError.message, 500);
  return NextResponse.json(slot, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!hasLiveConfiguration()) return error('Live mode is not configured.', 503);
  const session = await getSessionContext();
  if (!session.profile || session.profile.role !== 'artisan') {
    return error('Only artisans can edit slots.', 403);
  }

  const body = (await request.json()) as {
    slotId: string;
    action: 'toggle' | 'remove';
  };

  const state = await loadLiveState();
  const artisan = state.artisans.find((item) => item.user_id === session.profile?.id);
  const slot = state.slots.find(
    (item) => item.id === body.slotId && item.artisan_id === artisan?.id
  );
  if (!slot) return error('Slot not found.', 404);

  const client = createServiceClient();
  if (body.action === 'toggle') {
    const { error: updateError } = await client
      .from('time_slots')
      .update({ is_active: !slot.is_active })
      .eq('id', slot.id);
    if (updateError) return error(updateError.message, 500);
    return NextResponse.json({ success: true });
  }

  const hasLinkedRecords =
    state.bookings.some((booking) => booking.slot_id === slot.id) ||
    state.visitRequests.some((visit) => visit.slot_id === slot.id);

  if (hasLinkedRecords) {
    const { error: updateError } = await client
      .from('time_slots')
      .update({ is_active: false })
      .eq('id', slot.id);
    if (updateError) return error(updateError.message, 500);
    return NextResponse.json({ success: true });
  }

  const { error: deleteError } = await client.from('time_slots').delete().eq('id', slot.id);
  if (deleteError) return error(deleteError.message, 500);
  return NextResponse.json({ success: true });
}
