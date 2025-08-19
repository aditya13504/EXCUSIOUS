"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_1 = require("../../lib/auth");
const supabase_server_1 = require("../../lib/supabase.server");
async function handler(req, res) {
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
        if (req.method === 'GET') {
            const { data, error } = await supabase_server_1.supabaseServer
                .from('notifications')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });
            if (error)
                throw error;
            return res.status(200).json({ notifications: data });
        }
        if (req.method === 'POST') {
            const { id } = req.body;
            const { error } = await supabase_server_1.supabaseServer
                .from('notifications')
                .update({ read: true })
                .eq('id', id)
                .eq('user_id', user.id);
            if (error)
                throw error;
            return res.status(200).json({ ok: true });
        }
        res.status(405).end();
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
}
exports.default = handler;
