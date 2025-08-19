"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.moderateText = void 0;
// moderation wrapper: keywords + Gemini moderation
const ai_server_1 = require("./ai.server");
const KEYWORDS = ['fake id', 'passport', 'forgery', 'bomb', 'weapon', 'counterfeit', 'illegal', 'ssn', 'social security'];
async function moderateText(text) {
    const lower = (text || '').toLowerCase();
    for (const k of KEYWORDS)
        if (lower.includes(k))
            return { allowed: false, reason: `keyword:${k}` };
    // Always use Gemini moderation
    const verdict = await (0, ai_server_1.moderateWithGemini)(text);
    return verdict;
}
exports.moderateText = moderateText;
