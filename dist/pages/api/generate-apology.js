"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ai_server_1 = require("../../lib/ai.server");
const auth_1 = require("../../lib/auth");
const supabase_server_1 = require("../../lib/supabase.server");
async function handler(req, res) {
    if (req.method !== 'POST')
        return res.status(405).end();
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
        const { style = 'professional', context = '', language = '' } = req.body || {};
        let lang = (language || '').trim();
        if (!lang) {
            const { data } = await supabase_server_1.supabaseServer.from('profiles').select('locale').eq('id', user.id).single();
            lang = data?.locale || 'English';
        }
        const prompt = `Create a concise apology message in ${lang}. Style: ${style}. The message must be sincere, accountable, and propose a remedy. Context: ${context}. Limit to 120 words.`;
        const text = await (0, ai_server_1.callGemini)(prompt);
        res.status(200).json({ apology: text });
    }
    catch (err) {
        res.status(401).json({ error: err.message || 'Unauthorized' });
    }
}
exports.default = handler;
