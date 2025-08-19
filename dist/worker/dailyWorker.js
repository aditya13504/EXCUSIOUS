"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// worker/dailyWorker.ts
require("dotenv/config");
const supabase_js_1 = require("@supabase/supabase-js");
const ai_server_1 = require("../lib/ai.server");
const supabase = (0, supabase_js_1.createClient)(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function autoScheduler() {
    console.log('AutoScheduler started…');
    const { data: users, error: usersErr } = await supabase.auth.admin.listUsers();
    if (usersErr)
        throw usersErr;
    for (const u of users.users) {
        try {
            const scenario = 'work';
            const tone = 'casual';
            const prompt = `Create a realistic excuse for scenario: ${scenario}, tone: ${tone}.`;
            const excuseText = await (0, ai_server_1.callGemini)(prompt, 'en');
            const { error: insertErr } = await supabase
                .from('excuses')
                .insert([{
                    user_id: u.id,
                    title: `Auto-generated excuse (${scenario})`,
                    content: excuseText,
                    scenario,
                    tone,
                    is_predicted: true,
                    review_status: 'pending',
                }]);
            if (insertErr) {
                console.error(`Error inserting excuse for user ${u.id}:`, insertErr);
            }
            else {
                console.log(`Inserted predicted excuse for user ${u.id}`);
            }
        }
        catch (err) {
            console.error(`Scheduler error for user ${u.id}:`, err);
        }
    }
    console.log('AutoScheduler finished.');
}
async function cleanupProofs() {
    console.log('Cleanup worker started…');
    const days = parseInt(process.env.CLEANUP_DAYS || '30', 10);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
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
async function runDailyTasks() {
    console.log('Daily Worker starting…');
    await autoScheduler();
    await cleanupProofs();
    console.log('Daily Worker finished.');
}
runDailyTasks().catch((err) => {
    console.error('Daily worker fatal error:', err);
    process.exit(1);
});
