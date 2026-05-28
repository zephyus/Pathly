import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { createClient as createServerClient } from '@/lib/supabase/server';
import {
  cloneDemoState,
  createDemoState,
  demoDate,
  type DemoState,
} from './demo-data';
import type {
  Organization,
  Profile,
} from './types';

type StateCollectionKey =
  | 'profiles'
  | 'organizations'
  | 'organizationMembers'
  | 'artisans'
  | 'artisanVerifications'
  | 'slots'
  | 'bookings'
  | 'visitRequests'
  | 'visitParticipants'
  | 'consentRecords'
  | 'reviews'
  | 'notificationEvents'
  | 'activityLogs';

const TABLE_MAP: Record<StateCollectionKey, string> = {
  profiles: 'profiles',
  organizations: 'organizations',
  organizationMembers: 'organization_members',
  artisans: 'artisan_profiles',
  artisanVerifications: 'artisan_verifications',
  slots: 'time_slots',
  bookings: 'bookings',
  visitRequests: 'visit_requests',
  visitParticipants: 'visit_participants',
  consentRecords: 'consent_records',
  reviews: 'reviews',
  notificationEvents: 'notification_events',
  activityLogs: 'activity_logs',
};

function hasConfiguredValue(value: string | undefined) {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  return normalized.length > 0 && !normalized.includes('placeholder');
}

export interface AppSessionContext {
  user: { id: string; email: string } | null;
  profile: Profile | null;
  organization: Organization | null;
}

export function hasLiveConfiguration() {
  return Boolean(
    hasConfiguredValue(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      hasConfiguredValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) &&
      hasConfiguredValue(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error('Missing Supabase service role configuration.');
  }

  return createSupabaseClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

async function fetchTable<T>(
  client: ReturnType<typeof createServiceClient>,
  table: string
): Promise<T[]> {
  const { data, error } = await client.from(table).select('*');
  if (error) throw error;
  return (data ?? []) as T[];
}

export async function getSessionContext(): Promise<AppSessionContext> {
  if (!hasLiveConfiguration()) {
    return { user: null, profile: null, organization: null };
  }

  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null, organization: null };
  }

  const client = createServiceClient();
  const { data: profile, error: profileError } = await client
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) throw profileError;

  const organization =
    profile?.organization_id
      ? (
          await client
            .from('organizations')
            .select('*')
            .eq('id', profile.organization_id)
            .maybeSingle()
        ).data ?? null
      : null;

  return {
    user: { id: user.id, email: user.email ?? '' },
    profile: (profile as Profile | null) ?? null,
    organization: (organization as Organization | null) ?? null,
  };
}

export async function loadLiveState(): Promise<DemoState> {
  if (!hasLiveConfiguration()) {
    return createDemoState();
  }

  const client = createServiceClient();

  const [
    profiles,
    organizations,
    organizationMembers,
    artisans,
    artisanVerifications,
    slots,
    bookings,
    visitRequests,
    visitParticipants,
    consentRecords,
    reviews,
    notificationEvents,
    activityLogs,
  ] = await Promise.all([
    fetchTable<DemoState['profiles'][number]>(client, 'profiles'),
    fetchTable<DemoState['organizations'][number]>(client, 'organizations'),
    fetchTable<DemoState['organizationMembers'][number]>(client, 'organization_members'),
    fetchTable<DemoState['artisans'][number]>(client, 'artisan_profiles'),
    fetchTable<DemoState['artisanVerifications'][number]>(client, 'artisan_verifications'),
    fetchTable<DemoState['slots'][number]>(client, 'time_slots'),
    fetchTable<DemoState['bookings'][number]>(client, 'bookings'),
    fetchTable<DemoState['visitRequests'][number]>(client, 'visit_requests'),
    fetchTable<DemoState['visitParticipants'][number]>(client, 'visit_participants'),
    fetchTable<DemoState['consentRecords'][number]>(client, 'consent_records'),
    fetchTable<DemoState['reviews'][number]>(client, 'reviews'),
    fetchTable<DemoState['notificationEvents'][number]>(client, 'notification_events'),
    fetchTable<DemoState['activityLogs'][number]>(client, 'activity_logs'),
  ]);

  return {
    profiles,
    organizations,
    organizationMembers,
    artisans,
    artisanVerifications,
    slots,
    bookings,
    visitRequests,
    visitParticipants,
    consentRecords,
    reviews,
    notificationEvents,
    activityLogs,
  };
}

