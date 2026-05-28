'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  cloneDemoState,
  createDemoState,
  DEMO_ROLE_PROFILE_IDS,
  demoDate,
  getArtisan,
  getBookingDetails,
  getNearbyArtisans,
  getNotificationsForProfile,
  getOrganization,
  getProfile,
  getSlotsForArtisan,
  getVisitRequestDetail,
  getVisitRequestsForProfile,
  listPendingVerifications,
  summarizeArtisanImpact,
  summarizeDashboardMetrics,
  type DemoState,
} from './demo-data';
import type {
  ActivityLog,
  ArtisanCategory,
  ArtisanProfile,
  Booking,
  BookingStatus,
  ConsentRecord,
  NotificationEvent,
  Organization,
  Profile,
  Review,
  TimeSlot,
  UserRole,
  VerificationStatus,
  VisitParticipant,
  VisitRequest,
  VisitRequestStatus,
} from './types';

const STORAGE_KEY = 'pathly_demo_state_v7';
const RECENT_BOOKINGS_COOKIE = 'pathly_recent_bookings_v1';
const SESSION_KEY = 'pathly_demo_session_v3';
const ROLE_KEY = 'pathly_role';
const CHANGE_EVENT = 'pathly-demo-change';

let inMemoryState: DemoState | null = null;

declare global {
  interface Window {
    __PATHLY_DEMO_STATE__?: DemoState;
  }
}

export interface DemoUser {
  id: string;
  email: string;
}

export interface NewBookingInput {
  slot_id: string;
  user_id: string;
  attendee_name: string;
  contact: string;
  group_size: number;
  grade?: string | null;
  course_topic?: string | null;
}

export interface NewSlotInput {
  artisan_id: string;
  date: string;
  start_time: string;
  end_time: string;
  max_capacity: number;
}

export interface VisitParticipantInput {
  student_name: string;
  student_profile_id?: string | null;
  guardian_name: string;
  guardian_contact: string;
  grade_label?: string | null;
}

export interface NewVisitRequestInput {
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
  participants: VisitParticipantInput[];
}

export interface ConsentMutationInput {
  participant_id: string;
  status: ConsentRecord['status'];
  parent_profile_id?: string | null;
  note?: string | null;
}

export interface UpdateArtisanProfileInput
  extends Partial<
    Pick<
      ArtisanProfile,
      | 'title'
      | 'category'
      | 'bio'
      | 'address'
      | 'tags'
      | 'years_experience'
      | 'age_range'
      | 'safety_notes'
      | 'accepts_group_booking'
      | 'requires_parent_consent'
      | 'max_group_size'
    >
  > {}

export function createBookingMutation(
  state: DemoState,
  input: NewBookingInput,
  timestamp = new Date().toISOString()
) {
  const nextState = cloneDemoState(state);
  const slot = nextState.slots.find((slotItem) => slotItem.id === input.slot_id);
  if (!slot) throw new Error('找不到這個時段');
  if (!slot.is_active) throw new Error('這個時段目前沒有開放');
  if (slot.date < demoDate(0)) throw new Error('這個時段已過期');

  const attendeeName = requiredText(input.attendee_name, '請填寫參訪者姓名');
  const contact = requiredText(input.contact, '請填寫聯絡方式');
  const userId = requiredText(input.user_id, '請先選擇身份');
  const groupSize = normalizePositiveInteger(input.group_size, '參訪人數必須是正整數');
  const remaining = Math.max(0, slot.max_capacity - slot.booked_count);
  if (groupSize > remaining) throw new Error('剩餘名額不足，請調整人數');

  const booking: Booking = {
    id: `booking-${Date.parse(timestamp) || Date.now()}`,
    slot_id: input.slot_id,
    user_id: userId,
    attendee_name: attendeeName,
    contact,
    group_size: groupSize,
    grade: optionalText(input.grade),
    course_topic: optionalText(input.course_topic),
    status: 'pending',
    note: null,
    created_at: timestamp,
    updated_at: timestamp,
  };

  slot.booked_count += groupSize;
  nextState.bookings.unshift(booking);
  nextState.notificationEvents.unshift(
    makeNotification(
      'visit_requested',
      '新的個人預約',
      `${attendeeName} 已送出 ${groupSize} 位的參訪申請。`,
      slotOwnerProfileId(nextState, slot.artisan_id),
      booking.id,
      timestamp
    )
  );

  return { nextState, booking };
}

export function updateBookingStatusMutation(
  state: DemoState,
  bookingId: string,
  status: BookingStatus,
  note?: string | null,
  timestamp = new Date().toISOString()
) {
  const nextState = cloneDemoState(state);
  const booking = nextState.bookings.find((item) => item.id === bookingId);
  if (!booking) return null;

  const previousStatus = booking.status;
  const slot = nextState.slots.find((slotItem) => slotItem.id === booking.slot_id);

  if (previousStatus === 'rejected' && status !== 'rejected' && slot) {
    const remaining = Math.max(0, slot.max_capacity - slot.booked_count);
    if (booking.group_size > remaining) throw new Error('剩餘名額不足，無法恢復這筆預約');
    slot.booked_count += booking.group_size;
  }

  if (previousStatus !== 'rejected' && status === 'rejected' && slot) {
    slot.booked_count = Math.max(0, slot.booked_count - booking.group_size);
  }

  booking.status = status;
  booking.note = status === 'rejected' ? optionalText(note) : null;
  booking.updated_at = timestamp;

  nextState.notificationEvents.unshift(
    makeNotification(
      status === 'confirmed' ? 'booking_confirmed' : 'booking_rejected',
      status === 'confirmed' ? '個人預約已確認' : '個人預約已婉拒',
      `${booking.attendee_name} 的預約狀態已更新。`,
      booking.user_id,
      booking.id,
      timestamp
    )
  );

  nextState.activityLogs.unshift(
    makeActivity(
      booking.user_id,
      `booking.${status}`,
      'booking',
      booking.id,
      booking.note,
      timestamp
    )
  );

  return { nextState, booking };
}

