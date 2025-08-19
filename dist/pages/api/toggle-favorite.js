"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_1 = require("../../lib/auth");
const supabase_server_1 = require("../../lib/supabase.server");
async function handler(req, res) {
    if (req.method !== 'POST')
        return res.status(405).end();
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
        const { excuse_id, favorite } = req.body;
        if (!excuse_id)
            return res.status(400).json({ error: 'excuse_id required' });
        const { data: excuse, error: fetchErr } = await supabase_server_1.supabaseServer.from('excuses').select('id,user_id').eq('id', excuse_id).single();
        if (fetchErr)
            throw fetchErr;
        if (!excuse || excuse.user_id !== user.id)
            return res.status(403).json({ error: 'Forbidden' });
        const { data, error } = await supabase_server_1.supabaseServer.from('excuses').update({ favorite: !!favorite }).eq('id', excuse_id).select().single();
        if (error)
            throw error;
        await supabase_server_1.supabaseServer.from('audit_logs').insert([{ user_id: user.id, action: 'toggle_favorite', meta: { excuse_id, favorite } }]);
        res.status(200).json({ saved: data });
    }
    catch (err) {
        console.error('toggle-favorite error', err);
        res.status(500).json({ error: err.message ?? 'Error' });
    }
}
exports.default = handler;
