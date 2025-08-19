"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_1 = require("../../lib/auth");
const supabase_server_1 = require("../../lib/supabase.server");
// Demo-only: creates an in-app notification that simulates a "text"; no external SMS is sent.
async function handler(req, res) {
    if (req.method !== 'POST')
        return res.status(405).end();
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
        const { from = 'Phone Number', message = 'Please call me ASAP.' } = req.body || {};
        await supabase_server_1.supabaseServer.from('notifications').insert([{ user_id: user.id, message: `[SMS] ${from}: ${message}`, created_at: new Date().toISOString() }]);
        res.status(200).json({ ok: true });
    }
    catch (err) {
        res.status(401).json({ error: err.message || 'Unauthorized' });
    }
}
exports.default = handler;
