"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const supabase_server_1 = require("../../lib/supabase.server");
const auth_1 = require("../../lib/auth");
const uuid_1 = require("uuid");
async function handler(req, res) {
    if (req.method !== 'POST')
        return res.status(405).end();
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
        // Accept either:
        // - body.pdf_base64 (string) OR
        // - body.text + body.is_demo + body.signature (then server can generate PDF, but we prefer client-created PDF)
        const { pdf_base64, filename: clientFilename } = req.body;
        if (!pdf_base64)
            return res.status(400).json({ error: 'Missing pdf_base64' });
        const buffer = Buffer.from(pdf_base64, 'base64');
        const filename = `pdf/${user.id}/${clientFilename ?? (0, uuid_1.v4)()}.pdf`;
        const { error } = await supabase_server_1.supabaseServer.storage.from('media').upload(filename, buffer, {
            contentType: 'application/pdf',
            upsert: true
        });
        if (error)
            throw error;
        const { data: urlData } = await supabase_server_1.supabaseServer.storage.from('media').createSignedUrl(filename, 60 * 60); // 1 hour
        await supabase_server_1.supabaseServer.from('audit_logs').insert([{ user_id: user.id, action: 'export_pdf', meta: { path: filename } }]);
        res.status(200).json({ url: urlData?.signedUrl ?? null, path: filename });
    }
    catch (err) {
        console.error('export-pdf error', err);
        res.status(401).json({ error: err.message ?? 'Export PDF error' });
    }
}
exports.default = handler;