function collectPublicState(state: DemoState): DemoState {
  const publicArtisans = state.artisans.filter(
    (artisan) => artisan.verification_status === 'approved'
  );
  const publicArtisanIds = new Set(publicArtisans.map((artisan) => artisan.id));
  const publicProfiles = state.profiles.filter((profile) =>
    publicArtisans.some((artisan) => artisan.user_id === profile.id)
  );
  const publicSlots = state.slots.filter(
    (slot) =>
      slot.is_active &&
      slot.date >= demoDate(0) &&
      publicArtisanIds.has(slot.artisan_id)
  );
  const publicBookings = state.bookings.filter((booking) =>
    publicSlots.some((slot) => slot.id === booking.slot_id && booking.status === 'completed')
  );
  const publicBookingIds = new Set(publicBookings.map((booking) => booking.id));
  const publicVisitIds = new Set(
    state.visitRequests
      .filter(
        (visit) =>
          visit.status === 'completed' && publicArtisanIds.has(visit.artisan_id)
      )
      .map((visit) => visit.id)
  );

  return {
    profiles: publicProfiles,
    organizations: [],
    organizationMembers: [],
    artisans: publicArtisans,
    artisanVerifications: [],
    slots: publicSlots,
    bookings: [],
    visitRequests: [],
    visitParticipants: [],
    consentRecords: [],
    reviews: state.reviews.filter(
      (review) =>
        (review.booking_id && publicBookingIds.has(review.booking_id)) ||
        (review.visit_request_id && publicVisitIds.has(review.visit_request_id))
    ),
    notificationEvents: [],
    activityLogs: [],
  };
}

function mergeState(base: DemoState, extra: Partial<DemoState>): DemoState {
  return {
    profiles: dedupeById([...(base.profiles || []), ...(extra.profiles || [])]),
    organizations: dedupeById([
      ...(base.organizations || []),
      ...(extra.organizations || []),
    ]),
    organizationMembers: dedupeById([
      ...(base.organizationMembers || []),
      ...(extra.organizationMembers || []),
    ]),
    artisans: dedupeById([...(base.artisans || []), ...(extra.artisans || [])]),
    artisanVerifications: dedupeById([
      ...(base.artisanVerifications || []),
      ...(extra.artisanVerifications || []),
    ]),
    slots: dedupeById([...(base.slots || []), ...(extra.slots || [])]),
    bookings: dedupeById([...(base.bookings || []), ...(extra.bookings || [])]),
    visitRequests: dedupeById([
      ...(base.visitRequests || []),
      ...(extra.visitRequests || []),
    ]),
    visitParticipants: dedupeById([
      ...(base.visitParticipants || []),
      ...(extra.visitParticipants || []),
    ]),
    consentRecords: dedupeById([
      ...(base.consentRecords || []),
      ...(extra.consentRecords || []),
    ]),
    reviews: dedupeById([...(base.reviews || []), ...(extra.reviews || [])]),
    notificationEvents: dedupeById([
      ...(base.notificationEvents || []),
      ...(extra.notificationEvents || []),
    ]),
    activityLogs: dedupeById([
      ...(base.activityLogs || []),
      ...(extra.activityLogs || []),
    ]),
  };
}

function dedupeById<T extends { id: string }>(rows: T[]) {
  const seen = new Map<string, T>();
  rows.forEach((row) => {
    seen.set(row.id, row);
  });
  return Array.from(seen.values());
}