export function createSlotMutation(
  state: DemoState,
  input: NewSlotInput,
  timestamp = new Date().toISOString()
) {
  const nextState = cloneDemoState(state);
  const artisanId = requiredText(input.artisan_id, '找不到職人資料');
  const artisan = nextState.artisans.find((item) => item.id === artisanId);
  if (!artisan) throw new Error('找不到職人資料');

  const date = requiredText(input.date, '請選擇日期');
  if (date < demoDate(0)) throw new Error('不能新增過去日期的時段');

  const startTime = requiredTime(input.start_time, '請填寫開始時間');
  const endTime = requiredTime(input.end_time, '請填寫結束時間');
  if (startTime >= endTime) throw new Error('結束時間必須晚於開始時間');

  const maxCapacity = normalizePositiveInteger(input.max_capacity, '最大人數必須是正整數');
  if (maxCapacity > 50) throw new Error('單一時段最多 50 人');

  const slot: TimeSlot = {
    id: `slot-${Date.parse(timestamp) || Date.now()}`,
    artisan_id: artisanId,
    date,
    start_time: startTime,
    end_time: endTime,
    max_capacity: maxCapacity,
    booked_count: 0,
    is_active: true,
    created_at: timestamp,
  };

  nextState.slots.push(slot);
  return { nextState, slot };
}

export function legacyCreateVisitRequestMutation(
  state: DemoState,
  input: NewVisitRequestInput,
  timestamp = new Date().toISOString()
) {
  const nextState = cloneDemoState(state);
  const organization = nextState.organizations.find((item) => item.id === input.organization_id);
  if (!organization) throw new Error('找不到學校資料');

  const teacher = nextState.profiles.find((item) => item.id === input.teacher_id);
  if (!teacher || (teacher.role !== 'teacher' && teacher.role !== 'school_admin')) {
    throw new Error('找不到老師身份');
  }

  const artisan = nextState.artisans.find((item) => item.id === input.artisan_id);
  if (!artisan) throw new Error('找不到職人資料');
  if (artisan.verification_status !== 'approved') {
    throw new Error('職人尚未通過審核');
  }

  const slot = nextState.slots.find((item) => item.id === input.slot_id);
  if (!slot) throw new Error('找不到參訪時段');
  if (!slot.is_active || slot.date < demoDate(0)) throw new Error('這個時段無法建立參訪案');

  const className = requiredText(input.class_name, '請填寫班級名稱');
  const participants = input.participants
    .map((participantItem, index) => ({
      ...participantItem,
      student_name: requiredText(participantItem.student_name, `請填寫第 ${index + 1} 位學生姓名`),
      guardian_name: requiredText(participantItem.guardian_name, `請填寫第 ${index + 1} 位家長姓名`),
      guardian_contact: requiredText(participantItem.guardian_contact, `請填寫第 ${index + 1} 位家長聯絡方式`),
      grade_label: optionalText(participantItem.grade_label),
      student_profile_id: participantItem.student_profile_id ?? null,
    }))
    .filter(Boolean);
  if (participants.length === 0) throw new Error('請至少填寫一位學生名單');

  const studentCount = normalizePositiveInteger(input.student_count, '學生人數必須是正整數');
  if (participants.length > studentCount) throw new Error('學生名單數量不可超過學生人數');
  if (studentCount > artisan.max_group_size) throw new Error('這位職人的可接待人數不足');

  const remaining = Math.max(0, slot.max_capacity - slot.booked_count);
  if (studentCount > remaining) throw new Error('此時段剩餘容量不足');

  const visitRequest: VisitRequest = {
    id: `visit-${Date.parse(timestamp) || Date.now()}`,
    organization_id: organization.id,
    teacher_id: teacher.id,
    artisan_id: artisan.id,
    slot_id: slot.id,
    class_name: className,
    student_count: studentCount,
    course_topic: optionalText(input.course_topic),
    transport_notes: optionalText(input.transport_notes),
    safety_notes: optionalText(input.safety_notes),
    status: 'pending_artisan',
    consent_deadline: input.consent_deadline ?? `${slot.date}T18:00:00.000Z`,
    created_at: timestamp,
    updated_at: timestamp,
  };

  slot.booked_count += studentCount;
  nextState.visitRequests.unshift(visitRequest);

  const createdParticipants: VisitParticipant[] = participants.map((participantItem, index) => ({
    id: `participant-${Date.parse(timestamp) || Date.now()}-${index}`,
    visit_request_id: visitRequest.id,
    student_name: participantItem.student_name,
    student_profile_id: participantItem.student_profile_id,
    guardian_name: participantItem.guardian_name,
    guardian_contact: participantItem.guardian_contact,
    grade_label: participantItem.grade_label ?? null,
    created_at: timestamp,
  }));
  nextState.visitParticipants.unshift(...createdParticipants);

  const consentRecords: ConsentRecord[] = createdParticipants.map((participantItem, index) => ({
    id: `consent-${Date.parse(timestamp) || Date.now()}-${index}`,
    participant_id: participantItem.id,
    parent_profile_id: findParentProfileId(nextState, participantItem.guardian_contact),
    status: 'pending',
    responded_at: null,
    note: null,
    created_at: timestamp,
  }));
  nextState.consentRecords.unshift(...consentRecords);

  nextState.notificationEvents.unshift(
    makeNotification(
      'visit_requested',
      '新的班級參訪案',
      `${teacher.name ?? '老師'} 建立了 ${className} 的參訪申請。`,
      slotOwnerProfileId(nextState, artisan.id),
      visitRequest.id,
      timestamp
    )
  );
  nextState.activityLogs.unshift(
    makeActivity(teacher.id, 'visit_request.created', 'visit_request', visitRequest.id, className, timestamp)
  );

  return { nextState, visitRequest };
}

