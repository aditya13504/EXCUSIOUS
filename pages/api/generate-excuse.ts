import type { NextApiRequest, NextApiResponse } from 'next';
import { callGemini } from '../../lib/ai.server';
import { getUserFromReq } from '../../lib/auth';
import { supabaseServer } from '../../lib/supabase.server';

type Body = {
  scenario?: string;
  urgency?: number;
  tone?: string;
  language?: string;
  context?: string;
  markDemo?: boolean;
};

const unsafeKeywords = ['fake id', 'forgery', 'passport', 'id card', 'impersonate', 'spoof', 'illegal'];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  // require auth to avoid abuse of AI generation endpoint
  try {
    const user = await getUserFromReq(req);
  } catch (e: any) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const body = req.body as Body;
  const joined = `${body.scenario ?? ''} ${body.context ?? ''}`.toLowerCase();
  if (unsafeKeywords.some(k => joined.includes(k))) {
    return res.status(400).json({ error: 'Request contains disallowed content' });
  }
  // Determine target language: prioritize request body, then user profile locale, default to en
  let targetLang = (body.language || '').trim();
  if (!targetLang) {
    try {
      const { data: prof } = await supabaseServer.from('profiles').select('locale').eq('id', (await getUserFromReq(req)).id).single();
      targetLang = (prof?.locale as string) || 'en';
    } catch {
      targetLang = 'en';
    }
  }

  const prompt = `
You are an assistant that composes ethical, honest, and professional messages for legitimate scenarios.
Scenario: ${body.scenario ?? 'general'}
Urgency: ${body.urgency ?? 'normal'}
Tone: ${body.tone ?? 'polite'}
Language: ${targetLang}
Context: ${body.context ?? 'none'}

Return a short message (max 200 words). If markDemo is true, prepend "DEMO SAMPLE —" to the message.
Also return a 1-2 sentence note describing how the message was generated (for auditing).
`;

  try {
    const excuse = await callGemini(prompt);
    return res.status(200).json({ excuse });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
