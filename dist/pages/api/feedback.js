"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_1 = require("../../lib/auth");
const supabase_server_1 = require("../../lib/supabase.server");
async function handler(req, res) {
    if (req.method !== 'POST')
        return res.status(405).end();
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
        const { excuse_id, score } = req.body;
        if (!excuse_id || ![1, -1].includes(score)) {
            return res.status(400).json({ error: 'Invalid params' });
        }
        const { error } = await supabase_server_1.supabaseServer.from('excuse_feedback').insert({
            user_id: user.id,
            excuse_id,
            score
        });
        if (error)
            throw error;
        res.status(200).json({ ok: true });
    }
    catch (err) {
        res.status(500).json({ error: err.message ?? 'Server error' });
    }
}
exports.default = handler;
