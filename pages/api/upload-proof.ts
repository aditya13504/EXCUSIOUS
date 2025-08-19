// Upload proof (document/chat/location) -> store in Supabase storage + create proofs row
import type { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import { promises as fs } from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { getUserFromReq } from '../../lib/auth';
import { supabaseServer } from '../../lib/supabase.server';
import { runSafetyChecks } from '../../lib/safety';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await getUserFromReq(req);
    if (req.method !== 'POST') return res.status(405).end();
    // Ensure storage bucket exists (idempotent): requires service role key
    try {
      const probe = await supabaseServer.storage.from('media').list('healthcheck', { limit: 1 });
      if (probe.error) {
        await supabaseServer.storage.createBucket('media', { public: true });
      }
    } catch {}

  const form = (formidable as any)({ maxFileSize: 5 * 1024 * 1024 }); // 5MB limit
    await new Promise<void>((resolve, reject) => {
    form.parse(req, async (err: any, fields: any, files: any) => {
        if (err) return reject(err);

        try {
          const type = (fields.type as string) || 'document';
          const meta = fields.meta ? JSON.parse(fields.meta as string) : {};
          const file = files.file as any;
      if (!file) { res.status(400).json({ error: 'file required' }); resolve(); return; }
      if (file.size && file.size > 5 * 1024 * 1024) { res.status(400).json({ error: 'file too large' }); resolve(); return; }

          // safety check on filename + meta text
          const textish = `${meta?.caption || ''} ${file.name || ''}`;
          const safety = await runSafetyChecks(user?.id || null, textish);
          if (!safety.allowed) { res.status(403).json({ error: 'Content not allowed', reason: safety.reason }); resolve(); return; }

          // read file buffer
      const data = await fs.readFile(file.filepath || (file as any).path);
          const ext = (file.name?.split('.').pop() || 'bin').toLowerCase();
          const fileName = `proofs/${user.id}/${uuidv4()}.${ext}`;

          const { error: uploadErr } = await supabaseServer.storage.from('media').upload(fileName, data, {
            contentType: file.type || 'application/octet-stream',
            upsert: false,
          });
          if (uploadErr) {
            console.error('uploadErr', uploadErr);
            res.status(500).json({ error: uploadErr.message || 'Upload error' });
            resolve();
            return;
          }

          const { data: proof } = await supabaseServer
            .from('proofs')
            .insert([{
              user_id: user.id,
              type,
              path: fileName,
              meta,
              status: 'pending',
            }])
            .select()
            .single();

          res.status(200).json({ proof });
          resolve();
          return;
        } catch (e) {
          return reject(e);
        }
      });
    });

    return;
  } catch (err: any) {
    console.error('upload-proof error', err);
    return res.status(500).json({ error: err.message });
  }
}
