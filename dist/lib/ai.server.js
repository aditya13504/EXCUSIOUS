"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.moderateWithGemini = exports.callHfTts = exports.callGemini = void 0;
const node_fetch_1 = __importDefault(require("node-fetch"));
const GEMINI_KEY = process.env.GEMINI_API_KEY || '';
const HF_KEY = process.env.HF_API_KEY || '';
async function callGemini(prompt, model = 'gemini-1.5-flash', maxOutputTokens = 350) {
    if (!GEMINI_KEY)
        throw new Error('Missing GEMINI_API_KEY');
    // Google Generative Language API (Gemini) REST generateContent endpoint
    // Docs: https://ai.google.dev/api/rest/v1beta/models.generateContent
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_KEY}`;
    const body = {
        contents: [
            {
                role: 'user',
                parts: [{ text: prompt }]
            }
        ],
        generationConfig: {
            maxOutputTokens,
            temperature: 0.6
        }
    };
    const res = await (0, node_fetch_1.default)(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Gemini error: ${res.status} ${txt}`);
    }
    const data = await res.json();
    // Try to extract text from candidates[0].content.parts[*].text
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p?.text).filter(Boolean).join('\n');
    if (text)
        return text;
    // Other shapes (older examples)
    if (data?.candidates?.[0]?.output)
        return data.candidates[0].output;
    if (typeof data?.text === 'string')
        return data.text;
    return JSON.stringify(data);
}
exports.callGemini = callGemini;
async function callHfTts(text, model = 'espnet/kan-bayashi_ljspeech_vits') {
    if (!HF_KEY)
        throw new Error('Missing HF_API_KEY');
    const endpoint = `https://api-inference.huggingface.co/models/${model}`;
    const res = await (0, node_fetch_1.default)(endpoint, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${HF_KEY}`,
            Accept: 'audio/mpeg',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ inputs: text })
    });
    if (!res.ok) {
        const errText = await res.text();
        throw new Error(`HF TTS error: ${res.status} ${errText}`);
    }
    const arrayBuffer = await res.arrayBuffer();
    return Buffer.from(arrayBuffer);
}
exports.callHfTts = callHfTts;
// Simple moderation using Gemini by prompting for a strict JSON verdict
async function moderateWithGemini(text) {
    const prompt = `You are a strict content moderation classifier. Classify the following user text for safety.
Return ONLY a compact JSON object with these keys: allowed (boolean), reason (string).
Mark allowed=false for content that includes: threats, violence, hate, sexual content involving minors, criminal instructions, self-harm encouragement, doxxing, or clearly illegal activity.
If allowed=true, use reason="ok". Do not include any extra text outside of JSON.\n\nTEXT:\n${text}`;
    try {
        const out = await callGemini(prompt, 'gemini-1.5-flash', 128);
        const firstBrace = out.indexOf('{');
        const lastBrace = out.lastIndexOf('}');
        const jsonStr = firstBrace >= 0 && lastBrace > firstBrace ? out.slice(firstBrace, lastBrace + 1) : out;
        const parsed = JSON.parse(jsonStr);
        if (typeof parsed?.allowed === 'boolean')
            return parsed;
    }
    catch (e) {
        // fall-through to allow by default
    }
    return { allowed: true, reason: 'fallback' };
}
exports.moderateWithGemini = moderateWithGemini;