export function createVisitRequestMutation(
  state: DemoState,
  input: NewVisitRequestInput,
  timestamp = new Date().toISOString()
) {
  const nextState = cloneDemoState(state);
  const organization = nextState.organizations.find((item) => item.id === input.organization_id);
  if (!organization) throw new Error('Organization not found.');

  const teacher = nextState.profiles.find((item) => item.id === input.teacher_id);
  if (!teacher || (teacher.role !== 'teacher' && teacher.role !== 'school_admin')) {
    throw new Error('A teacher or school admin account is required.');
  }

  const artisan = nextState.artisans.find((item) => item.id === input.artisan_id);
  if (!artisan) throw new Error('Artisan profile not found.');
  if (artisan.verification_status !== 'approved') {
    throw new Error('Only approved artisans can receive visit requests.');
  }

  const slot = nextState.slots.find((item) => item.id === input.slot_id);
  if (!slot) throw new Error('Time slot not found.');
  if (!slot.is_active || slot.date < demoDate(0)) {
    throw new Error('This time slot is no longer available.');
  }

  const className = requiredText(input.class_name, 'Class name is required.');
  const participants = input.participants.map((participantItem, index) => ({
    ...participantItem,
    student_name: requiredText(participantItem.student_name, `Student ${index + 1} name is required.`),
    guardian_name: requiredText(participantItem.guardian_name, `Guardian ${index + 1} name is required.`),
    guardian_contact: requiredText(
      participantItem.guardian_contact,
      `Guardian ${index + 1} contact is required.`
    ),
    grade_label: optionalText(participantItem.grade_label),
    student_profile_id: participantItem.student_profile_id ?? null,
  }));

  if (participants.length === 0) {
    throw new Error('At least one participant is required.');
  }

  const studentCount = normalizePositiveInteger(input.student_count, 'Student count must be a positive integer.');
  if (participants.length > studentCount) {
    throw new Error('Participant list is larger than the requested student count.');
  }
  if (studentCount > artisan.max_group_size) {
    throw new Error('Student count exceeds the artisan group limit.');
  }

  const remaining = Math.max(0, slot.max_capacity - slot.booked_count);
  if (studentCount > remaining) {
    throw new Error('Not enough remaining capacity for this visit request.');
  }

  const visitRequest: VisitRequest = {
    id: `visit-${Date.parse(timestamp) || Date.now()}`,
    organization_id: organization.id,
    teacher_id: teacher.id,
    artisan_id: artisan.id,
    slot_id: slot.id,
    class_name: className,
    student_count: studentCount,
    course_topic: optionalText(input.course_topic),
    transport_notes: optionalText(input.transport_notes),
    safety_notes: optionalText(input.safety_notes),
    status: 'pending_artisan',
    consent_deadline: input.consent_deadline ?? `${slot.date}T18:00:00.000Z`,
    created_at: timestamp,
    updated_at: timestamp,
  };

  slot.booked_count += studentCount;
  nextState.visitRequests.unshift(visitRequest);

  const createdParticipants: VisitParticipant[] = participants.map((participantItem, index) => ({
    id: `participant-${Date.parse(timestamp) || Date.now()}-${index}`,
    visit_request_id: visitRequest.id,
    student_name: participantItem.student_name,
    student_profile_id: participantItem.student_profile_id,
    guardian_name: participantItem.guardian_name,
    guardian_contact: participantItem.guardian_contact,
    grade_label: participantItem.grade_label ?? null,
    created_at: timestamp,
  }));
  nextState.visitParticipants.unshift(...createdParticipants);

  const consentRecords: ConsentRecord[] = createdParticipants.map((participantItem, index) => ({
    id: `consent-${Date.parse(timestamp) || Date.now()}-${index}`,
    participant_id: participantItem.id,
    parent_profile_id: findParentProfileId(nextState, participantItem.guardian_contact),
    status: 'pending',
    responded_at: null,
    note: null,
    created_at: timestamp,
  }));
  nextState.consentRecords.unshift(...consentRecords);

  nextState.notificationEvents.unshift(
    makeNotification(
      'visit_requested',
      '新的班級參訪申請',
      `${teacher.name ?? '帶隊老師'} 已送出 ${className} 的參訪申請。`,
      slotOwnerProfileId(nextState, artisan.id),
      visitRequest.id,
      timestamp
    )
  );
  nextState.activityLogs.unshift(
    makeActivity(teacher.id, 'visit_request.created', 'visit_request', visitRequest.id, className, timestamp)
  );

  return { nextState, visitRequest };
}

export function legacyUpdateVisitRequestStatusMutation(
  state: DemoState,
  visitRequestId: string,
  status: VisitRequestStatus,
  actorProfileId: string,
  note?: string | null,
  timestamp = new Date().toISOString()
) {
  const nextState = cloneDemoState(state);
  const visitRequest = nextState.visitRequests.find((item) => item.id === visitRequestId);
  if (!visitRequest) return null;

  visitRequest.status = status;
  visitRequest.updated_at = timestamp;

  const teacher = nextState.profiles.find((item) => item.id === visitRequest.teacher_id);
  const artisanProfileId = slotOwnerProfileId(nextState, visitRequest.artisan_id);

  if (status === 'confirmed') {
    nextState.notificationEvents.unshift(
      makeNotification(
        'booking_confirmed',
        '班級參訪已確認',
        `${teacher?.name ?? '老師'} 的 ${visitRequest.class_name} 參訪案已確認。`,
        visitRequest.teacher_id,
        visitRequest.id,
        timestamp
      )
    );
  } else if (status === 'rejected') {
    const slot = nextState.slots.find((item) => item.id === visitRequest.slot_id);
    if (slot) {
      slot.booked_count = Math.max(0, slot.booked_count - visitRequest.student_count);
    }
    nextState.notificationEvents.unshift(
      makeNotification(
        'booking_rejected',
        '班級參訪已婉拒',
        note || `${visitRequest.class_name} 的參訪案已被婉拒。`,
        visitRequest.teacher_id,
        visitRequest.id,
        timestamp
      )
    );
  } else if (status === 'consent_pending') {
    nextState.notificationEvents.unshift(
      makeNotification(
        'consent_requested',
        '請完成家長同意',
        `${visitRequest.class_name} 已進入家長同意階段。`,
        visitRequest.teacher_id,
        visitRequest.id,
        timestamp
      )
    );
  }

  nextState.activityLogs.unshift(
    makeActivity(actorProfileId, `visit_request.${status}`, 'visit_request', visitRequest.id, note ?? null, timestamp)
  );
  if (artisanProfileId) {
    nextState.notificationEvents.unshift(
      makeNotification(
        'visit_reminder',
        '參訪案狀態已更新',
        `${visitRequest.class_name} 狀態更新為 ${status}。`,
        artisanProfileId,
        visitRequest.id,
        timestamp
      )
    );
  }

  return { nextState, visitRequest };
}

