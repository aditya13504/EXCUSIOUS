"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ai_server_1 = require("../../lib/ai.server");
const auth_1 = require("../../lib/auth");
const supabase_server_1 = require("../../lib/supabase.server");
async function handler(req, res) {
    if (req.method !== 'POST')
        return res.status(405).end();
    try {
        await (0, auth_1.getUserFromReq)(req);
    }
    catch {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const { scenario = 'general', tone = 'polite' } = req.body || {};
    let language = (req.body?.language || '').trim();
    if (!language) {
        try {
            const user = await (0, auth_1.getUserFromReq)(req);
            const { data: prof } = await supabase_server_1.supabaseServer.from('profiles').select('locale').eq('id', user.id).single();
            language = prof?.locale || 'English';
        }
        catch {
            language = 'English';
        }
    }
    const prompt = `
Create 8 short message templates as HTML list items (<li>) for the following context.
Each template should be concise (1-3 sentences), safe, and honest—no deception.
Return only an <ul> with <li> items. No preamble.
Scenario: ${scenario}
Tone: ${tone}
Language: ${language || 'English'}
`;
    try {
        const htmlList = await (0, ai_server_1.callGemini)(prompt);
        // Extract list items to array of HTML strings (fallback to default set if parsing fails)
        const items = [];
        const liRegex = /<li[\s\S]*?>[\s\S]*?<\/li>/gi;
        const matches = htmlList.match(liRegex) || [];
        for (const m of matches)
            items.push(m);
        const defaults = [
            "<p>Hey [Name], I might be a little late due to unexpected delays. I\'ll keep you posted and make up for the time.</p>",
            "<p>Hi [Name], quick heads-up: a work task needs my immediate attention. I\'ll join as soon as I can.</p>",
            "<p>Apologies, [Name]. I\'m dealing with a scheduling conflict and will follow up shortly with options.</p>",
            "<p>Hi [Name], I\'m not at my best today and need to rest. Could we reschedule?</p>",
            "<p>Hi [Name], I\'m caught in traffic and running late. I\'ll be there as soon as possible.</p>",
            "<p>Hey [Name], something urgent came up. Can we move our plan to later today or tomorrow?</p>",
            "<p>Hi [Name], thanks for understanding—need a bit more time to finish this properly. I\'ll update you soon.</p>",
            "<p>Hello [Name], could we switch to a quick call instead? It\'ll help me share the update faster.</p>"
        ];
        const templates = items.length ? items : defaults.map(d => `<li>${d}</li>`);
        return res.status(200).json({ templates });
    }
    catch (err) {
        return res.status(500).json({ error: err.message || 'Template generation failed' });
    }
}
exports.default = handler;
