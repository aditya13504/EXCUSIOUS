"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const formidable_1 = __importDefault(require("formidable"));
const fs_1 = require("fs");
const uuid_1 = require("uuid");
const auth_1 = require("../../lib/auth");
const supabase_server_1 = require("../../lib/supabase.server");
const safety_1 = require("../../lib/safety");
exports.config = {
    api: {
        bodyParser: false,
    },
};
async function handler(req, res) {
    try {
        const user = await (0, auth_1.getUserFromReq)(req);
        if (req.method !== 'POST')
            return res.status(405).end();
        // Ensure storage bucket exists (idempotent): requires service role key
        try {
            const probe = await supabase_server_1.supabaseServer.storage.from('media').list('healthcheck', { limit: 1 });
            if (probe.error) {
                await supabase_server_1.supabaseServer.storage.createBucket('media', { public: true });
            }
        }
        catch { }
        const form = formidable_1.default({ maxFileSize: 5 * 1024 * 1024 }); // 5MB limit
        await new Promise((resolve, reject) => {
            form.parse(req, async (err, fields, files) => {
                if (err)
                    return reject(err);
                try {
                    const type = fields.type || 'document';
                    const meta = fields.meta ? JSON.parse(fields.meta) : {};
                    const file = files.file;
                    if (!file) {
                        res.status(400).json({ error: 'file required' });
                        resolve();
                        return;
                    }
                    if (file.size && file.size > 5 * 1024 * 1024) {
                        res.status(400).json({ error: 'file too large' });
                        resolve();
                        return;
                    }
                    // safety check on filename + meta text
                    const textish = `${meta?.caption || ''} ${file.name || ''}`;
                    const safety = await (0, safety_1.runSafetyChecks)(user?.id || null, textish);
                    if (!safety.allowed) {
                        res.status(403).json({ error: 'Content not allowed', reason: safety.reason });
                        resolve();
                        return;
                    }
                    // read file buffer
                    const data = await fs_1.promises.readFile(file.filepath || file.path);
                    const ext = (file.name?.split('.').pop() || 'bin').toLowerCase();
                    const fileName = `proofs/${user.id}/${(0, uuid_1.v4)()}.${ext}`;
                    const { error: uploadErr } = await supabase_server_1.supabaseServer.storage.from('media').upload(fileName, data, {
                        contentType: file.type || 'application/octet-stream',
                        upsert: false,
                    });
                    if (uploadErr) {
                        console.error('uploadErr', uploadErr);
                        res.status(500).json({ error: uploadErr.message || 'Upload error' });
                        resolve();
                        return;
                    }
                    const { data: proof } = await supabase_server_1.supabaseServer
                        .from('proofs')
                        .insert([{
                            user_id: user.id,
                            type,
                            path: fileName,
                            meta,
                            status: 'pending',
                        }])
                        .select()
                        .single();
                    res.status(200).json({ proof });
                    resolve();
                    return;
                }
                catch (e) {
                    return reject(e);
                }
            });
        });
        return;
    }
    catch (err) {
        console.error('upload-proof error', err);
        return res.status(500).json({ error: err.message });
    }
}
exports.default = handler;
