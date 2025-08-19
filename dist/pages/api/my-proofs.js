"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_1 = require("../../lib/auth");
const supabase_server_1 = require("../../lib/supabase.server");
async function handler(req, res) {
    if (req.method !== 'GET')
        return res.status(405).end();
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
        // fetch proofs for user
        const { data: proofs, error } = await supabase_server_1.supabaseServer
            .from('proofs')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(200);
        if (error)
            throw error;
        // For approved proofs, get signed url
        const enriched = await Promise.all((proofs || []).map(async (p) => {
            if (p.status === 'approved') {
                const { data: urlData } = await supabase_server_1.supabaseServer.storage.from('media').createSignedUrl(p.path, 60 * 60);
                return { ...p, signedUrl: urlData?.signedUrl ?? null };
            }
            return p;
        }));
        res.status(200).json({ proofs: enriched });
    }
    catch (err) {
        console.error('my-proofs error', err);
        res.status(401).json({ error: err.message ?? 'Unauthorized' });
    }
}
exports.default = handler;
