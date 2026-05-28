import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json();

  return NextResponse.json(
    {
      id: `demo-api-review-${Date.now()}`,
      demo: true,
      created_at: new Date().toISOString(),
      ...body,
    },
    { status: 201 }
  );
}
