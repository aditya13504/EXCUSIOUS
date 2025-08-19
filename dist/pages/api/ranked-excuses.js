"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_1 = require("../../lib/auth");
const supabase_server_1 = require("../../lib/supabase.server");
const ai_server_1 = require("../../lib/ai.server");
function scoreBayes(up, down, prior = 0, weight = 3) {
    const n = up + down;
    if (n === 0)
        return prior;
    return (up + prior * weight) / (n + weight);
}
async function handler(req, res) {
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
        const { data: excuses } = await supabase_server_1.supabaseServer.from('excuses').select('id,title,content,created_at,scenario,tone').eq('user_id', user.id);
        const { data: feedback } = await supabase_server_1.supabaseServer.from('excuse_feedback').select('excuse_id,score');
        const fbMap = {};
        (feedback || []).forEach((f) => {
            fbMap[f.excuse_id] = fbMap[f.excuse_id] || { up: 0, down: 0 };
            if (f.score > 0)
                fbMap[f.excuse_id].up++;
            else
                fbMap[f.excuse_id].down++;
        });
        const scored = (excuses || []).map((e) => {
            const fb = fbMap[e.id] || { up: 0, down: 0 };
            const base = scoreBayes(fb.up, fb.down, 0.5, 2); // between 0 and 1
            // recency boost (days)
            const days = (Date.now() - new Date(e.created_at).getTime()) / (1000 * 60 * 60 * 24);
            const recencyBoost = Math.max(0, (30 - days) / 30); // more recent -> boost up to 1
            const final = base * 0.7 + recencyBoost * 0.3;
            return { ...e, score: final, feedback: fb };
        }).sort((a, b) => b.score - a.score);
        // Optional AI listwise re-ranking for top K items to reflect effectiveness patterns
        const useAi = process.env.GEMINI_API_KEY && (req.query.ai === '1' || process.env.RANKING_USE_AI === '1');
        if (useAi) {
            try {
                const topK = scored.slice(0, 20);
                const payload = topK.map((e, idx) => ({
                    id: e.id,
                    title: e.title,
                    content: e.content?.slice(0, 280),
                    up: e.feedback.up,
                    down: e.feedback.down,
                    recency_days: Math.round((Date.now() - new Date(e.created_at).getTime()) / (1000 * 60 * 60 * 24)),
                    scenario: e.scenario,
                    tone: e.tone,
                    base_score: Number(e.score.toFixed(4))
                }));
                const aiPrompt = `You are ranking short, honest messages based on past effectiveness.
Data fields: up (positive feedback count), down (negative feedback count), recency_days (lower is fresher), scenario, tone, base_score (Bayesian+recency prior).
Goal: Return a JSON array of item ids sorted best-to-worst considering:
- Higher up and lower down are better.
- Fresher (smaller recency_days) slightly better if feedback is similar.
- Prefer clarity and empathy; avoid manipulative content.
Input items: ${JSON.stringify(payload)}
Strictly output: {"order":["id1","id2",...]} with the same ids.`;
                const aiResp = await (0, ai_server_1.callGemini)(aiPrompt, 'gemini-1.5-flash', 512);
                const matchJson = aiResp.match(/\{[\s\S]*\}/);
                if (matchJson) {
                    const parsed = JSON.parse(matchJson[0]);
                    const order = parsed.order || [];
                    const orderMap = new Map(order.map((id, i) => [id, i]));
                    topK.sort((a, b) => (orderMap.get(a.id) ?? 1e6) - (orderMap.get(b.id) ?? 1e6));
                    // Merge AI-ordered topK back with remaining
                    const topIds = new Set(topK.map(x => x.id));
                    const rest = scored.filter(x => !topIds.has(x.id));
                    const combined = [...topK, ...rest];
                    return res.status(200).json({ ranked: combined, ai: true });
                }
            }
            catch (e) {
                // fall through to baseline ranking
            }
        }
        return res.status(200).json({ ranked: scored, ai: false });
    }
    catch (err) {
        console.error('ranked-excuses error', err);
        return res.status(500).json({ error: err.message });
    }
}
exports.default = handler;
