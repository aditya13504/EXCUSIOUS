// pages/api/history.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getUserFromReq } from '../../lib/auth';
import { supabaseServer } from '../../lib/supabase.server';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).end();
  try {
    const user = await getUserFromReq(req);

    // Fetch all saved excuses for this user
    const { data: excuses, error } = await supabaseServer
      .from('excuses')
      .select('id, title, content, favorite, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) throw error;

    res.status(200).json({ history: excuses || [] });
  } catch (err: any) {
    // If no auth token provided, return an empty history instead of erroring
    const msg = String(err?.message || '');
    if (msg.includes('Missing Authorization token')) {
      return res.status(200).json({ history: [] });
    }
    console.error('history error', err);
    res.status(401).json({ error: msg || 'Unauthorized' });
  }
}
