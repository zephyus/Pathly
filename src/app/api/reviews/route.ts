import { NextResponse } from 'next/server';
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
  if (!session.profile) return error('Unauthorized.', 401);

  const body = (await request.json()) as {
    booking_id?: string | null;
    visit_request_id?: string | null;
    reviewer_id: string;
    rating: number;
    comment: string;
  };

  if (body.reviewer_id !== session.profile.id) return error('Cannot review as another user.', 403);
  if (!body.comment?.trim()) return error('Comment is required.');
  if (!Number.isFinite(body.rating) || body.rating < 1 || body.rating > 5) {
    return error('Rating must be between 1 and 5.');
  }

  const state = await loadLiveState();
  const duplicate = state.reviews.some(
    (review) =>
      review.reviewer_id === session.profile?.id &&
      review.booking_id === (body.booking_id ?? null) &&
      (review.visit_request_id ?? null) === (body.visit_request_id ?? null)
  );
  if (duplicate) return error('Review already exists for this visit.');

  if (body.booking_id) {
    const booking = state.bookings.find((item) => item.id === body.booking_id);
    if (!booking || booking.user_id !== session.profile.id || booking.status !== 'completed') {
      return error('Only completed personal bookings can be reviewed.');
    }
  }

  if (body.visit_request_id) {
    const visit = state.visitRequests.find((item) => item.id === body.visit_request_id);
    const isStudentParticipant = state.visitParticipants.some(
      (participant) =>
        participant.visit_request_id === body.visit_request_id &&
        participant.student_profile_id === session.profile?.id
    );
    const isTeacherOwner = visit?.teacher_id === session.profile.id;
    if (!visit || visit.status !== 'completed' || (!isStudentParticipant && !isTeacherOwner)) {
      return error('Only completed visits can be reviewed by participants or the teacher.');
    }
  }

  const review = {
    id: `review-${Date.now()}`,
    booking_id: body.booking_id ?? null,
    visit_request_id: body.visit_request_id ?? null,
    reviewer_id: session.profile.id,
    rating: Math.round(body.rating),
    comment: body.comment.trim(),
    created_at: new Date().toISOString(),
  };

  const client = createServiceClient();
  const { error: insertError } = await client.from('reviews').insert(review);
  if (insertError) return error(insertError.message, 500);
  return NextResponse.json(review, { status: 201 });
}
