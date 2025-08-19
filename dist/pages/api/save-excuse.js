"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const supabase_server_1 = require("../../lib/supabase.server");
const auth_1 = require("../../lib/auth");
async function handler(req, res) {
    if (req.method !== 'POST')
        return res.status(405).end();
    try {
        const user = await (0, auth_1.getUserFromReq)(req); // throws if unauthorized
        const { title = 'Untitled', content = '', is_template = false, is_demo = true, tts_url = null } = req.body;
        if (!content || typeof content !== 'string')
            return res.status(400).json({ error: 'Content is required' });
        const payload = {
            user_id: user.id,
            title,
            content,
            is_template,
            is_demo,
            tts_path: tts_url,
            created_at: new Date().toISOString()
        };
        const { data, error } = await supabase_server_1.supabaseServer.from('excuses').insert([payload]).select().single();
        if (error)
            throw error;
        // log audit
        await supabase_server_1.supabaseServer.from('audit_logs').insert([{ user_id: user.id, action: 'save_excuse', meta: { excuse_id: data.id } }]);
        res.status(200).json({ saved: data });
    }
    catch (err) {
        console.error('save-excuse error', err);
        res.status(401).json({ error: err.message ?? 'Save error' });
    }
}
exports.default = handler;
