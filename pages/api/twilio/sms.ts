import type { NextApiRequest, NextApiResponse } from 'next';
import { getUserFromReq } from '../../../lib/auth';
import { sendSms, twilioEnabled } from '../../../lib/twilio.server';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    await getUserFromReq(req);
    if (!twilioEnabled) return res.status(400).json({ error: 'Twilio not configured' });
    const { to, body } = req.body || {};
    if (!to || !body) return res.status(400).json({ error: 'Missing to or body' });
    const r = await sendSms(to, body);
    return res.status(200).json({ sid: r.sid, status: r.status });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || 'Failed' });
  }
}
