// pages/api/feedback.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getUserFromReq } from '../../lib/auth';
import { supabaseServer } from '../../lib/supabase.server';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const user = await getUserFromReq(req);
    const { excuse_id, score } = req.body;
    if (!excuse_id || ![1, -1].includes(score)) {
      return res.status(400).json({ error: 'Invalid params' });
    }

    const { error } = await supabaseServer.from('excuse_feedback').insert({
      user_id: user.id,
      excuse_id,
      score
    });

    if (error) throw error;
    res.status(200).json({ ok: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message ?? 'Server error' });
  }
}
