import type { NextApiRequest, NextApiResponse } from 'next';
import { getUserFromReq } from '../../lib/auth';
import { supabaseServer } from '../../lib/supabase.server';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const user = await getUserFromReq(req);
    const { id } = req.body || {};
    if (!id) return res.status(400).json({ error: 'Missing id' });
    const { error } = await supabaseServer.from('excuses').delete().eq('id', id).eq('user_id', user.id);
    if (error) throw error;
    return res.status(200).json({ ok: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Delete failed' });
  }
}
