import { NextResponse } from 'next/server';
import {
  createNotificationEvent,
  getSessionContext,
  hasLiveConfiguration,
  sendNotificationEmail,
} from '@/lib/live-repository';

function error(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  if (!hasLiveConfiguration()) return error('Live mode is not configured.', 503);
  const session = await getSessionContext();
  if (!session.profile) return error('Unauthorized.', 401);

  const body = (await request.json()) as {
    type: string;
    title: string;
    message: string;
    target_profile_id?: string | null;
    related_id?: string | null;
    send_email_to?: string | null;
  };

  const event = await createNotificationEvent({
    type: body.type,
    title: body.title,
    message: body.message,
    target_profile_id: body.target_profile_id ?? null,
    related_id: body.related_id ?? null,
  });

  if (body.send_email_to) {
    await sendNotificationEmail({
      to: body.send_email_to,
      subject: body.title,
      html: `<p>${body.message}</p>`,
    });
  }

  return NextResponse.json({ success: true, event });
}
