'use client';

import { useCallback, useEffect, useState } from 'react';
import {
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
import { exportVisitRequestCsv } from './demo-store';
import type {
  ArtisanCategory,
  BookingStatus,
  Organization,
  Profile,
  VerificationStatus,
  VisitRequestStatus,
} from './types';
import type {
  ConsentMutationInput,
  NewBookingInput,
  NewSlotInput,
  NewVisitRequestInput,
  UpdateArtisanProfileInput,
} from './demo-store';

interface SessionPayload {
  mode: 'live';
  user: { id: string; email: string } | null;
  profile: Profile | null;
  organization: Organization | null;
}

const EMPTY_STATE: DemoState = {
  profiles: [],
  organizations: [],
  organizationMembers: [],
  artisans: [],
  artisanVerifications: [],
  slots: [],
  bookings: [],
  visitRequests: [],
  visitParticipants: [],
  consentRecords: [],
  reviews: [],
  notificationEvents: [],
  activityLogs: [],
};

async function parseJson<T>(response: Response): Promise<T> {
  const payload = (await response.json()) as T & { error?: string };
  if (!response.ok) {
    throw new Error((payload as { error?: string }).error || 'Request failed');
  }
  return payload;
}

export function useLiveSession() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const payload = await parseJson<SessionPayload>(await fetch('/api/session', { cache: 'no-store' }));
      setUser(payload.user);
      setProfile(payload.profile);
      setOrganization(payload.organization);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { user, profile, organization, loading, refresh };
}

export function useLiveData() {
  const [state, setState] = useState<DemoState>(EMPTY_STATE);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const payload = await parseJson<{ state: DemoState }>(await fetch('/api/app-state', { cache: 'no-store' }));
      setState(payload.state);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const post = useCallback(
    async (url: string, body?: unknown) => {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      });
      await parseJson(response);
      await refresh();
    },
    [refresh]
  );

  const patch = useCallback(
    async (url: string, body?: unknown) => {
      const response = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      });
      await parseJson(response);
      await refresh();
    },
    [refresh]
  );

  return {
    state,
    loading,
    refresh,
    addBooking: async (input: NewBookingInput) => {
      await post('/api/bookings', input);
    },
    updateBookingStatus: async (bookingId: string, status: BookingStatus, note?: string | null) => {
      await patch('/api/bookings', { bookingId, status, note });
    },
    addSlot: async (input: NewSlotInput) => {
      await post('/api/slots', input);
    },
    toggleSlot: async (slotId: string) => {
      await patch('/api/slots', { slotId, action: 'toggle' });
    },
    removeSlot: async (slotId: string) => {
      await patch('/api/slots', { slotId, action: 'remove' });
    },
    createVisitRequest: async (input: NewVisitRequestInput) => {
      await post('/api/visit-requests', input);
    },
    updateVisitRequestStatus: async (
      visitRequestId: string,
      status: VisitRequestStatus,
      actorProfileId: string,
      note?: string | null
    ) => {
      await patch('/api/visit-requests', { visitRequestId, status, actorProfileId, note });
    },
    updateConsent: async (input: ConsentMutationInput) => {
      await post(`/api/consents/${input.participant_id}`, input);
    },
    updateArtisanProfile: async (artisanId: string, patchInput: UpdateArtisanProfileInput) => {
      await patch('/api/artisans', { artisanId, patch: patchInput });
    },
    updateArtisanVerification: async (
      artisanId: string,
      status: VerificationStatus,
      reviewerId: string,
      note?: string | null
    ) => {
      await patch('/api/artisans', { artisanId, status, reviewerId, note, action: 'verify' });
    },
    addReview: async (
      reviewerId: string,
      rating: number,
      comment: string,
      options?: { booking_id?: string | null; visit_request_id?: string | null }
    ) => {
      await post('/api/reviews', {
        reviewer_id: reviewerId,
        rating,
        comment,
        booking_id: options?.booking_id ?? null,
        visit_request_id: options?.visit_request_id ?? null,
      });
    },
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
