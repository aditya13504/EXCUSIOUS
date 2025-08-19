// pages/api/my-proofs.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getUserFromReq } from '../../lib/auth';  
import { supabaseServer } from '../../lib/supabase.server';  

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).end();
  try {
    const user = await getUserFromReq(req);
    // fetch proofs for user
    const { data: proofs, error } = await supabaseServer
      .from('proofs')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) throw error;

    // For approved proofs, get signed url
    const enriched = await Promise.all((proofs || []).map(async (p: any) => {
      if (p.status === 'approved') {
  const { data: urlData } = await supabaseServer.storage.from('media').createSignedUrl(p.path, 60 * 60);
  return { ...p, signedUrl: urlData?.signedUrl ?? null };
      }
      return p;
    }));

    res.status(200).json({ proofs: enriched });
  } catch (err: any) {
    console.error('my-proofs error', err);
    res.status(401).json({ error: err.message ?? 'Unauthorized' });
  }
}
