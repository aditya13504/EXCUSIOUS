// pages/api/toggle-favorite.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getUserFromReq } from '../../lib/auth';  
import { supabaseServer } from '../../lib/supabase.server'; 

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const user = await getUserFromReq(req);
    const { excuse_id, favorite } = req.body;
    if (!excuse_id) return res.status(400).json({ error: 'excuse_id required' });

    const { data: excuse, error: fetchErr } = await supabaseServer.from('excuses').select('id,user_id').eq('id', excuse_id).single();
    if (fetchErr) throw fetchErr;
    if (!excuse || excuse.user_id !== user.id) return res.status(403).json({ error: 'Forbidden' });

    const { data, error } = await supabaseServer.from('excuses').update({ favorite: !!favorite }).eq('id', excuse_id).select().single();
    if (error) throw error;

    await supabaseServer.from('audit_logs').insert([{ user_id: user.id, action: 'toggle_favorite', meta: { excuse_id, favorite } }]);
    res.status(200).json({ saved: data });
  } catch (err: any) {
    console.error('toggle-favorite error', err);
    res.status(500).json({ error: err.message ?? 'Error' });
  }
}
