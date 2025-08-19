"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_1 = require("../../lib/auth");
const supabase_server_1 = require("../../lib/supabase.server");
async function handler(req, res) {
    if (req.method !== 'GET')
        return res.status(405).end();
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
        // Fetch all saved excuses for this user
        const { data: excuses, error } = await supabase_server_1.supabaseServer
            .from('excuses')
            .select('id, title, content, favorite, created_at')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(200);
        if (error)
            throw error;
        res.status(200).json({ history: excuses || [] });
    }
    catch (err) {
        // If no auth token provided, return an empty history instead of erroring
        const msg = String(err?.message || '');
        if (msg.includes('Missing Authorization token')) {
            return res.status(200).json({ history: [] });
        }
        console.error('history error', err);
        res.status(401).json({ error: msg || 'Unauthorized' });
    }
}
exports.default = handler;
