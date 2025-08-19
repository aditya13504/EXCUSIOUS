"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ai_server_1 = require("../../lib/ai.server");
const supabase_server_1 = require("../../lib/supabase.server");
const uuid_1 = require("uuid");
const auth_1 = require("../../lib/auth");
async function handler(req, res) {
    if (req.method !== 'POST')
        return res.status(405).end();
    try {
        const user = await (0, auth_1.getUserFromReq)(req); // ensure request is authenticated
        const { text, model = 'espnet/kan-bayashi_ljspeech_vits' } = req.body;
        if (!text)
            return res.status(400).json({ error: 'Missing text' });
        const audioBuffer = await (0, ai_server_1.callHfTts)(text, model);
        const filename = `tts/${user.id}/${(0, uuid_1.v4)()}.mp3`;
        const { data, error: upErr } = await supabase_server_1.supabaseServer.storage.from('media').upload(filename, audioBuffer, {
            contentType: 'audio/mpeg',
            upsert: true
        });
        if (upErr)
            throw upErr;
        const { data: urlData } = await supabase_server_1.supabaseServer.storage.from('media').createSignedUrl(filename, 3600);
        const publicUrl = urlData?.signedUrl ?? null;
        await supabase_server_1.supabaseServer.from('audit_logs').insert([{ user_id: user.id, action: 'generate_tts', meta: { path: filename } }]);
        res.status(200).json({ url: publicUrl, path: filename });
    }
    catch (err) {
        console.error('generate-tts error', err);
        res.status(401).json({ error: err.message ?? 'TTS error' });
    }
}
exports.default = handler;
