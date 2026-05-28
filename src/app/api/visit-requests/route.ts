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

export async function POST(request: Request) {
  if (!hasLiveConfiguration()) return error('Live mode is not configured.', 503);
  const session = await getSessionContext();
  if (!session.profile || !['teacher', 'school_admin'].includes(session.profile.role)) {
    return error('Only teachers or school admins can create visit requests.', 403);
  }

  const body = (await request.json()) as {
    organization_id: string;
    teacher_id: string;
    artisan_id: string;
    slot_id: string;
    class_name: string;
    student_count: number;
    course_topic?: string | null;
    transport_notes?: string | null;
    safety_notes?: string | null;
    consent_deadline?: string | null;
    participants: Array<{
      student_name: string;
      student_profile_id?: string | null;
      guardian_name: string;
      guardian_contact: string;
      grade_label?: string | null;
    }>;
  };

  if (body.organization_id !== session.profile.organization_id || body.teacher_id !== session.profile.id) {
    return error('Invalid organization or teacher context.', 403);
  }

  const state = await loadLiveState();
  const artisan = state.artisans.find((item) => item.id === body.artisan_id);
  const slot = state.slots.find((item) => item.id === body.slot_id);
  if (!artisan || artisan.verification_status !== 'approved') {
    return error('Artisan is not approved for group visits.');
  }
  if (!slot || !slot.is_active) return error('Slot is not available.');
  if (slot.artisan_id !== artisan.id) return error('Slot does not belong to this artisan.');
  if (!Array.isArray(body.participants) || body.participants.length === 0) {
    return error('At least one participant is required.');
  }
  if (body.student_count < body.participants.length) {
    return error('Student count cannot be less than participant rows.');
  }
  if (body.student_count > artisan.max_group_size) {
    return error('Student count exceeds artisan capacity.');
  }
  if (slot.max_capacity - slot.booked_count < body.student_count) {
    return error('Not enough capacity on this slot.');
  }

  const client = createServiceClient();
  const timestamp = new Date().toISOString();
  const visitRequest = {
    id: `visit-${Date.now()}`,
    organization_id: body.organization_id,
    teacher_id: session.profile.id,
    artisan_id: artisan.id,
    slot_id: slot.id,
    class_name: body.class_name,
    student_count: Math.round(body.student_count),
    course_topic: body.course_topic?.trim() || null,
    transport_notes: body.transport_notes?.trim() || null,
    safety_notes: body.safety_notes?.trim() || null,
    status: 'pending_artisan',
    consent_deadline: body.consent_deadline || `${slot.date}T18:00:00.000Z`,
    created_at: timestamp,
    updated_at: timestamp,
  };

  const participants = body.participants.map((participant, index) => ({
    id: `participant-${Date.now()}-${index}`,
    visit_request_id: visitRequest.id,
    student_name: participant.student_name.trim(),
    student_profile_id: participant.student_profile_id ?? null,
    guardian_name: participant.guardian_name.trim(),
    guardian_contact: participant.guardian_contact.trim(),
    grade_label: participant.grade_label?.trim() || null,
    created_at: timestamp,
  }));

  const consents = participants.map((participant, index) => ({
    id: `consent-${Date.now()}-${index}`,
    participant_id: participant.id,
    parent_profile_id:
      state.profiles.find((profile) => profile.email === participant.guardian_contact)?.id ?? null,
    status: 'pending',
    responded_at: null,
    note: null,
    created_at: timestamp,
  }));

  const { error: visitError } = await client.from('visit_requests').insert(visitRequest);
  if (visitError) return error(visitError.message, 500);

  const { error: participantError } = await client
    .from('visit_participants')
    .insert(participants);
  if (participantError) return error(participantError.message, 500);

  const { error: consentError } = await client.from('consent_records').insert(consents);
  if (consentError) return error(consentError.message, 500);

  const { error: slotError } = await client
    .from('time_slots')
    .update({ booked_count: slot.booked_count + visitRequest.student_count })
    .eq('id', slot.id);
  if (slotError) return error(slotError.message, 500);

  await createNotificationEvent({
    type: 'visit_requested',
    title: '新的班級參訪申請',
    message: `${session.profile.name || 'Teacher'} 建立了 ${visitRequest.class_name} 的參訪案。`,
    target_profile_id: artisan.user_id,
    related_id: visitRequest.id,
  });

  return NextResponse.json(visitRequest, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!hasLiveConfiguration()) return error('Live mode is not configured.', 503);
  const session = await getSessionContext();
  if (!session.profile) return error('Unauthorized.', 401);

  const body = (await request.json()) as {
    visitRequestId: string;
    status:
      | 'draft'
      | 'pending_artisan'
      | 'consent_pending'
      | 'confirmed'
      | 'rejected'
      | 'completed'
      | 'cancelled';
    actorProfileId: string;
    note?: string | null;
  };

  const state = await loadLiveState();
  const visit = state.visitRequests.find((item) => item.id === body.visitRequestId);
  if (!visit) return error('Visit request not found.', 404);

  const artisan = state.artisans.find((item) => item.id === visit.artisan_id);
  const canManage =
    session.profile.role === 'staff_admin' ||
    session.profile.id === visit.teacher_id ||
    session.profile.organization_id === visit.organization_id ||
    artisan?.user_id === session.profile.id;

  if (!canManage) return error('Forbidden.', 403);

  const client = createServiceClient();
  const updates: Record<string, unknown> = {
    status: body.status,
    updated_at: new Date().toISOString(),
  };

  const slot = state.slots.find((item) => item.id === visit.slot_id);
  if (body.status === 'rejected' && slot) {
    const { error: slotError } = await client
      .from('time_slots')
      .update({ booked_count: Math.max(0, slot.booked_count - visit.student_count) })
      .eq('id', slot.id);
    if (slotError) return error(slotError.message, 500);
  }

  const { error: updateError } = await client
    .from('visit_requests')
    .update(updates)
    .eq('id', visit.id);
  if (updateError) return error(updateError.message, 500);

  await createNotificationEvent({
    type:
      body.status === 'rejected'
        ? 'booking_rejected'
        : body.status === 'completed'
          ? 'visit_reminder'
          : 'booking_confirmed',
    title:
      body.status === 'rejected'
        ? '參訪案已婉拒'
        : body.status === 'completed'
          ? '參訪案已完成'
          : '參訪案狀態更新',
    message: body.note || `參訪案 ${visit.class_name} 狀態更新為 ${body.status}。`,
    target_profile_id: visit.teacher_id,
    related_id: visit.id,
  });

  return NextResponse.json({ success: true });
}
