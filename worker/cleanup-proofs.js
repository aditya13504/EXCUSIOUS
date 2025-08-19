// worker/cleanup-proofs.js
import { createClient } from '@supabase/supabase-js';
import pkg from 'dayjs';
import dotenv from 'dotenv';
dotenv.config();
const dayjs = pkg;

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error('Missing supabase env');

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const CLEANUP_DAYS = parseInt(process.env.CLEANUP_DAYS || '30', 10);

async function runCleanup() {
  console.log('cleanup start', new Date().toISOString());
  const cutoff = dayjs().subtract(CLEANUP_DAYS, 'day').toISOString();
  const { data: oldProofs, error } = await supabase.from('proofs').select('*').lte('created_at', cutoff).limit(1000);
  if (error) {
    console.error('fetch old proofs error', error);
    return;
  }
  console.log('found', oldProofs?.length || 0, 'old proofs to delete');

  for (const p of oldProofs || []) {
    try {
      // delete from storage
      if (p.path) {
        const { error: delErr } = await supabase.storage.from('media').remove([p.path]);
        if (delErr) console.warn('storage delete error', delErr);
      }
      // delete DB row
      const { error: dbErr } = await supabase.from('proofs').delete().eq('id', p.id);
      if (dbErr) console.warn('db delete error', dbErr);
      // audit log
      await supabase.from('audit_logs').insert([{ user_id: p.user_id, action: 'cleanup_proof_deleted', meta: { proof_id: p.id, path: p.path } }]);
    } catch (e) {
      console.error('error deleting proof', p.id, e);
    }
  }

  console.log('cleanup finished', new Date().toISOString());
}

if (require.main === module) {
  runCleanup().catch(e => {
    console.error(e);
    process.exit(1);
  });
}
