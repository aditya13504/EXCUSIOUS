"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const supabase_server_1 = require("../../lib/supabase.server");
const auth_1 = require("../../lib/auth");
async function handler(req, res) {
    if (req.method !== 'GET')
        return res.status(405).end();
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
        const { data, error } = await supabase_server_1.supabaseServer
            .from('schedule_tasks')
            .select('id, user_id, excuse_id, scheduled_for, status, created_at, excuses(title)')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });
        if (error)
            throw error;
        res.status(200).json({ tasks: data || [] });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Failed to load' });
    }
}
exports.default = handler;