export function updateVisitRequestStatusMutation(
  state: DemoState,
  visitRequestId: string,
  status: VisitRequestStatus,
  actorProfileId: string,
  note?: string | null,
  timestamp = new Date().toISOString()
) {
  const nextState = cloneDemoState(state);
  const visitRequest = nextState.visitRequests.find((item) => item.id === visitRequestId);
  if (!visitRequest) return null;

  visitRequest.status = status;
  visitRequest.updated_at = timestamp;

  const teacher = nextState.profiles.find((item) => item.id === visitRequest.teacher_id);
  const artisanProfileId = slotOwnerProfileId(nextState, visitRequest.artisan_id);

  if (status === 'confirmed') {
    nextState.notificationEvents.unshift(
      makeNotification(
        'booking_confirmed',
        '班級參訪已確認',
        `${teacher?.name ?? '帶隊老師'} 的 ${visitRequest.class_name} 參訪已確認。`,
        visitRequest.teacher_id,
        visitRequest.id,
        timestamp
      )
    );
  } else if (status === 'rejected') {
    const slot = nextState.slots.find((item) => item.id === visitRequest.slot_id);
    if (slot) {
      slot.booked_count = Math.max(0, slot.booked_count - visitRequest.student_count);
    }
    nextState.notificationEvents.unshift(
      makeNotification(
        'booking_rejected',
        '班級參訪未通過',
        note || `${visitRequest.class_name} 的參訪申請未通過。`,
        visitRequest.teacher_id,
        visitRequest.id,
        timestamp
      )
    );
  } else if (status === 'consent_pending') {
    nextState.notificationEvents.unshift(
      makeNotification(
        'consent_requested',
        '已送出家長同意通知',
        `${visitRequest.class_name} 正在等待家長同意。`,
        visitRequest.teacher_id,
        visitRequest.id,
        timestamp
      )
    );
  }

  nextState.activityLogs.unshift(
    makeActivity(actorProfileId, `visit_request.${status}`, 'visit_request', visitRequest.id, note ?? null, timestamp)
  );
  if (artisanProfileId) {
    nextState.notificationEvents.unshift(
      makeNotification(
        'visit_reminder',
        '班級參訪狀態更新',
        `${visitRequest.class_name} 的申請狀態已更新為 ${status}。`,
        artisanProfileId,
        visitRequest.id,
        timestamp
      )
    );
  }

  return { nextState, visitRequest };
}

export function legacyUpdateConsentMutation(
  state: DemoState,
  input: ConsentMutationInput,
  timestamp = new Date().toISOString()
) {
  const nextState = cloneDemoState(state);
  const consentRecord = nextState.consentRecords.find((item) => item.participant_id === input.participant_id);
  if (!consentRecord) return null;

  consentRecord.status = input.status;
  consentRecord.note = optionalText(input.note);
  consentRecord.parent_profile_id = input.parent_profile_id ?? consentRecord.parent_profile_id;
  consentRecord.responded_at = timestamp;

  const participantItem = nextState.visitParticipants.find((item) => item.id === input.participant_id);
  const visitRequest = participantItem
    ? nextState.visitRequests.find((item) => item.id === participantItem.visit_request_id)
    : null;

  if (visitRequest) {
    const previousStatus = visitRequest.status;
    const consents = nextState.consentRecords.filter((item) =>
      nextState.visitParticipants.some(
        (participant) => participant.visit_request_id === visitRequest.id && participant.id === item.participant_id
      )
    );
    const hasPending = consents.some((item) => item.status === 'pending');
    const hasDeclined = consents.some((item) => item.status === 'declined');
    if (hasDeclined) {
      visitRequest.status = 'cancelled';
    } else if (!hasPending) {
      visitRequest.status = 'confirmed';
    } else {
      visitRequest.status = 'consent_pending';
    }
    visitRequest.updated_at = timestamp;

    const slot = nextState.slots.find((item) => item.id === visitRequest.slot_id);
    if (slot && previousStatus !== visitRequest.status) {
      if (previousStatus !== 'cancelled' && visitRequest.status === 'cancelled') {
        slot.booked_count = Math.max(0, slot.booked_count - visitRequest.student_count);
      }
      if (previousStatus === 'cancelled' && visitRequest.status !== 'cancelled') {
        const remaining = Math.max(0, slot.max_capacity - slot.booked_count);
        if (remaining < visitRequest.student_count) {
          throw new Error('Not enough capacity to restore this visit request.');
        }
        slot.booked_count += visitRequest.student_count;
      }
    }

    nextState.notificationEvents.unshift(
      makeNotification(
        'consent_completed',
        input.status === 'approved' ? '家長已完成同意' : '家長婉拒參與',
        `${participantItem?.guardian_name ?? '家長'} 已更新 ${participantItem?.student_name ?? '學生'} 的同意狀態。`,
        visitRequest.teacher_id,
        visitRequest.id,
        timestamp
      )
    );
  }

  return { nextState, consentRecord };
}

