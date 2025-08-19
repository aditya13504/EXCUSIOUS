// pages/admin/proofs.tsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { supabase } from '../../lib/supabase';
import { useRouter } from 'next/router';

type Proof = {
  id: string;
  user_id: string;
  path: string;
  type: string;
  meta: any;
  status: string;
  created_at: string;
  preview_url?: string; // admin API will add this
};

export default function AdminProofsPage() {
  const [pending, setPending] = useState<Proof[]>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchPending();
  }, []);

  async function fetchPending() {
    setLoading(true);
    try {
      const token = await getAuthToken();
      const r = await axios.get('/api/admin/review-proofs', { headers: { Authorization: `Bearer ${token}` } });
      setPending(r.data.pending || []);
      setSelected({});
    } catch (err: any) {
      alert('Failed to fetch: ' + (err?.response?.data?.error ?? err.message));
      if (err?.response?.status === 403) router.push('/');
    } finally {
      setLoading(false);
    }
  }

  async function batchAction(action: 'approve' | 'reject') {
    const ids = Object.keys(selected).filter(id => selected[id]);
    if (!ids.length) return alert('Select items first');
    if (!confirm(`Are you sure you want to ${action} ${ids.length} items?`)) return;
    setLoading(true);
    try {
      const token = await getAuthToken();
      for (const id of ids) {
        await axios.post('/api/admin/review-proofs', { proof_id: id, action }, { headers: { Authorization: `Bearer ${token}` } });
      }
      await fetchPending();
      alert('Done');
    } catch (err: any) {
      alert('Batch error: ' + (err?.response?.data?.error ?? err.message));
    } finally {
      setLoading(false);
    }
  }

  function toggleSelect(id: string) {
    setSelected(prev => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Admin — Proofs Review</h1>

      <div className="mb-4 flex gap-2">
        <button onClick={() => batchAction('approve')} className="px-3 py-1 bg-green-600 text-white rounded">Approve selected</button>
        <button onClick={() => batchAction('reject')} className="px-3 py-1 bg-red-600 text-white rounded">Reject selected</button>
        <button onClick={() => fetchPending()} className="px-3 py-1 border rounded">Refresh</button>
      </div>

      {loading && <div>Loading...</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {pending.map(p => (
          <div key={p.id} className="bg-white p-4 rounded shadow">
            <div className="flex gap-3 items-start">
              <input type="checkbox" checked={!!selected[p.id]} onChange={() => toggleSelect(p.id)} />
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-semibold">{p.type} — {new Date(p.created_at).toLocaleString()}</div>
                    <div className="text-sm text-gray-500">by: {p.user_id}</div>
                  </div>
                  <div className="text-xs text-gray-400">{p.status}</div>
                </div>

                <div className="mt-3">
                  {p.preview_url ? (
                    <img src={p.preview_url} alt="preview" className="w-full max-h-60 object-contain rounded" />
                  ) : (
                    <div className="w-full h-[200px] bg-slate-50 rounded flex items-center justify-center text-sm text-gray-400">No preview</div>
                  )}
                </div>

                <div className="mt-3 flex gap-2">
                  <button onClick={async () => {
                    const token = await getAuthToken();
                    await axios.post('/api/admin/review-proofs', { proof_id: p.id, action: 'approve' }, { headers: { Authorization: `Bearer ${token}` }});
                    fetchPending();
                  }} className="px-3 py-1 bg-green-600 text-white rounded">Approve</button>

                  <button onClick={async () => {
                    const token = await getAuthToken();
                    await axios.post('/api/admin/review-proofs', { proof_id: p.id, action: 'reject' }, { headers: { Authorization: `Bearer ${token}` }});
                    fetchPending();
                  }} className="px-3 py-1 bg-red-600 text-white rounded">Reject</button>

                  <button onClick={async () => {
                    // open signed url in new tab
                    const token = await getAuthToken();
                    const r = await axios.get('/api/admin/review-proofs?preview_id=' + p.id, { headers: { Authorization: `Bearer ${token}` }});
                    if (r.data?.signedUrl) window.open(r.data.signedUrl, '_blank');
                    else alert('No preview available');
                  }} className="px-3 py-1 border rounded">Open</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

async function getAuthToken() {
  const s = await supabase.auth.getSession();
  return s?.data?.session?.access_token ?? null;
}