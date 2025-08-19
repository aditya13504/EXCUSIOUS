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
        const { to, text } = req.body || {};
        if (!to)
            return res.status(400).json({ error: 'Missing to' });
        // Prefer a configured public base URL (for local dev use an ngrok/cloudflared https URL)
        const configuredBase = process.env.PUBLIC_BASE_URL || 'https://mackerel-correct-remarkably.ngrok-free.app';
        const host = req.headers['x-forwarded-host'] || req.headers.host;
        const proto = req.headers['x-forwarded-proto'] || 'https';
        const base = configuredBase || (host ? `${proto}://${host}` : '');
        const twimlUrl = `${base}/api/twilio/twiml?text=${encodeURIComponent(text || 'This is an emergency call. Please reach out.')}`;
        const r = await (0, twilio_server_1.placeCall)(to, twimlUrl);
        return res.status(200).json({ sid: r.sid, status: r.status });
    }
    catch (err) {
        return res.status(400).json({ error: err.message || 'Failed' });
    }
}
exports.default = handler;
