import type { NextApiRequest, NextApiResponse } from 'next';
import { getUserFromReq } from '../../../lib/auth';
import { placeCall, twilioEnabled } from '../../../lib/twilio.server';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    await getUserFromReq(req);
    if (!twilioEnabled) return res.status(400).json({ error: 'Twilio not configured' });
    const { to, text } = req.body || {};
    if (!to) return res.status(400).json({ error: 'Missing to' });
  // Prefer a configured public base URL (for local dev use an ngrok/cloudflared https URL)
  const configuredBase = process.env.PUBLIC_BASE_URL || 'https://mackerel-correct-remarkably.ngrok-free.app';
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = (req.headers['x-forwarded-proto'] as string) || 'https';
  const base = configuredBase || (host ? `${proto}://${host}` : '');
    const twimlUrl = `${base}/api/twilio/twiml?text=${encodeURIComponent(text || 'This is an emergency call. Please reach out.')}`;
    const r = await placeCall(to, twimlUrl);
    return res.status(200).json({ sid: r.sid, status: r.status });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || 'Failed' });
  }
}
