// pages/api/export-pdf.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseServer } from '../../lib/supabase.server';
import { getUserFromReq } from '../../lib/auth';
import { v4 as uuidv4 } from 'uuid';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const user = await getUserFromReq(req);

    // Accept either:
    // - body.pdf_base64 (string) OR
    // - body.text + body.is_demo + body.signature (then server can generate PDF, but we prefer client-created PDF)
    const { pdf_base64, filename: clientFilename } = req.body;
    if (!pdf_base64) return res.status(400).json({ error: 'Missing pdf_base64' });

    const buffer = Buffer.from(pdf_base64, 'base64');
    const filename = `pdf/${user.id}/${clientFilename ?? uuidv4()}.pdf`;

    const { error } = await supabaseServer.storage.from('media').upload(filename, buffer, {
      contentType: 'application/pdf',
      upsert: true
    });
    if (error) throw error;

  const { data: urlData } = await supabaseServer.storage.from('media').createSignedUrl(filename, 60 * 60); // 1 hour
    await supabaseServer.from('audit_logs').insert([{ user_id: user.id, action: 'export_pdf', meta: { path: filename } }]);

  res.status(200).json({ url: urlData?.signedUrl ?? null, path: filename });
  } catch (err: any) {
    console.error('export-pdf error', err);
    res.status(401).json({ error: err.message ?? 'Export PDF error' });
  }
}
