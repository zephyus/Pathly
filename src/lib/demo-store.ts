'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  cloneDemoState,
  createDemoState,
  DEMO_ROLE_PROFILE_IDS,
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
  window.localStorage.setItem(SESSION_KEY, DEMO_ROLE_PROFILE_IDS.student);
  window.localStorage.setItem(ROLE_KEY, 'student');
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

  window.localStorage.setItem(ROLE_KEY, role);
  window.localStorage.setItem(SESSION_KEY, profileId);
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
    const nextState = cloneDemoState(getDemoStateSnapshot());
    const slot = nextState.slots.find((slotItem) => slotItem.id === input.slot_id);
    if (!slot) throw new Error('找不到這個時段');
    if (!slot.is_active) throw new Error('這個時段目前沒有開放');
    const remaining = slot.max_capacity - slot.booked_count;
    if (input.group_size > remaining) throw new Error('剩餘名額不足，請調整人數');

    const booking: Booking = {
      id: `booking-${Date.now()}`,
      slot_id: input.slot_id,
      user_id: input.user_id,
      attendee_name: input.attendee_name,
      contact: input.contact,
      group_size: input.group_size,
      grade: input.grade || null,
      course_topic: input.course_topic || null,
      status: 'pending',
      note: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    slot.booked_count += input.group_size;
    nextState.bookings.unshift(booking);
    rememberBooking(booking);
    nextState.notifications.unshift(makeNotification(
      'new_booking',
      '新的參訪申請',
      `${input.attendee_name} 已送出 ${input.group_size} 位的參訪申請。`
    ));
    commit(nextState);
    return booking;
  }, [commit]);

  const updateBookingStatus = useCallback((
    bookingId: string,
    status: BookingStatus,
    note?: string | null
  ) => {
    const nextState = cloneDemoState(getDemoStateSnapshot());
    const booking = nextState.bookings.find((item) => item.id === bookingId);
    if (!booking) return;

    const previousStatus = booking.status;
    booking.status = status;
    booking.note = status === 'rejected' ? note || null : booking.note;
    booking.updated_at = new Date().toISOString();

    if (status === 'rejected' && previousStatus !== 'rejected') {
      const slot = nextState.slots.find((slotItem) => slotItem.id === booking.slot_id);
      if (slot) slot.booked_count = Math.max(0, slot.booked_count - booking.group_size);
    }

    const label = status === 'confirmed' ? '預約已確認' : status === 'rejected' ? '預約已婉拒' : '預約已更新';
    if (status === 'confirmed' || status === 'rejected') {
      nextState.notifications.unshift(makeNotification(
        status === 'confirmed' ? 'booking_confirmed' : 'booking_rejected',
        label,
        `${booking.attendee_name} 的參訪狀態已更新。`
      ));
    }

    rememberBooking(booking);
    commit(nextState);
  }, [commit]);

  const addSlot = useCallback((input: NewSlotInput) => {
    const nextState = cloneDemoState(getDemoStateSnapshot());
    const slot: TimeSlot = {
      id: `slot-${Date.now()}`,
      artisan_id: input.artisan_id,
      date: input.date,
      start_time: input.start_time,
      end_time: input.end_time,
      max_capacity: input.max_capacity,
      booked_count: 0,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    nextState.slots.push(slot);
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

function makeNotification(
  type: DemoNotification['type'],
  title: string,
  message: string
): DemoNotification {
  return {
    id: `notice-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    type,
    title,
    message,
    created_at: new Date().toISOString(),
    read: false,
  };
}
