import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoState } from '../src/lib/demo-data';
import {
  createVisitRequestMutation,
  submitReviewMutation,
  updateConsentMutation,
} from '../src/lib/demo-store';

test('createVisitRequestMutation reserves slot capacity and creates consent rows', () => {
  const state = createDemoState();
  const beforeSlot = state.slots.find((slot) => slot.id === 'slot-chen-2');
  assert.equal(beforeSlot?.booked_count, 0);

  const { nextState, visitRequest } = createVisitRequestMutation(
    state,
    {
      organization_id: 'org-lingya-jh',
      teacher_id: 'demo-teacher',
      artisan_id: 'art-chen',
      slot_id: 'slot-chen-2',
      class_name: '八年四班',
      student_count: 2,
      course_topic: '木工與地方文化',
      participants: [
        {
          student_name: '新學生一號',
          guardian_name: '家長甲',
          guardian_contact: 'parent.demo@pathly.local',
          grade_label: '八年四班',
        },
        {
          student_name: '新學生二號',
          guardian_name: '家長乙',
          guardian_contact: 'parent2.demo@pathly.local',
          grade_label: '八年四班',
        },
      ],
    },
    '2026-06-01T00:00:00.000Z'
  );

  assert.equal(visitRequest.status, 'pending_artisan');
  assert.equal(
    nextState.slots.find((slot) => slot.id === 'slot-chen-2')?.booked_count,
    2
  );
  assert.equal(
    nextState.visitParticipants.filter((participant) => participant.visit_request_id === visitRequest.id).length,
    2
  );
  assert.equal(
    nextState.consentRecords.filter((consent) =>
      nextState.visitParticipants.some(
        (participant) => participant.visit_request_id === visitRequest.id && participant.id === consent.participant_id
      )
    ).length,
    2
  );
});

test('updateConsentMutation releases capacity when a visit gets cancelled by parent decline', () => {
  const state = createDemoState();
  const beforeSlot = state.slots.find((slot) => slot.id === 'slot-chen-1');
  assert.equal(beforeSlot?.booked_count, 8);

  const result = updateConsentMutation(
    state,
    {
      participant_id: 'participant-2',
      status: 'declined',
      parent_profile_id: 'demo-parent-2',
      note: 'No longer available',
    },
    '2026-06-02T00:00:00.000Z'
  );

  assert.ok(result);
  assert.equal(result?.nextState.visitRequests.find((visit) => visit.id === 'visit-chen-class')?.status, 'cancelled');
  assert.equal(result?.nextState.slots.find((slot) => slot.id === 'slot-chen-1')?.booked_count, 0);
});

test('submitReviewMutation blocks unfinished visits and allows completed student reflections', () => {
  const state = createDemoState();

  assert.throws(
    () =>
      submitReviewMutation(state, {
        reviewer_id: 'demo-student',
        visit_request_id: 'visit-lin-class',
        rating: 5,
        comment: 'Great visit',
      }),
    /Only completed visits/
  );

  const { review } = submitReviewMutation(state, {
    reviewer_id: 'demo-student',
    visit_request_id: 'visit-wang-completed',
    rating: 5,
    comment: 'I learned how product teams work together.',
  });

  assert.equal(review.visit_request_id, 'visit-wang-completed');
  assert.equal(review.reviewer_id, 'demo-student');
});
