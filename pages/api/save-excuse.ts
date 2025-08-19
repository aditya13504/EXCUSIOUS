// pages/api/save-excuse.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseServer } from '../../lib/supabase.server';
import { getUserFromReq } from '../../lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const user = await getUserFromReq(req); // throws if unauthorized
    const { title = 'Untitled', content = '', is_template = false, is_demo = true, tts_url = null } = req.body;

    if (!content || typeof content !== 'string') return res.status(400).json({ error: 'Content is required' });

    const payload: any = {
      user_id: user.id,
      title,
      content,
      is_template,
      is_demo,
      tts_path: tts_url,
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabaseServer.from('excuses').insert([payload]).select().single();
    if (error) throw error;

    // log audit
    await supabaseServer.from('audit_logs').insert([{ user_id: user.id, action: 'save_excuse', meta: { excuse_id: data.id } }]);

    res.status(200).json({ saved: data });
  } catch (err: any) {
    console.error('save-excuse error', err);
    res.status(401).json({ error: err.message ?? 'Save error' });
  }
}
