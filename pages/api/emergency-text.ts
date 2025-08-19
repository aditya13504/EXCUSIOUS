import type { NextApiRequest, NextApiResponse } from 'next';
import { getUserFromReq } from '../../lib/auth';
import { supabaseServer } from '../../lib/supabase.server';

// Demo-only: creates an in-app notification that simulates a "text"; no external SMS is sent.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const user = await getUserFromReq(req);
    const { from = 'Phone Number', message = 'Please call me ASAP.' } = req.body || {};
    await supabaseServer.from('notifications').insert([{ user_id: user.id, message: `[SMS] ${from}: ${message}`, created_at: new Date().toISOString() }]);
    res.status(200).json({ ok: true });
  } catch (err: any) {
    res.status(401).json({ error: err.message || 'Unauthorized' });
  }
}
