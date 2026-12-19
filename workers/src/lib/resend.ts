import type { WorkerEnv } from '../types';

export async function sendResendEmail(
  env: WorkerEnv,
  payload: { subject: string; text: string; replyTo?: string },
): Promise<{ sent: boolean; reason?: string }> {
  if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL || !env.NOTIFICATION_EMAIL) {
    return { sent: false, reason: 'not_configured' };
  }

  const body: Record<string, unknown> = {
    from: env.RESEND_FROM_EMAIL,
    to: [env.NOTIFICATION_EMAIL],
    subject: payload.subject,
    text: payload.text,
  };
  if (payload.replyTo) body.reply_to = payload.replyTo;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) return { sent: false, reason: `provider_error_${res.status}` };
  return { sent: true };
}