export function updateConsentMutation(
  state: DemoState,
  input: ConsentMutationInput,
  timestamp = new Date().toISOString()
) {
  const nextState = cloneDemoState(state);
  const consentRecord = nextState.consentRecords.find((item) => item.participant_id === input.participant_id);
  if (!consentRecord) return null;

  consentRecord.status = input.status;
  consentRecord.note = optionalText(input.note);
  consentRecord.parent_profile_id = input.parent_profile_id ?? consentRecord.parent_profile_id;
  consentRecord.responded_at = timestamp;

  const participantItem = nextState.visitParticipants.find((item) => item.id === input.participant_id);
  const visitRequest = participantItem
    ? nextState.visitRequests.find((item) => item.id === participantItem.visit_request_id)
    : null;

  if (visitRequest) {
    const previousStatus = visitRequest.status;
    const consentParticipantIds = new Set(
      nextState.visitParticipants
        .filter((participant) => participant.visit_request_id === visitRequest.id)
        .map((participant) => participant.id)
    );
    const consents = nextState.consentRecords.filter((item) => consentParticipantIds.has(item.participant_id));
    const hasPending = consents.some((item) => item.status === 'pending');
    const hasDeclined = consents.some((item) => item.status === 'declined');

    if (hasDeclined) {
      visitRequest.status = 'cancelled';
    } else if (!hasPending) {
      visitRequest.status = 'confirmed';
    } else {
      visitRequest.status = 'consent_pending';
    }
    visitRequest.updated_at = timestamp;

    const slot = nextState.slots.find((item) => item.id === visitRequest.slot_id);
    if (slot && previousStatus !== visitRequest.status) {
      if (previousStatus !== 'cancelled' && visitRequest.status === 'cancelled') {
        slot.booked_count = Math.max(0, slot.booked_count - visitRequest.student_count);
      }
      if (previousStatus === 'cancelled' && visitRequest.status !== 'cancelled') {
        const remaining = Math.max(0, slot.max_capacity - slot.booked_count);
        if (remaining < visitRequest.student_count) {
          throw new Error('Not enough capacity to restore this visit request.');
        }
        slot.booked_count += visitRequest.student_count;
      }
    }

    nextState.notificationEvents.unshift(
      makeNotification(
        'consent_completed',
        input.status === 'approved' ? '家長已同意參訪' : '家長未同意參訪',
        `${participantItem?.guardian_name ?? '家長'} 已回覆 ${participantItem?.student_name ?? '學生'} 的參訪同意。`,
        visitRequest.teacher_id,
        visitRequest.id,
        timestamp
      )
    );
  }

  return { nextState, consentRecord };
}

export function legacyUpdateArtisanVerificationMutation(
  state: DemoState,
  artisanId: string,
  status: VerificationStatus,
  reviewerId: string,
  note?: string | null,
  timestamp = new Date().toISOString()
) {
  const nextState = cloneDemoState(state);
  const artisan = nextState.artisans.find((item) => item.id === artisanId);
  const verification = nextState.artisanVerifications.find((item) => item.artisan_id === artisanId);
  if (!artisan || !verification) return null;

  artisan.verification_status = status;
  artisan.verified = status === 'approved';
  artisan.updated_at = timestamp;
  verification.status = status;
  verification.reviewer_id = reviewerId;
  verification.note = optionalText(note);
  verification.reviewed_at = timestamp;

  nextState.notificationEvents.unshift(
    makeNotification(
      'visit_reminder',
      '職人審核狀態更新',
      `你的職人資料目前狀態為 ${status}。`,
      artisan.user_id,
      artisan.id,
      timestamp
    )
  );

  return { nextState, artisan, verification };
}

export function updateArtisanVerificationMutation(
  state: DemoState,
  artisanId: string,
  status: VerificationStatus,
  reviewerId: string,
  note?: string | null,
  timestamp = new Date().toISOString()
) {
  const nextState = cloneDemoState(state);
  const artisan = nextState.artisans.find((item) => item.id === artisanId);
  const verification = nextState.artisanVerifications.find((item) => item.artisan_id === artisanId);
  if (!artisan || !verification) return null;

  artisan.verification_status = status;
  artisan.verified = status === 'approved';
  artisan.updated_at = timestamp;
  verification.status = status;
  verification.reviewer_id = reviewerId;
  verification.note = optionalText(note);
  verification.reviewed_at = timestamp;

  nextState.notificationEvents.unshift(
    makeNotification(
      'visit_reminder',
      '職人審核狀態更新',
      `你的職人資料審核狀態已更新為 ${status}。`,
      artisan.user_id,
      artisan.id,
      timestamp
    )
  );

  return { nextState, artisan, verification };
}

export function legacySubmitReviewMutation(
  state: DemoState,
  input: {
    booking_id?: string | null;
    visit_request_id?: string | null;
    reviewer_id: string;
    rating: number;
    comment: string;
  },
  timestamp = new Date().toISOString()
) {
  const nextState = cloneDemoState(state);
  const rating = Math.max(1, Math.min(5, Math.round(input.rating)));
  const reviewer = nextState.profiles.find((item) => item.id === input.reviewer_id);
  if (!reviewer) throw new Error('Reviewer profile not found.');
  const trimmedComment = input.comment.trim();
  if (!trimmedComment) throw new Error('Review comment is required.');
  const comment = requiredText(input.comment, '請填寫心得內容');

  const exists = nextState.reviews.some(
    (reviewItem) =>
      reviewItem.reviewer_id === input.reviewer_id &&
      reviewItem.booking_id === (input.booking_id ?? null) &&
      (reviewItem.visit_request_id ?? null) === (input.visit_request_id ?? null)
  );
  if (exists) throw new Error('這筆參訪已留下心得');

  if (!input.booking_id && !input.visit_request_id) {
    throw new Error('A completed booking or visit request is required.');
  }

  if (input.booking_id) {
    const booking = nextState.bookings.find((item) => item.id === input.booking_id);
    if (!booking || booking.status !== 'completed' || booking.user_id !== reviewer.id) {
      throw new Error('Only completed personal bookings can be reviewed.');
    }
  }

  if (input.visit_request_id) {
    const visitRequest = nextState.visitRequests.find((item) => item.id === input.visit_request_id);
    const isStudentParticipant = nextState.visitParticipants.some(
      (participant) =>
        participant.visit_request_id === input.visit_request_id &&
        participant.student_profile_id === reviewer.id
    );
    const isTeacherOwner = visitRequest?.teacher_id === reviewer.id;
    if (
      !visitRequest ||
      visitRequest.status !== 'completed' ||
      (!isStudentParticipant && !isTeacherOwner)
    ) {
      throw new Error('Only completed visits can be reviewed by participants or the teacher.');
    }
  }

  const review: Review = {
    id: `review-${Date.parse(timestamp) || Date.now()}`,
    booking_id: input.booking_id ?? null,
    visit_request_id: input.visit_request_id ?? null,
    reviewer_id: input.reviewer_id,
    rating,
    comment,
    created_at: timestamp,
  };
  nextState.reviews.unshift(review);
  return { nextState, review };
}

