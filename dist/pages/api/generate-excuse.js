"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ai_server_1 = require("../../lib/ai.server");
const auth_1 = require("../../lib/auth");
const supabase_server_1 = require("../../lib/supabase.server");
const unsafeKeywords = ['fake id', 'forgery', 'passport', 'id card', 'impersonate', 'spoof', 'illegal'];
async function handler(req, res) {
    if (req.method !== 'POST')
        return res.status(405).end();
    // require auth to avoid abuse of AI generation endpoint
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
    }
    catch (e) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const body = req.body;
    const joined = `${body.scenario ?? ''} ${body.context ?? ''}`.toLowerCase();
    if (unsafeKeywords.some(k => joined.includes(k))) {
        return res.status(400).json({ error: 'Request contains disallowed content' });
    }
    // Determine target language: prioritize request body, then user profile locale, default to en
    let targetLang = (body.language || '').trim();
    if (!targetLang) {
        try {
            const { data: prof } = await supabase_server_1.supabaseServer.from('profiles').select('locale').eq('id', (await (0, auth_1.getUserFromReq)(req)).id).single();
            targetLang = prof?.locale || 'en';
        }
        catch {
            targetLang = 'en';
        }
    }
    const prompt = `
You are an assistant that composes ethical, honest, and professional messages for legitimate scenarios.
Scenario: ${body.scenario ?? 'general'}
Urgency: ${body.urgency ?? 'normal'}
Tone: ${body.tone ?? 'polite'}
Language: ${targetLang}
Context: ${body.context ?? 'none'}

Return a short message (max 200 words). If markDemo is true, prepend "DEMO SAMPLE —" to the message.
Also return a 1-2 sentence note describing how the message was generated (for auditing).
`;
    try {
        const excuse = await (0, ai_server_1.callGemini)(prompt);
        return res.status(200).json({ excuse });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ error: err.message });
    }
}
exports.default = handler;
