import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import axios from 'axios';

export default function ScheduledPage() {
  const [rows, setRows] = useState<any[]>([]);

  useEffect(() => {
    let sub: any;
    (async () => {
      const s = await supabase.auth.getSession();
      const uid = s?.data?.session?.user?.id;
      if (!uid) return;
      await refresh(uid);
      // subscribe to row changes for live updates
      sub = supabase
        .channel('schedule_tasks_changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'schedule_tasks', filter: `user_id=eq.${uid}` }, (payload) => {
          refresh(uid);
        })
        .subscribe();
    })();
    return () => {
      if (sub) supabase.removeChannel(sub);
    };
  }, []);

  async function refresh(uid?: string) {
    const s = await supabase.auth.getSession();
    const token = s?.data?.session?.access_token;
    if (!token) return;
    try {
      const { data } = await axios.get('/api/my-scheduled', { headers: { Authorization: `Bearer ${token}` } });
      setRows(data?.tasks || []);
    } catch (e) {
      console.error('load scheduled error', e);
      setRows([]);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Scheduled Tasks</h1>
      <p className="text-sm text-slate-600 mb-3">A background worker polls and executes tasks when the time is due.</p>
      <div className="mb-3">
        <button onClick={() => refresh()} className="px-3 py-1 border rounded">Refresh</button>
      </div>
      <div className="space-y-3">
  {rows.map((r) => (
          <div key={r.id} className="p-3 bg-white rounded shadow">
            <div className="flex justify-between">
              <div>
    <div className="font-semibold">Excuse: {r.excuses?.title || r.title || r.excuse_title || r.excuse_id}</div>
                <div className="text-xs text-slate-500">When: {new Date(r.scheduled_for).toLocaleString()}</div>
              </div>
              <div className="text-xs px-2 py-1 rounded bg-slate-100">{r.status || 'pending'}</div>
            </div>
          </div>
        ))}
        {!rows.length && <div className="text-sm text-slate-600">No tasks yet. Use the Schedule button from History.</div>}
      </div>
    </div>
  );
}
