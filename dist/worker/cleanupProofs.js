"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// worker/cleanupProofs.ts
require("dotenv/config");
const supabase_js_1 = require("@supabase/supabase-js");
const supabase = (0, supabase_js_1.createClient)(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
    console.log('Cleanup worker started…');
    const days = parseInt(process.env.CLEANUP_DAYS || '30', 10);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    // Get old proofs
    const { data: oldProofs, error } = await supabase
        .from('proofs')
        .select('*')
        .lt('created_at', cutoffDate.toISOString());
    if (error)
        throw error;
    if (!oldProofs?.length) {
        console.log('No old proofs to delete.');
        return;
    }
    for (const proof of oldProofs) {
        try {
            const { error: storageErr } = await supabase.storage.from('media').remove([proof.path]);
            if (storageErr)
                console.error('Storage delete error:', storageErr);
            const { error: dbErr } = await supabase.from('proofs').delete().eq('id', proof.id);
            if (dbErr)
                console.error('DB delete error:', dbErr);
            console.log(`Deleted proof ${proof.id}`);
        }
        catch (e) {
            console.error(`Error deleting proof ${proof.id}:`, e);
        }
    }
    console.log('Cleanup worker finished.');
}
run().catch(err => {
    console.error('Cleanup worker error:', err);
    process.exit(1);
});
