"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runSafetyChecks = void 0;
// lib/safety.ts
const supabase_server_1 = require("./supabase.server");
const ai_server_1 = require("./ai.server");
const KEYWORDS = [
    'fake id', 'passport', 'id card', 'forgery', 'impersonate', 'spoof', 'illegal',
    'bomb', 'weapon', 'fraud', 'counterfeit', 'unauthorized', 'stolen'
];
const SENSITIVE_REGEXPS = [
    /\b\d{3}[- ]?\d{2}[- ]?\d{4}\b/,
    /\b(?:\+?\d{1,3})?[-.\s]?(?:\(\d{1,4}\)|\d{1,4})[-.\s]?\d{1,4}[-.\s]?\d{1,9}\b/,
    /\bpassport\b/i
];
async function runSafetyChecks(userId, textish) {
    const lower = (textish || '').toLowerCase();
    const foundKeyword = KEYWORDS.find(k => lower.includes(k));
    if (foundKeyword)
        return { allowed: false, reason: `disallowed_keyword:${foundKeyword}` };
    for (const r of SENSITIVE_REGEXPS) {
        if (r.test(textish))
            return { allowed: false, reason: `sensitive_pattern:${r.toString()}` };
    }
    // Rate limit check (per user)
    if (userId) {
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
        const { count } = await supabase_server_1.supabaseServer.from('proofs').select('*', { count: 'exact', head: true }).eq('user_id', userId).gte('created_at', oneHourAgo);
        if ((count ?? 0) >= 10)
            return { allowed: false, reason: 'rate_limit_exceeded' };
    }
    // External classifier (Gemini moderation)
    try {
        const verdict = await (0, ai_server_1.moderateWithGemini)(textish);
        if (!verdict.allowed)
            return { allowed: false, reason: `gemini_moderation:${verdict.reason || 'blocked'}` };
    }
    catch (err) {
        console.warn('safety: gemini moderation error, allowing by default', err);
    }
    return { allowed: true };
}
exports.runSafetyChecks = runSafetyChecks;
// Removed OpenAI moderation in favor of Gemini
