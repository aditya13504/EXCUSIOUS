// small API to moderate arbitrary text server-side
import type { NextApiRequest, NextApiResponse } from 'next';
import { getUserFromReq } from '../../lib/auth';
import { moderateText } from '../../lib/moderation';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await getUserFromReq(req);
    if (req.method !== 'POST') return res.status(405).end();
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'text required' });
    const result = await moderateText(text);
    return res.status(200).json(result);
  } catch (err: any) {
    console.error('moderate-text error', err);
    return res.status(500).json({ error: err.message });
  }
}
