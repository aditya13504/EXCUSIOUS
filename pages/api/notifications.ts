import type { NextApiRequest, NextApiResponse } from 'next';
import { getUserFromReq } from '../../lib/auth';
import { supabaseServer } from '../../lib/supabase.server';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await getUserFromReq(req);

    if (req.method === 'GET') {
      const { data, error } = await supabaseServer
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return res.status(200).json({ notifications: data });
    }

    if (req.method === 'POST') {
      const { id } = req.body;
      const { error } = await supabaseServer
        .from('notifications')
        .update({ read: true })
        .eq('id', id)
        .eq('user_id', user.id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).end();
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
}
