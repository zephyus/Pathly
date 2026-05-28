import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDemoState,
  getNearbyArtisans,
  getSlotsForArtisan,
  summarizeArtisanImpact,
} from '../src/lib/demo-data';
import { getSlotAvailability } from '../src/lib/types';

test('nearby artisans are filtered by category and sorted by distance', () => {
  const state = createDemoState();
  const artisans = getNearbyArtisans(state, 22.6273, 120.3014, 'craft', 10000);

  assert.ok(artisans.length > 0);
  assert.ok(artisans.every((artisan) => artisan.category === 'craft'));

  for (let index = 1; index < artisans.length; index += 1) {
    assert.ok(artisans[index - 1].dist_meters <= artisans[index].dist_meters);
  }
});

test('future slot lookup hides inactive and past slots by default', () => {
  const state = createDemoState();
  const visibleSlots = getSlotsForArtisan(state, 'art-chen');
  const allSlots = getSlotsForArtisan(state, 'art-chen', true);

  assert.ok(visibleSlots.every((slot) => slot.is_active));
  assert.ok(!visibleSlots.some((slot) => slot.id === 'slot-chen-past'));
  assert.ok(allSlots.some((slot) => slot.id === 'slot-chen-past'));
});

test('slot availability reports full, filling, and available states', () => {
  assert.equal(getSlotAvailability({
    id: 'available',
    artisan_id: 'art-chen',
    date: '2026-06-01',
    start_time: '09:00',
    end_time: '11:00',
    max_capacity: 10,
    booked_count: 2,
    is_active: true,
    created_at: '2026-06-01T00:00:00.000Z',
  }).status, 'available');

  assert.equal(getSlotAvailability({
    id: 'filling',
    artisan_id: 'art-chen',
    date: '2026-06-01',
    start_time: '09:00',
    end_time: '11:00',
    max_capacity: 10,
    booked_count: 7,
    is_active: true,
    created_at: '2026-06-01T00:00:00.000Z',
  }).status, 'filling');

  assert.equal(getSlotAvailability({
    id: 'full',
    artisan_id: 'art-chen',
    date: '2026-06-01',
    start_time: '09:00',
    end_time: '11:00',
    max_capacity: 10,
    booked_count: 10,
    is_active: true,
    created_at: '2026-06-01T00:00:00.000Z',
  }).status, 'full');
});

test('impact summary totals completed visits and students', () => {
  const state = createDemoState();
  const impact = summarizeArtisanImpact(state, 'art-chen');

  assert.equal(impact.totalVisits, 1);
  assert.equal(impact.totalStudents, 8);
  assert.equal(impact.avgRating, 5);
});
