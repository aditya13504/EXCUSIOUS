import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseServer } from '../../lib/supabase.server';
import { getUserFromReq } from '../../lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).end();
  try {
    const user = await getUserFromReq(req);
    const { data, error } = await supabaseServer
      .from('schedule_tasks')
      .select('id, user_id, excuse_id, scheduled_for, status, created_at, excuses(title)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.status(200).json({ tasks: data || [] });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to load' });
  }
}
