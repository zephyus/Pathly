// ============================================
// Pathly — TypeScript Type Definitions
// ============================================

export type UserRole = 'student' | 'teacher' | 'parent' | 'artisan';

export type ArtisanCategory = 'craft' | 'food' | 'tech' | 'art' | 'education' | 'service';

export type BookingStatus = 'pending' | 'confirmed' | 'rejected' | 'completed';

// --- Database Types ---

export interface Profile {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ArtisanProfile {
  id: string;
  user_id: string;
  title: string;
  category: ArtisanCategory;
  bio: string | null;
  address: string | null;
  location: unknown; // PostGIS geography
  lat?: number;
  lng?: number;
  photo_url: string | null;
  tags: string[];
  years_experience: number;
  verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface TimeSlot {
  id: string;
  artisan_id: string;
  date: string;
  start_time: string;
  end_time: string;
  max_capacity: number;
  booked_count: number;
  is_active: boolean;
  created_at: string;
}

export interface Booking {
  id: string;
  slot_id: string;
  user_id: string;
  attendee_name: string;
  contact: string;
  group_size: number;
  grade: string | null;
  course_topic: string | null;
  status: BookingStatus;
  note: string | null;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  booking_id: string;
  reviewer_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

export interface DemoNotification {
  id: string;
  type: 'new_booking' | 'booking_confirmed' | 'booking_rejected';
  title: string;
  message: string;
  created_at: string;
  read: boolean;
}

// --- API / UI Types ---

export interface NearbyArtisan {
  id: string;
  user_id: string;
  title: string;
  category: ArtisanCategory;
  bio: string | null;
  address: string | null;
  lat: number;
  lng: number;
  photo_url: string | null;
  tags: string[];
  years_experience: number;
  verified: boolean;
  dist_meters: number;
  artisan_name: string;
}

export interface ArtisanWithSlots extends NearbyArtisan {
  time_slots: TimeSlot[];
  review_count: number;
  avg_rating: number | null;
  total_students: number;
}

export interface BookingWithDetails extends Booking {
  time_slot: TimeSlot;
  artisan_profile: ArtisanProfile & { profile: Profile };
  reviewer_profile?: Profile;
}

export interface SlotAvailability {
  status: 'available' | 'filling' | 'full';
  remaining: number;
  percentage: number;
}

export function getSlotAvailability(slot: TimeSlot): SlotAvailability {
  const remaining = slot.max_capacity - slot.booked_count;
  const percentage = (slot.booked_count / slot.max_capacity) * 100;

  if (remaining <= 0) return { status: 'full', remaining: 0, percentage: 100 };
  if (percentage >= 70) return { status: 'filling', remaining, percentage };
  return { status: 'available', remaining, percentage };
}
