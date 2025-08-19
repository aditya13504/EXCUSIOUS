// pages/api/admin/review-proofs.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseServer } from '../../../lib/supabase.server';
import { getUserFromReq } from '../../../lib/auth';
import { sendApprovalEmail } from '../../../utils/send-email';

const ADMIN_UIDS = (process.env.ADMIN_UIDS || '').split(',').filter(Boolean);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const adminUser = await getUserFromReq(req);
    if (!ADMIN_UIDS.includes(adminUser.id)) return res.status(403).json({ error: 'Forbidden' });

    if (req.method === 'GET') {
      const previewId = req.query.preview_id as string | undefined;
      if (previewId) {
        const { data: proof } = await supabaseServer.from('proofs').select('*').eq('id', previewId).single();
        if (!proof) return res.status(404).json({ error: 'Not found' });
        const { data: urlData } = await supabaseServer.storage.from('media').createSignedUrl(proof.path, 60 * 60);
        if (!urlData || !urlData.signedUrl) return res.status(500).json({ error: 'Failed to generate signed URL' });
        return res.status(200).json({ signedUrl: urlData.signedUrl });
      }

      const { data } = await supabaseServer.from('proofs').select('*').eq('status', 'pending').order('created_at', { ascending: false }).limit(200);
      const enriched = await Promise.all((data || []).map(async (p: any) => {
        const { data: urlData } = await supabaseServer.storage.from('media').createSignedUrl(p.path, 60 * 60);
        return { ...p, preview_url: urlData?.signedUrl ?? null };
      }));
      return res.status(200).json({ pending: enriched });
    }

    if (req.method === 'POST') {
      const { proof_id, action, note } = req.body;
      if (!proof_id || !['approve','reject'].includes(action)) return res.status(400).json({ error: 'Bad request' });

      const newStatus = action === 'approve' ? 'approved' : 'rejected';
      const { data: proof } = await supabaseServer.from('proofs').update({ status: newStatus }).eq('id', proof_id).select().single();
      if (!proof) return res.status(404).json({ error: 'Not found' });

      await supabaseServer.from('notifications').insert([{ user_id: proof.user_id, message: newStatus === 'approved' ? 'Your proof has been approved.' : 'Your proof was rejected.', created_at: new Date().toISOString() }]);

      // Try to send email if profile.email exists
      const { data: profile } = await supabaseServer.from('profiles').select('email').eq('id', proof.user_id).single();
      if (profile?.email && newStatus === 'approved') {
        try {
          await sendApprovalEmail(profile.email, 'Your proof is approved', `<p>Your proof <strong>${proof.type}</strong> has been approved by admin.</p>`);
        } catch (e) {
          console.warn('sendApprovalEmail error', e);
        }
      }

      if (newStatus === 'approved') {
        const { data: urlData } = await supabaseServer.storage.from('media').createSignedUrl(proof.path, 60 * 60);
        await supabaseServer.from('audit_logs').insert([{ user_id: adminUser.id, action: 'approve_proof', meta: { proof_id } }]);
        if (!urlData || !urlData.signedUrl) {
          return res.status(500).json({ error: 'Failed to generate signed URL' });
        }
        return res.status(200).json({ proof, signedUrl: urlData.signedUrl });
      } else {
        await supabaseServer.from('audit_logs').insert([{ user_id: adminUser.id, action: 'reject_proof', meta: { proof_id, note } }]);
        return res.status(200).json({ proof });
      }
    }

    return res.status(405).end();
  } catch (err: any) {
    console.error('admin review error', err);
    return res.status(500).json({ error: err.message });
  }
}