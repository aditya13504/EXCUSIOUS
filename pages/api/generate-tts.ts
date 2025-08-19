// pages/api/generate-tts.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { callHfTts } from '../../lib/ai.server';
import { supabaseServer } from '../../lib/supabase.server';
import { v4 as uuidv4 } from 'uuid';
import { getUserFromReq } from '../../lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const user = await getUserFromReq(req); // ensure request is authenticated
    const { text, model = 'espnet/kan-bayashi_ljspeech_vits' } = req.body;
    if (!text) return res.status(400).json({ error: 'Missing text' });

    const audioBuffer = await callHfTts(text, model);
    const filename = `tts/${user.id}/${uuidv4()}.mp3`;

    const { data, error: upErr } = await supabaseServer.storage.from('media').upload(filename, audioBuffer, {
      contentType: 'audio/mpeg',
      upsert: true
    });
    if (upErr) throw upErr;

    const { data: urlData } = await supabaseServer.storage.from('media').createSignedUrl(filename, 3600);
    const publicUrl = urlData?.signedUrl ?? null;

    await supabaseServer.from('audit_logs').insert([{ user_id: user.id, action: 'generate_tts', meta: { path: filename } }]);

    res.status(200).json({ url: publicUrl, path: filename });
  } catch (err: any) {
    console.error('generate-tts error', err);
    res.status(401).json({ error: err.message ?? 'TTS error' });
  }
}
