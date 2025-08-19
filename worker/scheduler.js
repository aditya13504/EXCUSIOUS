// worker/scheduler.js
import cron from 'node-cron';
import { createClient } from '@supabase/supabase-js';
import fetch from 'node-fetch';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// run every minute
cron.schedule('* * * * *', async () => {
  console.log('Scheduler tick', new Date().toISOString());
  const { data: tasks, error } = await supabase
    .from('schedule_tasks')
    .select('*')
    .eq('status', 'pending')
    .lte('scheduled_for', new Date().toISOString())
    .eq('consent_given', true)
    .limit(50);
  if (error) {
    console.error('Failed to fetch tasks', error);
    return;
  }
  for (const t of tasks || []) {
    try {
      // get excuse text
      const { data: excuse } = await supabase.from('excuses').select('*').eq('id', t.excuse_id).single();
      // Example action: call your transactional email API to send to a stored recipient (recipient must be pre-consented)
      if (t.recipient) {
        // call a transactional email service here (SendGrid / Mailgun)
        await sendTransactionalEmail(t.recipient, excuse.title, excuse.content);
      }
      // mark executed
      await supabase.from('schedule_tasks').update({ status: 'executed' }).eq('id', t.id);
      await supabase.from('audit_logs').insert([{
        user_id: t.user_id,
        action: 'task_executed',
        meta: { task_id: t.id }
      }]);
    } catch (err) {
      console.error('Task execution failed', t.id, err);
      await supabase.from('schedule_tasks').update({ status: 'failed' }).eq('id', t.id);
    }
  }
});

async function sendTransactionalEmail(to, subject, html) {
  // implement with SendGrid or other provider using server api key
  // e.g. fetch('https://api.sendgrid.com/v3/mail/send', { method: 'POST', headers: {...}, body: ... })
}