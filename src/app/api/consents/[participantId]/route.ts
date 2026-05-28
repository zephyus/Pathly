import { NextResponse } from 'next/server';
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

export async function POST(
  request: Request,
  context: { params: Promise<{ participantId: string }> }
) {
  if (!hasLiveConfiguration()) return error('Live mode is not configured.', 503);
  const session = await getSessionContext();
  const { participantId } = await context.params;

  const body = (await request.json()) as {
    participant_id: string;
    status: 'pending' | 'approved' | 'declined';
    parent_profile_id?: string | null;
    note?: string | null;
  };

  const state = await loadLiveState();
  const consent = state.consentRecords.find((item) => item.participant_id === participantId);
  const participant = state.visitParticipants.find((item) => item.id === participantId);
  const visit = participant
    ? state.visitRequests.find((item) => item.id === participant.visit_request_id)
    : null;

  if (!consent || !participant || !visit) return error('Consent record not found.', 404);

  const canManage =
    session.profile?.role === 'staff_admin' ||
    session.profile?.role === 'parent' ||
    session.profile?.id === consent.parent_profile_id;

  if (!canManage) return error('Forbidden.', 403);

  const client = createServiceClient();
  const timestamp = new Date().toISOString();
  const { error: consentError } = await client
    .from('consent_records')
    .update({
      status: body.status,
      parent_profile_id: body.parent_profile_id ?? consent.parent_profile_id,
      note: body.note?.trim() || null,
      responded_at: timestamp,
    })
    .eq('id', consent.id);
  if (consentError) return error(consentError.message, 500);

  const allConsents = state.consentRecords.map((item) =>
    item.id === consent.id
      ? {
          ...item,
          status: body.status,
          note: body.note?.trim() || null,
          parent_profile_id: body.parent_profile_id ?? item.parent_profile_id,
          responded_at: timestamp,
        }
      : item
  );
  const visitConsents = allConsents.filter((item) =>
    state.visitParticipants.some(
      (candidate) =>
        candidate.visit_request_id === visit.id && candidate.id === item.participant_id
    )
  );

  let nextStatus: 'consent_pending' | 'confirmed' | 'cancelled' = 'consent_pending';
  if (visitConsents.some((item) => item.status === 'declined')) {
    nextStatus = 'cancelled';
  } else if (visitConsents.every((item) => item.status === 'approved')) {
    nextStatus = 'confirmed';
  }

  if (nextStatus !== visit.status) {
    const slot = state.slots.find((item) => item.id === visit.slot_id);
    if (slot) {
      if (visit.status !== 'cancelled' && nextStatus === 'cancelled') {
        await client
          .from('time_slots')
          .update({ booked_count: Math.max(0, slot.booked_count - visit.student_count) })
          .eq('id', slot.id);
      }
      if (visit.status === 'cancelled' && nextStatus !== 'cancelled') {
        await client
          .from('time_slots')
          .update({ booked_count: slot.booked_count + visit.student_count })
          .eq('id', slot.id);
      }
    }
  }

  const { error: visitError } = await client
    .from('visit_requests')
    .update({
      status: nextStatus,
      updated_at: timestamp,
    })
    .eq('id', visit.id);
  if (visitError) return error(visitError.message, 500);

  await createNotificationEvent({
    type: 'consent_completed',
    title: body.status === 'approved' ? '家長已同意參訪' : '家長回覆了同意書',
    message: `${participant.guardian_name} 已回覆 ${participant.student_name} 的參訪同意書。`,
    target_profile_id: visit.teacher_id,
    related_id: visit.id,
  });

  return NextResponse.json({ success: true });
}
