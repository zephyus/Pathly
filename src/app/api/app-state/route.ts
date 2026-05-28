import { NextResponse } from 'next/server';
import { createDemoState } from '@/lib/demo-data';
import {
  filterStateForProfile,
  getSessionContext,
  hasLiveConfiguration,
  loadLiveState,
} from '@/lib/live-repository';

export async function GET() {
  if (!hasLiveConfiguration()) {
    return NextResponse.json({ state: createDemoState() });
  }

  const [session, state] = await Promise.all([getSessionContext(), loadLiveState()]);
  return NextResponse.json({ state: filterStateForProfile(state, session.profile) });
}
