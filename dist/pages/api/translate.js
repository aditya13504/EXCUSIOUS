"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_1 = require("../../lib/auth");
const ai_server_1 = require("../../lib/ai.server");
async function handler(req, res) {
    if (req.method !== 'POST')
        return res.status(405).end();
    try {
        await (0, auth_1.getUserFromReq)(req); // require auth to prevent abuse
        const { text, to } = req.body || {};
        if (!text || !to)
            return res.status(400).json({ error: 'text and to are required' });
        const prompt = `Translate the following text into ${to}. Return only the translation, no commentary. Text: """${text}"""`;
        const out = await (0, ai_server_1.callGemini)(prompt, 'gemini-1.5-flash', 300);
        return res.status(200).json({ translation: out });
    }
    catch (e) {
        return res.status(500).json({ error: e.message || 'translate failed' });
    }
}
exports.default = handler;
