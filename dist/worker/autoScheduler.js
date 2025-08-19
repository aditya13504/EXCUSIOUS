"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// worker/autoScheduler.ts
require("dotenv/config");
const supabase_js_1 = require("@supabase/supabase-js");
const ai_server_1 = require("../lib/ai.server");
const supabase = (0, supabase_js_1.createClient)(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function run() {
    console.log('AutoScheduler worker started…');
    // Fetch all users
    const { data: users, error: usersErr } = await supabase.auth.admin.listUsers();
    if (usersErr)
        throw usersErr;
    for (const u of users.users) {
        try {
            const scenario = 'work'; // In a real app, fetch from user preferences or last activity
            const tone = 'casual';
            const prompt = `Create a realistic excuse for scenario: ${scenario}, tone: ${tone}.`;
            // Use default model configured in the wrapper; do not pass language as model
            const excuseText = await (0, ai_server_1.callGemini)(String(prompt));
            // Insert excuse into DB with review_status:'pending'
            const { error: insertErr } = await supabase
                .from('excuses')
                .insert([{
                    user_id: u.id,
                    title: `Auto-generated excuse (${scenario})`,
                    content: excuseText,
                    scenario,
                    tone,
                    is_predicted: true,
                    review_status: 'pending', // moderation required
                }]);
            if (insertErr) {
                console.error(`Error inserting excuse for user ${u.id}:`, insertErr);
            }
            else {
                console.log(`Inserted predicted excuse for user ${u.id}`);
            }
        }
        catch (err) {
            console.error(`Worker error for user ${u.id}:`, err);
        }
    }
    console.log('AutoScheduler worker finished.');
}
run().catch((err) => {
    console.error('Worker fatal error:', err);
    process.exit(1);
});
