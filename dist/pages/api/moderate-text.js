"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_1 = require("../../lib/auth");
const moderation_1 = require("../../lib/moderation");
async function handler(req, res) {
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
        if (req.method !== 'POST')
            return res.status(405).end();
        const { text } = req.body;
        if (!text)
            return res.status(400).json({ error: 'text required' });
        const result = await (0, moderation_1.moderateText)(text);
        return res.status(200).json(result);
    }
    catch (err) {
        console.error('moderate-text error', err);
        return res.status(500).json({ error: err.message });
    }
}
exports.default = handler;
