import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoState } from '../src/lib/demo-data';
import {
  createBookingMutation,
  createSlotMutation,
  resetDemoState,
  setDemoRole,
  updateBookingStatusMutation,
} from '../src/lib/demo-store';

class MemoryStorage {
  private values = new Map<string, string>();

  getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string) {
    this.values.set(key, value);
  }

  removeItem(key: string) {
    this.values.delete(key);
  }

  clear() {
    this.values.clear();
  }
}

function installBrowserStubs() {
  const localStorage = new MemoryStorage();
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      localStorage,
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent() {},
    },
  });
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: { cookie: '' },
  });
  return localStorage;
}

test('createBookingMutation trims user input and updates capacity immutably', () => {
  const state = createDemoState();
  const initialSlot = state.slots.find((slot) => slot.id === 'slot-chen-2');
  assert.equal(initialSlot?.booked_count, 0);

  const { nextState, booking } = createBookingMutation(
    state,
    {
      slot_id: 'slot-chen-2',
      user_id: ' demo-student ',
      attendee_name: '  Demo Student ',
      contact: ' student@example.com ',
      group_size: 2,
      grade: ' ',
      course_topic: ' Career exploration ',
    },
    '2026-06-01T00:00:00.000Z'
  );

  const updatedSlot = nextState.slots.find((slot) => slot.id === 'slot-chen-2');
  assert.equal(booking.attendee_name, 'Demo Student');
  assert.equal(booking.contact, 'student@example.com');
  assert.equal(booking.grade, null);
  assert.equal(booking.course_topic, 'Career exploration');
  assert.equal(updatedSlot?.booked_count, 2);
  assert.equal(initialSlot?.booked_count, 0);
});

test('createBookingMutation rejects invalid group sizes and full slots', () => {
  const state = createDemoState();

  assert.throws(
    () =>
      createBookingMutation(state, {
        slot_id: 'slot-chen-2',
        user_id: 'demo-student',
        attendee_name: 'Student',
        contact: 'student@example.com',
        group_size: 0,
      })
  );

  assert.throws(
    () =>
      createBookingMutation(state, {
        slot_id: 'slot-wu-1',
        user_id: 'demo-student',
        attendee_name: 'Student',
        contact: 'student@example.com',
        group_size: 1,
      })
  );
});

test('updateBookingStatusMutation keeps capacity consistent when rejecting and restoring', () => {
  const state = createDemoState();
  const created = createBookingMutation(
    state,
    {
      slot_id: 'slot-chen-2',
      user_id: 'demo-student',
      attendee_name: 'Student',
      contact: 'student@example.com',
      group_size: 3,
    },
    '2026-06-01T00:00:00.000Z'
  );

  const rejected = updateBookingStatusMutation(
    created.nextState,
    created.booking.id,
    'rejected',
    'Schedule conflict',
    '2026-06-01T01:00:00.000Z'
  );
  assert.ok(rejected);
  assert.equal(rejected.booking.note, 'Schedule conflict');
  assert.equal(
    rejected.nextState.slots.find((slot) => slot.id === 'slot-chen-2')?.booked_count,
    0
  );

  const restored = updateBookingStatusMutation(
    rejected.nextState,
    created.booking.id,
    'confirmed',
    null,
    '2026-06-01T02:00:00.000Z'
  );
  assert.ok(restored);
  assert.equal(restored.booking.note, null);
  assert.equal(
    restored.nextState.slots.find((slot) => slot.id === 'slot-chen-2')?.booked_count,
    3
  );
});

test('createSlotMutation validates time range and capacity', () => {
  const state = createDemoState();

  assert.throws(
    () =>
      createSlotMutation(state, {
        artisan_id: 'art-chen',
        date: '2099-01-01',
        start_time: '14:00',
        end_time: '13:00',
        max_capacity: 8,
      })
  );

  const { nextState, slot } = createSlotMutation(
    state,
    {
      artisan_id: 'art-chen',
      date: '2099-01-01',
      start_time: '13:00',
      end_time: '15:00',
      max_capacity: 8,
    },
    '2026-06-01T00:00:00.000Z'
  );

  assert.equal(slot.id, 'slot-1780272000000');
  assert.equal(nextState.slots.at(-1)?.id, slot.id);
});

test('demo role selection persists local session metadata', () => {
  const storage = installBrowserStubs();

  resetDemoState();
  const profile = setDemoRole('teacher', {
    name: 'Demo Teacher',
    email: 'teacher@example.com',
  });

  assert.equal(profile?.name, 'Demo Teacher');
  assert.equal(storage.getItem('pathly_role'), 'teacher');
  assert.equal(storage.getItem('pathly_demo_session_v3'), 'demo-teacher');
});
