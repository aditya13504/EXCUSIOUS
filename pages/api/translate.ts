import type { NextApiRequest, NextApiResponse } from 'next';
import { getUserFromReq } from '../../lib/auth';
import { callGemini } from '../../lib/ai.server';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    await getUserFromReq(req); // require auth to prevent abuse
    const { text, to } = req.body || {};
    if (!text || !to) return res.status(400).json({ error: 'text and to are required' });
    const prompt = `Translate the following text into ${to}. Return only the translation, no commentary. Text: """${text}"""`;
  const out = await callGemini(prompt, 'gemini-1.5-flash', 300);
    return res.status(200).json({ translation: out });
  } catch (e: any) {
    return res.status(500).json({ error: e.message || 'translate failed' });
  }
}
