import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json();

  return NextResponse.json({
    success: true,
    demo: true,
    message: 'Demo 模式不寄出 Email，通知會顯示在本機職人後台。',
    request: body,
  });
}
