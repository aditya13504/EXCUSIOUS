// pages/api/profile.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getUserFromReq } from '../../lib/auth';
import { supabaseServer } from '../../lib/supabase.server';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await getUserFromReq(req);

    if (req.method === 'GET') {
      const { data } = await supabaseServer.from('profiles').select('full_name,email,locale').eq('id', user.id).single();
      return res.status(200).json({ profile: data });
    }

    if (req.method === 'POST') {
      const { email, locale, full_name } = req.body;
      const payload: any = { id: user.id };
      if (email) payload.email = email;
      if (locale) payload.locale = locale;
      if (full_name) payload.full_name = full_name;

      const { data } = await supabaseServer.from('profiles').upsert(payload, { onConflict: 'id' }).select().single();
      return res.status(200).json({ profile: data });
    }

    return res.status(405).end();
  } catch (err: any) {
    console.error('profile error', err);
    return res.status(500).json({ error: err.message });
  }
}