export function filterStateForProfile(
  state: DemoState,
  profile: Profile | null
): DemoState {
  const publicState = collectPublicState(state);
  if (!profile) return publicState;
  if (profile.role === 'staff_admin') return cloneDemoState(state);

  if (profile.role === 'teacher' || profile.role === 'school_admin') {
    const visitRequests = state.visitRequests.filter(
      (visit) => visit.organization_id === profile.organization_id
    );
    const visitRequestIds = new Set(visitRequests.map((visit) => visit.id));
    const participants = state.visitParticipants.filter((participant) =>
      visitRequestIds.has(participant.visit_request_id)
    );
    const participantIds = new Set(participants.map((participant) => participant.id));
    const consentRecords = state.consentRecords.filter((consent) =>
      participantIds.has(consent.participant_id)
    );
    const slots = state.slots.filter(
      (slot) =>
        visitRequests.some((visit) => visit.slot_id === slot.id) ||
        publicState.slots.some((publicSlot) => publicSlot.id === slot.id)
    );
    const artisanIds = new Set(visitRequests.map((visit) => visit.artisan_id));
    const artisans = mergeState(publicState, {
      artisans: state.artisans.filter((artisan) => artisanIds.has(artisan.id)),
      slots,
      visitRequests,
      visitParticipants: participants,
      consentRecords,
      bookings: state.bookings.filter(
        (booking) =>
          booking.user_id === profile.id ||
          slots.some((slot) => slot.id === booking.slot_id)
      ),
      notificationEvents: state.notificationEvents.filter(
        (item) => item.target_profile_id === profile.id
      ),
      profiles: state.profiles.filter(
        (candidate) =>
          candidate.organization_id === profile.organization_id ||
          artisanIds.has(
            state.artisans.find((artisan) => artisan.user_id === candidate.id)?.id || ''
          ) ||
          consentRecords.some((consent) => consent.parent_profile_id === candidate.id) ||
          participants.some((participant) => participant.student_profile_id === candidate.id)
      ),
      organizations: state.organizations.filter(
        (organization) => organization.id === profile.organization_id
      ),
      reviews: state.reviews.filter(
        (review) =>
          (review.visit_request_id && visitRequestIds.has(review.visit_request_id)) ||
          (review.booking_id &&
            state.bookings.some(
              (booking) =>
                booking.id === review.booking_id &&
                slots.some((slot) => slot.id === booking.slot_id)
            ))
      ),
    });
    return artisans;
  }

  if (profile.role === 'artisan') {
    const artisan = state.artisans.find((item) => item.user_id === profile.id);
    if (!artisan) return mergeState(publicState, { profiles: [profile] });
    const slots = state.slots.filter((slot) => slot.artisan_id === artisan.id);
    const slotIds = new Set(slots.map((slot) => slot.id));
    const visitRequests = state.visitRequests.filter((visit) => visit.artisan_id === artisan.id);
    const visitRequestIds = new Set(visitRequests.map((visit) => visit.id));
    const participants = state.visitParticipants.filter((participant) =>
      visitRequestIds.has(participant.visit_request_id)
    );
    const participantIds = new Set(participants.map((participant) => participant.id));

    return mergeState(publicState, {
      profiles: state.profiles.filter(
        (candidate) =>
          candidate.id === profile.id ||
          visitRequests.some((visit) => visit.teacher_id === candidate.id) ||
          participants.some((participant) => participant.student_profile_id === candidate.id) ||
          state.consentRecords.some(
            (consent) =>
              participantIds.has(consent.participant_id) &&
              consent.parent_profile_id === candidate.id
          )
      ),
      artisans: [artisan],
      artisanVerifications: state.artisanVerifications.filter(
        (verification) => verification.artisan_id === artisan.id
      ),
      slots,
      bookings: state.bookings.filter((booking) => slotIds.has(booking.slot_id)),
      visitRequests,
      visitParticipants: participants,
      consentRecords: state.consentRecords.filter((consent) =>
        participantIds.has(consent.participant_id)
      ),
      notificationEvents: state.notificationEvents.filter(
        (item) => item.target_profile_id === profile.id
      ),
      reviews: state.reviews.filter(
        (review) =>
          (review.visit_request_id && visitRequestIds.has(review.visit_request_id)) ||
          (review.booking_id &&
            state.bookings.some(
              (booking) =>
                booking.id === review.booking_id && slotIds.has(booking.slot_id)
            ))
      ),
    });
  }

  if (profile.role === 'parent') {
    const consentRecords = state.consentRecords.filter(
      (consent) => consent.parent_profile_id === profile.id
    );
    const participantIds = new Set(consentRecords.map((consent) => consent.participant_id));
    const participants = state.visitParticipants.filter((participant) =>
      participantIds.has(participant.id)
    );
    const visitRequestIds = new Set(
      participants.map((participant) => participant.visit_request_id)
    );
    const visitRequests = state.visitRequests.filter((visit) =>
      visitRequestIds.has(visit.id)
    );
    const artisanIds = new Set(visitRequests.map((visit) => visit.artisan_id));
    const slots = state.slots.filter((slot) =>
      visitRequests.some((visit) => visit.slot_id === slot.id)
    );
    return mergeState(publicState, {
      profiles: state.profiles.filter(
        (candidate) =>
          candidate.id === profile.id ||
          artisanIds.has(
            state.artisans.find((artisan) => artisan.user_id === candidate.id)?.id || ''
          ) ||
          participants.some((participant) => participant.student_profile_id === candidate.id) ||
          visitRequests.some((visit) => visit.teacher_id === candidate.id)
      ),
      artisans: state.artisans.filter((artisan) => artisanIds.has(artisan.id)),
      slots,
      visitRequests,
      visitParticipants: participants,
      consentRecords,
      notificationEvents: state.notificationEvents.filter(
        (item) => item.target_profile_id === profile.id
      ),
    });
  }

  if (profile.role === 'student') {
    const participants = state.visitParticipants.filter(
      (participant) => participant.student_profile_id === profile.id
    );
    const visitRequestIds = new Set(
      participants.map((participant) => participant.visit_request_id)
    );
    const visitRequests = state.visitRequests.filter((visit) =>
      visitRequestIds.has(visit.id)
    );
    const participantIds = new Set(participants.map((participant) => participant.id));
    const consentRecords = state.consentRecords.filter((consent) =>
      participantIds.has(consent.participant_id)
    );
    const artisanIds = new Set(visitRequests.map((visit) => visit.artisan_id));
    const slots = state.slots.filter((slot) =>
      visitRequests.some((visit) => visit.slot_id === slot.id)
    );
    return mergeState(publicState, {
      profiles: state.profiles.filter(
        (candidate) =>
          candidate.id === profile.id ||
          visitRequests.some((visit) => visit.teacher_id === candidate.id) ||
          artisanIds.has(
            state.artisans.find((artisan) => artisan.user_id === candidate.id)?.id || ''
          )
      ),
      artisans: state.artisans.filter((artisan) => artisanIds.has(artisan.id)),
      slots,
      visitRequests,
      visitParticipants: participants,
      consentRecords,
      reviews: state.reviews.filter((review) => review.reviewer_id === profile.id),
      notificationEvents: state.notificationEvents.filter(
        (item) => item.target_profile_id === profile.id
      ),
    });
  }

  return mergeState(publicState, { profiles: [profile] });
}

