"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_1 = require("../../../lib/auth");
const twilio_server_1 = require("../../../lib/twilio.server");
async function handler(req, res) {
    if (req.method !== 'POST')
        return res.status(405).end();
    try {
        await (0, auth_1.getUserFromReq)(req);
        if (!twilio_server_1.twilioEnabled)
            return res.status(400).json({ error: 'Twilio not configured' });
        const { to, body } = req.body || {};
        if (!to || !body)
            return res.status(400).json({ error: 'Missing to or body' });
        const r = await (0, twilio_server_1.sendSms)(to, body);
        return res.status(200).json({ sid: r.sid, status: r.status });
    }
    catch (err) {
        return res.status(400).json({ error: err.message || 'Failed' });
    }
}
exports.default = handler;
