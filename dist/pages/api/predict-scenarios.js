"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_1 = require("../../lib/auth");
const supabase_server_1 = require("../../lib/supabase.server");
async function handler(req, res) {
    if (req.method !== 'GET')
        return res.status(405).end();
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
        const { data: excuses, error } = await supabase_server_1.supabaseServer
            .from('excuses')
            .select('id, scenario, created_at')
            .eq('user_id', user.id);
        if (error)
            throw error;
        if (!excuses?.length)
            return res.status(200).json({ predictions: [] });
        // Count frequency by scenario & time window
        const freq = {};
        excuses.forEach(e => {
            const date = new Date(e.created_at);
            const day = date.getDay();
            const hour = date.getHours();
            const key = `${e.scenario}_${day}_${Math.floor(hour / 4)}`; // 6-hour blocks
            freq[key] = (freq[key] || 0) + 1;
        });
        // Pick top keys
        const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
        const topPatterns = sorted.slice(0, 3).map(([key, count]) => {
            const [scenario, day, block] = key.split('_');
            return { scenario, day: Number(day), timeBlock: Number(block), count };
        });
        res.status(200).json({ predictions: topPatterns });
    }
    catch (err) {
        res.status(500).json({ error: err.message ?? 'Server error' });
    }
}
exports.default = handler;
