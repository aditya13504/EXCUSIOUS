"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
async function handler(req, res) {
    if (req.method !== 'GET')
        return res.status(405).end();
    const text = req.query.text || 'This is an emergency call.';
    const voice = process.env.TWILIO_VOICE_NAME || 'alice';
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<Response>\n  <Say voice="${voice}">${text}</Say>\n</Response>`;
    res.setHeader('Content-Type', 'text/xml');
    res.status(200).send(xml);
}
exports.default = handler;
