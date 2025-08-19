import type { NextApiRequest, NextApiResponse } from 'next';
import { callGemini } from '../../lib/ai.server';
import { getUserFromReq } from '../../lib/auth';
import { supabaseServer } from '../../lib/supabase.server';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const user = await getUserFromReq(req);
    const { style = 'professional', context = '', language = '' } = req.body || {};
    let lang = (language || '').trim();
    if (!lang) {
      const { data } = await supabaseServer.from('profiles').select('locale').eq('id', user.id).single();
      lang = (data?.locale as string) || 'English';
    }
    const prompt = `Create a concise apology message in ${lang}. Style: ${style}. The message must be sincere, accountable, and propose a remedy. Context: ${context}. Limit to 120 words.`;
    const text = await callGemini(prompt);
    res.status(200).json({ apology: text });
  } catch (err: any) {
    res.status(401).json({ error: err.message || 'Unauthorized' });
  }
}
