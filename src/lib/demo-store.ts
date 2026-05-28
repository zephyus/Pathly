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
  getProfile,
  getSlotsForArtisan,
  summarizeArtisanImpact,
  type DemoState,
} from './demo-data';
import type {
  ArtisanCategory,
  ArtisanProfile,
  Booking,
  BookingStatus,
  DemoNotification,
  Profile,
  TimeSlot,
  UserRole,
} from './types';

const STORAGE_KEY = 'pathly_demo_state_v6';
const RECENT_BOOKINGS_COOKIE = 'pathly_recent_bookings_v1';
const SESSION_KEY = 'pathly_demo_session_v2';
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
  const userId = requiredText(input.user_id, '請先選擇 Demo 身份');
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
  nextState.notifications.unshift(makeNotification(
    'new_booking',
    '新的參訪申請',
    `${attendeeName} 已送出 ${groupSize} 位的參訪申請。`,
    timestamp
  ));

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

  const label = status === 'confirmed' ? '預約已確認' : status === 'rejected' ? '預約已婉拒' : '預約已更新';
  if (status === 'confirmed' || status === 'rejected') {
    nextState.notifications.unshift(makeNotification(
      status === 'confirmed' ? 'booking_confirmed' : 'booking_rejected',
      label,
      `${booking.attendee_name} 的參訪狀態已更新。`,
      timestamp
    ));
  }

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
    if (!parsed.profiles || !parsed.artisans || !parsed.slots || !parsed.bookings) {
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
  patch?: Partial<Pick<Profile, 'name' | 'email' | 'phone'>>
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

  return { user, profile, state, loading: false, refresh };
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

  const addBooking = useCallback((input: NewBookingInput) => {
    const { nextState, booking } = createBookingMutation(getDemoStateSnapshot(), input);
    rememberBooking(booking);
    commit(nextState);
    return booking;
  }, [commit]);

  const updateBookingStatus = useCallback((
    bookingId: string,
    status: BookingStatus,
    note?: string | null
  ) => {
    const result = updateBookingStatusMutation(getDemoStateSnapshot(), bookingId, status, note);
    if (!result) return;
    rememberBooking(result.booking);
    commit(result.nextState);
  }, [commit]);

  const addSlot = useCallback((input: NewSlotInput) => {
    const { nextState, slot } = createSlotMutation(getDemoStateSnapshot(), input);
    commit(nextState);
    return slot;
  }, [commit]);

  const toggleSlot = useCallback((slotId: string) => {
    const nextState = cloneDemoState(getDemoStateSnapshot());
    const slot = nextState.slots.find((slotItem) => slotItem.id === slotId);
    if (!slot) return;
    slot.is_active = !slot.is_active;
    commit(nextState);
  }, [commit]);

  const removeSlot = useCallback((slotId: string) => {
    const nextState = cloneDemoState(getDemoStateSnapshot());
    const hasBookings = nextState.bookings.some((booking) => booking.slot_id === slotId);
    if (hasBookings) {
      const slot = nextState.slots.find((slotItem) => slotItem.id === slotId);
      if (slot) slot.is_active = false;
    } else {
      nextState.slots = nextState.slots.filter((slotItem) => slotItem.id !== slotId);
    }
    commit(nextState);
  }, [commit]);

  const updateArtisanProfile = useCallback((
    artisanId: string,
    patch: Partial<Pick<ArtisanProfile, 'title' | 'category' | 'bio' | 'address' | 'tags' | 'years_experience'>>
  ) => {
    const nextState = cloneDemoState(getDemoStateSnapshot());
    const index = nextState.artisans.findIndex((artisan) => artisan.id === artisanId);
    if (index < 0) return;
    nextState.artisans[index] = {
      ...nextState.artisans[index],
      ...patch,
      updated_at: new Date().toISOString(),
    };
    commit(nextState);
  }, [commit]);

  const addReview = useCallback((bookingId: string, reviewerId: string, rating: number, comment: string) => {
    const nextState = cloneDemoState(getDemoStateSnapshot());
    const exists = nextState.reviews.some(
      (review) => review.booking_id === bookingId && review.reviewer_id === reviewerId
    );
    if (exists) throw new Error('這筆預約已經留下心得');
    nextState.reviews.unshift({
      id: `review-${Date.now()}`,
      booking_id: bookingId,
      reviewer_id: reviewerId,
      rating,
      comment,
      created_at: new Date().toISOString(),
    });
    commit(nextState);
  }, [commit]);

  return {
    state,
    refresh,
    addBooking,
    updateBookingStatus,
    addSlot,
    toggleSlot,
    removeSlot,
    updateArtisanProfile,
    addReview,
    getProfile: (id: string) => getProfile(state, id),
    getArtisan: (id: string) => getArtisan(state, id),
    getSlotsForArtisan: (artisanId: string, includeInactive = false) =>
      getSlotsForArtisan(state, artisanId, includeInactive),
    getBookingDetails: () => getBookingDetails(state),
    getNearbyArtisans: (lat: number, lng: number, category: ArtisanCategory | null, radius?: number) =>
      getNearbyArtisans(state, lat, lng, category, radius),
    summarizeArtisanImpact: (artisanId: string) => summarizeArtisanImpact(state, artisanId),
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
  const match = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${RECENT_BOOKINGS_COOKIE}=`));
  if (!match) return [];

  try {
    const value = match.slice(RECENT_BOOKINGS_COOKIE.length + 1);
    const parsed = JSON.parse(decodeURIComponent(value)) as Booking[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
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
  type: DemoNotification['type'],
  title: string,
  message: string,
  timestamp = new Date().toISOString()
): DemoNotification {
  return {
    id: `notice-${Date.parse(timestamp) || Date.now()}-${Math.random().toString(16).slice(2)}`,
    type,
    title,
    message,
    created_at: timestamp,
    read: false,
  };
}
