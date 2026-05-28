// ============================================
// Pathly — TypeScript Type Definitions
// ============================================

export type AppMode = 'demo' | 'live';

export type UserRole =
  | 'student'
  | 'teacher'
  | 'parent'
  | 'artisan'
  | 'school_admin'
  | 'staff_admin';

export type ArtisanCategory = 'craft' | 'food' | 'tech' | 'art' | 'education' | 'service';

export type BookingStatus = 'pending' | 'confirmed' | 'rejected' | 'completed';

export type VerificationStatus = 'pending' | 'approved' | 'needs_review' | 'suspended';

export type VisitRequestStatus =
  | 'draft'
  | 'pending_artisan'
  | 'consent_pending'
  | 'confirmed'
  | 'rejected'
  | 'completed'
  | 'cancelled';

export type ConsentStatus = 'pending' | 'approved' | 'declined';

export type NotificationEventType =
  | 'new_booking'
  | 'booking_confirmed'
  | 'booking_rejected'
  | 'visit_requested'
  | 'consent_requested'
  | 'consent_completed'
  | 'visit_reminder'
  | 'review_reminder';

// --- Database Types ---

export interface Profile {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  phone: string | null;
  avatar_url: string | null;
  organization_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Organization {
  id: string;
  name: string;
  code: string;
  city: string;
  contact_email: string | null;
  contact_phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrganizationMember {
  id: string;
  organization_id: string;
  profile_id: string;
  role: Extract<UserRole, 'teacher' | 'school_admin' | 'staff_admin'>;
  title: string | null;
  created_at: string;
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
  verification_status: VerificationStatus;
  age_range: string | null;
  safety_notes: string | null;
  accepts_group_booking: boolean;
  requires_parent_consent: boolean;
  max_group_size: number;
  created_at: string;
  updated_at: string;
}

export interface ArtisanVerification {
  id: string;
  artisan_id: string;
  status: VerificationStatus;
  reviewer_id: string | null;
  note: string | null;
  reviewed_at: string | null;
  created_at: string;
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

export interface VisitRequest {
  id: string;
  organization_id: string;
  teacher_id: string;
  artisan_id: string;
  slot_id: string;
  class_name: string;
  student_count: number;
  course_topic: string | null;
  transport_notes: string | null;
  safety_notes: string | null;
  status: VisitRequestStatus;
  consent_deadline: string | null;
  created_at: string;
  updated_at: string;
}

export interface VisitParticipant {
  id: string;
  visit_request_id: string;
  student_name: string;
  student_profile_id: string | null;
  guardian_name: string;
  guardian_contact: string;
  grade_label: string | null;
  created_at: string;
}

export interface ConsentRecord {
  id: string;
  participant_id: string;
  parent_profile_id: string | null;
  status: ConsentStatus;
  responded_at: string | null;
  note: string | null;
  created_at: string;
}

export interface Review {
  id: string;
  booking_id: string | null;
  visit_request_id?: string | null;
  reviewer_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

export interface NotificationEvent {
  id: string;
  type: NotificationEventType;
  title: string;
  message: string;
  target_profile_id: string | null;
  related_id: string | null;
  delivery_channel: 'in_app' | 'email';
  sent_at: string | null;
  read: boolean;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  actor_profile_id: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  detail: string | null;
  created_at: string;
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
  verification_status: VerificationStatus;
  age_range: string | null;
  safety_notes: string | null;
  accepts_group_booking: boolean;
  requires_parent_consent: boolean;
  max_group_size: number;
  dist_meters: number;
  artisan_name: string;
  earliest_slot_date: string | null;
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

export interface VisitRequestDetail extends VisitRequest {
  organization: Organization | null;
  teacher_profile: Profile | null;
  artisan: ArtisanProfile | null;
  artisan_profile: Profile | null;
  slot: TimeSlot | null;
  participants: VisitParticipant[];
  consents: ConsentRecord[];
  review_count: number;
  approved_count: number;
}

export interface DashboardMetrics {
  total_completed_visits: number;
  total_students: number;
  consent_pending_count: number;
  active_artisans: number;
  review_completion_rate: number;
}

export interface SlotAvailability {
  status: 'available' | 'filling' | 'full';
  remaining: number;
  percentage: number;
}

export function getSlotAvailability(slot: TimeSlot): SlotAvailability {
  const remaining = slot.max_capacity - slot.booked_count;
  const percentage = slot.max_capacity > 0 ? (slot.booked_count / slot.max_capacity) * 100 : 100;

  if (remaining <= 0) return { status: 'full', remaining: 0, percentage: 100 };
  if (percentage >= 70) return { status: 'filling', remaining, percentage };
  return { status: 'available', remaining, percentage };
}
