"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_1 = require("../../lib/auth");
const supabase_server_1 = require("../../lib/supabase.server");
async function handler(req, res) {
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
        if (req.method === 'GET') {
            const { data } = await supabase_server_1.supabaseServer.from('profiles').select('full_name,email,locale').eq('id', user.id).single();
            return res.status(200).json({ profile: data });
        }
        if (req.method === 'POST') {
            const { email, locale, full_name } = req.body;
            const payload = { id: user.id };
            if (email)
                payload.email = email;
            if (locale)
                payload.locale = locale;
            if (full_name)
                payload.full_name = full_name;
            const { data } = await supabase_server_1.supabaseServer.from('profiles').upsert(payload, { onConflict: 'id' }).select().single();
            return res.status(200).json({ profile: data });
        }
        return res.status(405).end();
    }
    catch (err) {
        console.error('profile error', err);
        return res.status(500).json({ error: err.message });
    }
}
exports.default = handler;