export function submitReviewMutation(
  state: DemoState,
  input: {
    booking_id?: string | null;
    visit_request_id?: string | null;
    reviewer_id: string;
    rating: number;
    comment: string;
  },
  timestamp = new Date().toISOString()
) {
  const nextState = cloneDemoState(state);
  const rating = Math.max(1, Math.min(5, Math.round(input.rating)));
  const reviewer = nextState.profiles.find((item) => item.id === input.reviewer_id);
  if (!reviewer) throw new Error('Reviewer profile not found.');
  const comment = requiredText(input.comment, 'Review comment is required.');

  const exists = nextState.reviews.some(
    (reviewItem) =>
      reviewItem.reviewer_id === input.reviewer_id &&
      reviewItem.booking_id === (input.booking_id ?? null) &&
      (reviewItem.visit_request_id ?? null) === (input.visit_request_id ?? null)
  );
  if (exists) throw new Error('A review already exists for this visit.');

  if (!input.booking_id && !input.visit_request_id) {
    throw new Error('A completed booking or visit request is required.');
  }

  if (input.booking_id) {
    const booking = nextState.bookings.find((item) => item.id === input.booking_id);
    if (!booking || booking.status !== 'completed' || booking.user_id !== reviewer.id) {
      throw new Error('Only completed personal bookings can be reviewed.');
    }
  }

  if (input.visit_request_id) {
    const visitRequest = nextState.visitRequests.find((item) => item.id === input.visit_request_id);
    const isStudentParticipant = nextState.visitParticipants.some(
      (participant) =>
        participant.visit_request_id === input.visit_request_id &&
        participant.student_profile_id === reviewer.id
    );
    const isTeacherOwner = visitRequest?.teacher_id === reviewer.id;
    if (!visitRequest || visitRequest.status !== 'completed' || (!isStudentParticipant && !isTeacherOwner)) {
      throw new Error('Only completed visits can be reviewed by participants or the teacher.');
    }
  }

  const review: Review = {
    id: `review-${Date.parse(timestamp) || Date.now()}`,
    booking_id: input.booking_id ?? null,
    visit_request_id: input.visit_request_id ?? null,
    reviewer_id: input.reviewer_id,
    rating,
    comment,
    created_at: timestamp,
  };
  nextState.reviews.unshift(review);
  return { nextState, review };
}

export function legacyExportVisitRequestCsv(state: DemoState, visitRequestId: string) {
  const detail = getVisitRequestDetail(state, visitRequestId);
  if (!detail) throw new Error('找不到參訪案');

  const rows = [
    ['參訪案編號', detail.id],
    ['學校', detail.organization?.name ?? ''],
    ['班級', detail.class_name],
    ['職人', detail.artisan_profile?.name ?? ''],
    ['職稱', detail.artisan?.title ?? ''],
    ['日期', detail.slot?.date ?? ''],
    ['時段', detail.slot ? `${detail.slot.start_time}-${detail.slot.end_time}` : ''],
    ['主題', detail.course_topic ?? ''],
    ['狀態', detail.status],
    ['學生人數', String(detail.student_count)],
    [],
    ['學生姓名', '家長姓名', '家長聯絡方式', '同意狀態'],
    ...detail.participants.map((participantItem) => {
      const consentRecord = detail.consents.find((item) => item.participant_id === participantItem.id);
      return [
        participantItem.student_name,
        participantItem.guardian_name,
        participantItem.guardian_contact,
        consentRecord?.status ?? 'pending',
      ];
    }),
  ];

  return rows
    .map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(','))
    .join('\n');
}

export function exportVisitRequestCsv(state: DemoState, visitRequestId: string) {
  const detail = getVisitRequestDetail(state, visitRequestId);
  if (!detail) throw new Error('Visit request not found.');

  const rows = [
    ['Visit Request ID', detail.id],
    ['Organization', detail.organization?.name ?? ''],
    ['Class Name', detail.class_name],
    ['Artisan', detail.artisan_profile?.name ?? ''],
    ['Role', detail.artisan?.title ?? ''],
    ['Visit Date', detail.slot?.date ?? ''],
    ['Visit Time', detail.slot ? `${detail.slot.start_time}-${detail.slot.end_time}` : ''],
    ['Course Topic', detail.course_topic ?? ''],
    ['Status', detail.status],
    ['Student Count', String(detail.student_count)],
    [],
    ['Student Name', 'Guardian Name', 'Guardian Contact', 'Consent Status'],
    ...detail.participants.map((participantItem) => {
      const consentRecord = detail.consents.find((item) => item.participant_id === participantItem.id);
      return [
        participantItem.student_name,
        participantItem.guardian_name,
        participantItem.guardian_contact,
        consentRecord?.status ?? 'pending',
      ];
    }),
  ];

  return rows
    .map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(','))
    .join('\n');
}

export function getDemoStateSnapshot(): DemoState {
  if (typeof window === 'undefined') return createDemoState();
  if (window.__PATHLY_DEMO_STATE__) {
    window.__PATHLY_DEMO_STATE__ = mergeRememberedBookings(window.__PATHLY_DEMO_STATE__);
    return window.__PATHLY_DEMO_STATE__;
  }
  if (inMemoryState) {
    inMemoryState = mergeRememberedBookings(inMemoryState);
    return inMemoryState;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initialState = createDemoState();
    saveDemoStateSnapshot(initialState);
    return mergeRememberedBookings(initialState);
  }

  try {
    const parsed = JSON.parse(raw) as DemoState;
    if (!parsed.profiles || !parsed.artisans || !parsed.slots || !parsed.bookings || !parsed.visitRequests) {
      throw new Error('Invalid demo state');
    }
    const merged = mergeRememberedBookings(parsed);
    inMemoryState = merged;
    return merged;
  } catch {
    const freshState = createDemoState();
    saveDemoStateSnapshot(freshState);
    return mergeRememberedBookings(freshState);
  }
}

export function saveDemoStateSnapshot(state: DemoState) {
  inMemoryState = state;
  if (typeof window === 'undefined') return;
  window.__PATHLY_DEMO_STATE__ = state;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function notifyDemoChange() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function resetDemoState() {
  const state = createDemoState();
  saveDemoStateSnapshot(state);
  clearRememberedBookings();
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(SESSION_KEY, DEMO_ROLE_PROFILE_IDS.student);
    window.localStorage.setItem(ROLE_KEY, 'student');
  }
  notifyDemoChange();
  return state;
}

