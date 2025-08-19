"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_1 = require("../../lib/auth");
const supabase_server_1 = require("../../lib/supabase.server");
async function handler(req, res) {
    if (req.method !== 'POST')
        return res.status(405).end();
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
        const { id } = req.body || {};
        if (!id)
            return res.status(400).json({ error: 'Missing id' });
        const { error } = await supabase_server_1.supabaseServer.from('excuses').delete().eq('id', id).eq('user_id', user.id);
        if (error)
            throw error;
        return res.status(200).json({ ok: true });
    }
    catch (err) {
        return res.status(500).json({ error: err.message || 'Delete failed' });
    }
}
exports.default = handler;
