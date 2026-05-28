import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json();

  return NextResponse.json(
    {
      id: `demo-api-booking-${Date.now()}`,
      status: 'pending',
      demo: true,
      ...body,
    },
    { status: 201 }
  );
}
