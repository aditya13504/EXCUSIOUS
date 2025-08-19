// pages/api/predict-scenarios.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getUserFromReq } from '../../lib/auth';
import { supabaseServer } from '../../lib/supabase.server';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).end();
  try {
    const user = await getUserFromReq(req);

    const { data: excuses, error } = await supabaseServer
      .from('excuses')
      .select('id, scenario, created_at')
      .eq('user_id', user.id);

    if (error) throw error;

    if (!excuses?.length) return res.status(200).json({ predictions: [] });

    // Count frequency by scenario & time window
    const freq: Record<string, number> = {};
    excuses.forEach(e => {
      const date = new Date(e.created_at);
      const day = date.getDay();
      const hour = date.getHours();
      const key = `${e.scenario}_${day}_${Math.floor(hour / 4)}`; // 6-hour blocks
      freq[key] = (freq[key] || 0) + 1;
    });

    // Pick top keys
    const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
    const topPatterns = sorted.slice(0, 3).map(([key, count]) => {
      const [scenario, day, block] = key.split('_');
      return { scenario, day: Number(day), timeBlock: Number(block), count };
    });

    res.status(200).json({ predictions: topPatterns });
  } catch (err: any) {
    res.status(500).json({ error: err.message ?? 'Server error' });
  }
}