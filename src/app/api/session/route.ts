import { NextResponse } from 'next/server';
import { getSessionContext, hasLiveConfiguration } from '@/lib/live-repository';

export async function GET() {
  if (!hasLiveConfiguration()) {
    return NextResponse.json({
      mode: 'live',
      user: null,
      profile: null,
      organization: null,
    });
  }

  const session = await getSessionContext();
  return NextResponse.json({
    mode: 'live',
    ...session,
  });
}
