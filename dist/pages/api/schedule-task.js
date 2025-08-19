"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const supabase_server_1 = require("../../lib/supabase.server");
const auth_1 = require("../../lib/auth");
async function handler(req, res) {
    if (req.method !== 'POST')
        return res.status(405).end();
    const { excuse_id, scheduled_for, consent_given = false } = req.body;
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
        if (!excuse_id || !scheduled_for)
            return res.status(400).json({ error: 'Missing fields' });
        // normalize scheduled_for to ISO string in UTC
        const when = new Date(scheduled_for);
        if (isNaN(when.getTime()))
            return res.status(400).json({ error: 'Invalid scheduled_for datetime' });
        const payload = {
            user_id: user.id,
            excuse_id,
            scheduled_for: when.toISOString(),
            consent_given: !!consent_given,
            status: 'pending',
            created_at: new Date().toISOString()
        };
        const { data, error } = await supabase_server_1.supabaseServer.from('schedule_tasks').insert([payload]).select();
        if (error)
            throw error;
        res.status(200).json({ task: data?.[0] ?? null });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Schedule error' });
    }
}
exports.default = handler;