export function getCurrentDemoProfile(): Profile | null {
  const state = getDemoStateSnapshot();
  if (typeof window === 'undefined') return getProfile(state, DEMO_ROLE_PROFILE_IDS.student);

  const storedId = window.localStorage.getItem(SESSION_KEY);
  if (storedId) {
    const profile = getProfile(state, storedId);
    if (profile) return profile;
  }

  const role = (window.localStorage.getItem(ROLE_KEY) as UserRole | null) ?? 'student';
  const fallbackId = DEMO_ROLE_PROFILE_IDS[role] ?? DEMO_ROLE_PROFILE_IDS.student;
  window.localStorage.setItem(SESSION_KEY, fallbackId);
  return getProfile(state, fallbackId);
}

export function setDemoRole(
  role: UserRole,
  patch?: Partial<Pick<Profile, 'name' | 'email' | 'phone' | 'organization_id'>>
) {
  const state = cloneDemoState(getDemoStateSnapshot());
  const profileId = DEMO_ROLE_PROFILE_IDS[role] ?? DEMO_ROLE_PROFILE_IDS.student;
  const profileIndex = state.profiles.findIndex((profile) => profile.id === profileId);

  if (profileIndex >= 0 && patch) {
    state.profiles[profileIndex] = {
      ...state.profiles[profileIndex],
      ...patch,
      role,
      updated_at: new Date().toISOString(),
    };
    saveDemoStateSnapshot(state);
  } else if (profileIndex < 0) {
    state.profiles.push({
      id: profileId,
      email: patch?.email || `${role}@pathly.local`,
      name: patch?.name || 'Demo User',
      role,
      phone: patch?.phone || null,
      avatar_url: null,
      organization_id: patch?.organization_id || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    saveDemoStateSnapshot(state);
  }

  if (typeof window !== 'undefined') {
    window.localStorage.setItem(ROLE_KEY, role);
    window.localStorage.setItem(SESSION_KEY, profileId);
  }
  notifyDemoChange();
  return getProfile(state, profileId);
}

export function useDemoSession() {
  const [profile, setProfile] = useState<Profile | null>(() =>
    getProfile(createDemoState(), DEMO_ROLE_PROFILE_IDS.student)
  );
  const [state, setState] = useState<DemoState>(() => createDemoState());

  const refresh = useCallback(() => {
    setState(getDemoStateSnapshot());
    setProfile(getCurrentDemoProfile());
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener(CHANGE_EVENT, refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener(CHANGE_EVENT, refresh);
    };
  }, [refresh]);

  const user = useMemo<DemoUser | null>(() => {
    if (!profile) return null;
    return { id: profile.id, email: profile.email };
  }, [profile]);

  const organization = useMemo<Organization | null>(
    () => (profile?.organization_id ? getOrganization(state, profile.organization_id) : null),
    [profile?.organization_id, state]
  );

  return { user, profile, organization, state, loading: false, refresh };
}

export function useDemoData() {
  const [state, setState] = useState<DemoState>(() => createDemoState());

  const refresh = useCallback(() => {
    setState(getDemoStateSnapshot());
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener(CHANGE_EVENT, refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener(CHANGE_EVENT, refresh);
    };
  }, [refresh]);

  const commit = useCallback((nextState: DemoState) => {
    saveDemoStateSnapshot(nextState);
    setState(nextState);
    notifyDemoChange();
  }, []);

  const addBooking = useCallback(
    (input: NewBookingInput) => {
      const { nextState, booking } = createBookingMutation(getDemoStateSnapshot(), input);
      rememberBooking(booking);
      commit(nextState);
      return booking;
    },
    [commit]
  );

  const updateBookingStatus = useCallback(
    (bookingId: string, status: BookingStatus, note?: string | null) => {
      const result = updateBookingStatusMutation(getDemoStateSnapshot(), bookingId, status, note);
      if (!result) return;
      rememberBooking(result.booking);
      commit(result.nextState);
    },
    [commit]
  );

  const addSlot = useCallback(
    (input: NewSlotInput) => {
      const { nextState, slot } = createSlotMutation(getDemoStateSnapshot(), input);
      commit(nextState);
      return slot;
    },
    [commit]
  );

  const createVisitRequest = useCallback(
    (input: NewVisitRequestInput) => {
      const { nextState, visitRequest } = createVisitRequestMutation(getDemoStateSnapshot(), input);
      commit(nextState);
      return visitRequest;
    },
    [commit]
  );

  const updateVisitRequestStatus = useCallback(
    (visitRequestId: string, status: VisitRequestStatus, actorProfileId: string, note?: string | null) => {
      const result = updateVisitRequestStatusMutation(
        getDemoStateSnapshot(),
        visitRequestId,
        status,
        actorProfileId,
        note
      );
      if (!result) return;
      commit(result.nextState);
    },
    [commit]
  );

  const updateConsent = useCallback(
    (input: ConsentMutationInput) => {
      const result = updateConsentMutation(getDemoStateSnapshot(), input);
      if (!result) return;
      commit(result.nextState);
    },
    [commit]
  );

  const toggleSlot = useCallback(
    (slotId: string) => {
      const nextState = cloneDemoState(getDemoStateSnapshot());
      const slot = nextState.slots.find((slotItem) => slotItem.id === slotId);
      if (!slot) return;
      slot.is_active = !slot.is_active;
      commit(nextState);
    },
    [commit]
  );

  const removeSlot = useCallback(
    (slotId: string) => {
      const nextState = cloneDemoState(getDemoStateSnapshot());
      const hasBookings =
        nextState.bookings.some((bookingItem) => bookingItem.slot_id === slotId) ||
        nextState.visitRequests.some((visitRequestItem) => visitRequestItem.slot_id === slotId);
      if (hasBookings) {
        const slot = nextState.slots.find((slotItem) => slotItem.id === slotId);
        if (slot) slot.is_active = false;
      } else {
        nextState.slots = nextState.slots.filter((slotItem) => slotItem.id !== slotId);
      }
      commit(nextState);
    },
    [commit]
  );

  const updateArtisanProfile = useCallback(
    (artisanId: string, patch: UpdateArtisanProfileInput) => {
      const nextState = cloneDemoState(getDemoStateSnapshot());
      const index = nextState.artisans.findIndex((artisan) => artisan.id === artisanId);
      if (index < 0) return;
      nextState.artisans[index] = {
        ...nextState.artisans[index],
        ...patch,
        updated_at: new Date().toISOString(),
      };
      commit(nextState);
    },
    [commit]
  );

  const updateArtisanVerification = useCallback(
    (artisanId: string, status: VerificationStatus, reviewerId: string, note?: string | null) => {
      const result = updateArtisanVerificationMutation(
        getDemoStateSnapshot(),
        artisanId,
        status,
        reviewerId,
        note
      );
      if (!result) return;
      commit(result.nextState);
    },
    [commit]
  );

  const addReview = useCallback(
    (
      reviewerId: string,
      rating: number,
      comment: string,
      options?: { booking_id?: string | null; visit_request_id?: string | null }
    ) => {
      const { nextState, review } = submitReviewMutation(getDemoStateSnapshot(), {
        booking_id: options?.booking_id ?? null,
        visit_request_id: options?.visit_request_id ?? null,
        reviewer_id: reviewerId,
        rating,
        comment,
      });
      commit(nextState);
      return review;
    },
    [commit]
  );

  return {
    state,
    refresh,
    addBooking,
    updateBookingStatus,
    addSlot,
    toggleSlot,
    removeSlot,
    createVisitRequest,
    updateVisitRequestStatus,
    updateConsent,
    updateArtisanProfile,
    updateArtisanVerification,
    addReview,
    exportVisitRequestCsv: (visitRequestId: string) => exportVisitRequestCsv(state, visitRequestId),
    getProfile: (id: string) => getProfile(state, id),
    getOrganization: (id: string) => getOrganization(state, id),
    getArtisan: (id: string) => getArtisan(state, id),
    getSlotsForArtisan: (artisanId: string, includeInactive = false) =>
      getSlotsForArtisan(state, artisanId, includeInactive),
    getBookingDetails: () => getBookingDetails(state),
    getVisitRequestsForProfile: (profileId: string) => getVisitRequestsForProfile(state, profileId),
    getVisitRequestDetail: (visitRequestId: string) => getVisitRequestDetail(state, visitRequestId),
    getNotificationsForProfile: (profileId: string) => getNotificationsForProfile(state, profileId),
    summarizeDashboardMetrics: () => summarizeDashboardMetrics(state),
    listPendingVerifications: () => listPendingVerifications(state),
    summarizeArtisanImpact: (artisanId: string) => summarizeArtisanImpact(state, artisanId),
    getNearbyArtisans: (lat: number, lng: number, category: ArtisanCategory | null, radius?: number) =>
      getNearbyArtisans(state, lat, lng, category, radius),
  };
}

function mergeRememberedBookings(state: DemoState): DemoState {
  if (typeof document === 'undefined') return state;
  const remembered = readRememberedBookings();
  if (remembered.length === 0) return state;

  const nextState = cloneDemoState(state);
  remembered
    .slice()
    .reverse()
    .forEach((booking) => {
      const existing = nextState.bookings.find((item) => item.id === booking.id);
      if (existing) {
        Object.assign(existing, booking);
        return;
      }

      nextState.bookings.unshift(booking);
      if (booking.status !== 'rejected') {
        const slot = nextState.slots.find((item) => item.id === booking.slot_id);
        if (slot) {
          slot.booked_count = Math.min(slot.max_capacity, slot.booked_count + booking.group_size);
        }
      }
    });

  return nextState;
}

function rememberBooking(booking: Booking) {
  if (typeof document === 'undefined') return;
  const bookings = readRememberedBookings().filter((item) => item.id !== booking.id);
  bookings.unshift(booking);
  document.cookie = `${RECENT_BOOKINGS_COOKIE}=${encodeURIComponent(JSON.stringify(bookings.slice(0, 12)))};path=/;max-age=604800;samesite=lax`;
}

function clearRememberedBookings() {
  if (typeof document === 'undefined') return;
  document.cookie = `${RECENT_BOOKINGS_COOKIE}=;path=/;max-age=0;samesite=lax`;
}

function readRememberedBookings(): Booking[] {
  if (typeof document === 'undefined') return [];
  const match = document.cookie.split('; ').find((item) => item.startsWith(`${RECENT_BOOKINGS_COOKIE}=`));
  if (!match) return [];

  try {
    const value = match.slice(RECENT_BOOKINGS_COOKIE.length + 1);
    const parsed = JSON.parse(decodeURIComponent(value)) as Booking[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function slotOwnerProfileId(state: DemoState, artisanId: string) {
  const artisan = state.artisans.find((item) => item.id === artisanId);
  return artisan?.user_id ?? null;
}

function findParentProfileId(state: DemoState, contact: string) {
  return state.profiles.find((profile) => profile.email === contact || profile.phone === contact)?.id ?? null;
}

function requiredText(value: string, message: string) {
  const text = value.trim();
  if (!text) throw new Error(message);
  return text;
}

function optionalText(value: string | null | undefined) {
  const text = value?.trim() ?? '';
  return text || null;
}

function requiredTime(value: string, message: string) {
  const text = requiredText(value, message);
  if (!/^\d{2}:\d{2}$/.test(text)) throw new Error(message);
  return text;
}

function normalizePositiveInteger(value: number, message: string) {
  if (!Number.isInteger(value) || value < 1) throw new Error(message);
  return value;
}

function makeNotification(
  type: NotificationEvent['type'],
  title: string,
  message: string,
  targetProfileId: string | null,
  relatedId: string | null,
  timestamp = new Date().toISOString()
): NotificationEvent {
  return {
    id: `notice-${Date.parse(timestamp) || Date.now()}-${Math.random().toString(16).slice(2)}`,
    type,
    title,
    message,
    target_profile_id: targetProfileId,
    related_id: relatedId,
    delivery_channel: 'in_app',
    sent_at: timestamp,
    read: false,
    created_at: timestamp,
  };
}

function makeActivity(
  actorProfileId: string | null,
  action: string,
  targetType: string,
  targetId: string | null,
  detail: string | null,
  timestamp = new Date().toISOString()
): ActivityLog {
  return {
    id: `log-${Date.parse(timestamp) || Date.now()}-${Math.random().toString(16).slice(2)}`,
    actor_profile_id: actorProfileId,
    action,
    target_type: targetType,
    target_id: targetId,
    detail,
    created_at: timestamp,
  };
}