async function syncCollection<T extends { id: string }>(
  client: ReturnType<typeof createServiceClient>,
  key: StateCollectionKey,
  previousRows: T[],
  nextRows: T[]
) {
  const table = TABLE_MAP[key];
  const removedIds = previousRows
    .map((row) => row.id)
    .filter((id) => !nextRows.some((row) => row.id === id));

  if (nextRows.length > 0) {
    const { error } = await client.from(table).upsert(nextRows as never[], {
      onConflict: 'id',
    });
    if (error) throw error;
  }

  if (removedIds.length > 0) {
    const { error } = await client.from(table).delete().in('id', removedIds);
    if (error) throw error;
  }
}

export async function commitLiveMutation<T>(
  mutator: (state: DemoState) => { nextState: DemoState; result: T } | null,
  collections: StateCollectionKey[]
) {
  const client = createServiceClient();
  const previousState = await loadLiveState();
  const output = mutator(previousState);
  if (!output) return null;

  for (const key of collections) {
    const previousRows = previousState[key] as { id: string }[];
    const nextRows = output.nextState[key] as { id: string }[];
    await syncCollection(client, key, previousRows, nextRows);
  }

  return output;
}

export async function createNotificationEvent(input: {
  type: string;
  title: string;
  message: string;
  target_profile_id?: string | null;
  related_id?: string | null;
  delivery_channel?: 'in_app' | 'email';
}) {
  const client = createServiceClient();
  const payload = {
    id: `notice-${Date.now()}`,
    type: input.type,
    title: input.title,
    message: input.message,
    target_profile_id: input.target_profile_id ?? null,
    related_id: input.related_id ?? null,
    delivery_channel: input.delivery_channel ?? 'in_app',
    sent_at: new Date().toISOString(),
    read: false,
    created_at: new Date().toISOString(),
  };
  const { error } = await client.from('notification_events').insert(payload);
  if (error) throw error;
  return payload;
}

export async function sendNotificationEmail(input: {
  to: string;
  subject: string;
  html: string;
}) {
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
    return { ok: true, skipped: true };
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL,
      to: input.to,
      subject: input.subject,
      html: input.html,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to send notification email.');
  }

  return { ok: true };
}
