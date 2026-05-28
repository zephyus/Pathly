import { NextResponse } from 'next/server';
import { demoDate } from '@/lib/demo-data';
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

export async function POST(request: Request) {
  if (!hasLiveConfiguration()) return error('Live mode is not configured.', 503);
  const session = await getSessionContext();
  if (!session.profile || !session.user) return error('Unauthorized.', 401);

  const body = (await request.json()) as {
    slot_id: string;
    user_id: string;
    attendee_name: string;
    contact: string;
    group_size: number;
    grade?: string | null;
    course_topic?: string | null;
  };

  if (body.user_id !== session.profile.id) return error('Cannot create bookings for another user.', 403);

  const state = await loadLiveState();
  const slot = state.slots.find((item) => item.id === body.slot_id);
  if (!slot) return error('Slot not found.', 404);
  if (!slot.is_active || slot.date < demoDate(0)) return error('Slot is not available.');
  if (!body.attendee_name?.trim() || !body.contact?.trim()) {
    return error('Attendee name and contact are required.');
  }
  if (!Number.isFinite(body.group_size) || body.group_size < 1) {
    return error('Group size must be at least 1.');
  }
  if (slot.max_capacity - slot.booked_count < body.group_size) {
    return error('Not enough capacity remaining on this slot.');
  }

  const client = createServiceClient();
  const timestamp = new Date().toISOString();
  const booking = {
    id: `booking-${Date.now()}`,
    slot_id: slot.id,
    user_id: session.profile.id,
    attendee_name: body.attendee_name.trim(),
    contact: body.contact.trim(),
    group_size: Math.round(body.group_size),
    grade: body.grade?.trim() || null,
    course_topic: body.course_topic?.trim() || null,
    status: 'pending',
    note: null,
    created_at: timestamp,
    updated_at: timestamp,
  };

  const { error: bookingError } = await client.from('bookings').insert(booking);
  if (bookingError) return error(bookingError.message, 500);

  const { error: slotError } = await client
    .from('time_slots')
    .update({ booked_count: slot.booked_count + booking.group_size })
    .eq('id', slot.id);
  if (slotError) return error(slotError.message, 500);

  const artisan = state.artisans.find((item) => item.id === slot.artisan_id);
  await createNotificationEvent({
    type: 'new_booking',
    title: '新的個人預約',
    message: `${booking.attendee_name} 提交了 ${booking.group_size} 人的預約。`,
    target_profile_id: artisan?.user_id ?? null,
    related_id: booking.id,
  });

  return NextResponse.json(booking, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!hasLiveConfiguration()) return error('Live mode is not configured.', 503);
  const session = await getSessionContext();
  if (!session.profile) return error('Unauthorized.', 401);

  const body = (await request.json()) as {
    bookingId: string;
    status: 'pending' | 'confirmed' | 'rejected' | 'completed';
    note?: string | null;
  };

  const state = await loadLiveState();
  const booking = state.bookings.find((item) => item.id === body.bookingId);
  if (!booking) return error('Booking not found.', 404);
  const slot = state.slots.find((item) => item.id === booking.slot_id);
  const artisan = slot ? state.artisans.find((item) => item.id === slot.artisan_id) : null;
  const canManage =
    session.profile.id === booking.user_id ||
    artisan?.user_id === session.profile.id ||
    session.profile.role === 'staff_admin';
  if (!canManage) return error('Forbidden.', 403);

  const client = createServiceClient();
  if (slot && booking.status !== 'rejected' && body.status === 'rejected') {
    const { error: slotError } = await client
      .from('time_slots')
      .update({ booked_count: Math.max(0, slot.booked_count - booking.group_size) })
      .eq('id', slot.id);
    if (slotError) return error(slotError.message, 500);
  }

  if (slot && booking.status === 'rejected' && body.status !== 'rejected') {
    if (slot.max_capacity - slot.booked_count < booking.group_size) {
      return error('Not enough capacity to restore this booking.');
    }
    const { error: slotError } = await client
      .from('time_slots')
      .update({ booked_count: slot.booked_count + booking.group_size })
      .eq('id', slot.id);
    if (slotError) return error(slotError.message, 500);
  }

  const { error: updateError } = await client
    .from('bookings')
    .update({
      status: body.status,
      note: body.status === 'rejected' ? body.note?.trim() || null : null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', booking.id);
  if (updateError) return error(updateError.message, 500);

  await createNotificationEvent({
    type: body.status === 'confirmed' ? 'booking_confirmed' : 'booking_rejected',
    title: body.status === 'confirmed' ? '預約已確認' : '預約狀態更新',
    message: body.note?.trim() || `你的預約目前狀態為 ${body.status}。`,
    target_profile_id: booking.user_id,
    related_id: booking.id,
  });

  return NextResponse.json({ success: true });
}
