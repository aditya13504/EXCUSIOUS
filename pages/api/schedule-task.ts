import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseServer } from '../../lib/supabase.server';
import { getUserFromReq } from '../../lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  const { excuse_id, scheduled_for, consent_given = false } = req.body;
  try {
    const user = await getUserFromReq(req);
    if (!excuse_id || !scheduled_for) return res.status(400).json({ error: 'Missing fields' });
    // normalize scheduled_for to ISO string in UTC
    const when = new Date(scheduled_for);
    if (isNaN(when.getTime())) return res.status(400).json({ error: 'Invalid scheduled_for datetime' });
    const payload = {
      user_id: user.id,
      excuse_id,
      scheduled_for: when.toISOString(),
      consent_given: !!consent_given,
      status: 'pending',
      created_at: new Date().toISOString()
    };
    const { data, error } = await supabaseServer.from('schedule_tasks').insert([payload]).select();
    if (error) throw error;
    res.status(200).json({ task: data?.[0] ?? null });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Schedule error' });
  }
}
