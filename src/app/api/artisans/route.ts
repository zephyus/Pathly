import { NextResponse } from 'next/server';
import { createDemoState, getNearbyArtisans } from '@/lib/demo-data';
import type { ArtisanCategory } from '@/lib/types';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get('lat') || '22.6273');
  const lng = Number(searchParams.get('lng') || '120.3014');
  const radius = Number(searchParams.get('radius') || '10000');
  const category = searchParams.get('category') as ArtisanCategory | null;

  return NextResponse.json(getNearbyArtisans(createDemoState(), lat, lng, category, radius));
}
