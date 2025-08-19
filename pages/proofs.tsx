// pages/proofs.tsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { supabase } from '../lib/supabase';

export default function MyProofsPage() {
  const [proofs, setProofs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const token = await getAuthToken();
      const r = await axios.get('/api/my-proofs', { headers: { Authorization: `Bearer ${token}` } });
      setProofs(r.data.proofs || []);
    } catch (err: any) {
      alert('Error: ' + (err?.response?.data?.error ?? err.message));
    } finally { setLoading(false); }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">My Proofs</h1>
      {loading && <div>Loading…</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {proofs.map(p => (
          <div key={p.id} className="bg-white p-4 rounded shadow">
            <div className="flex justify-between items-start">
              <div>
                <div className="font-semibold">{p.type}</div>
                <div className="text-xs text-gray-500">{new Date(p.created_at).toLocaleString()}</div>
                {p.flagged_reason && <div className="text-xs text-amber-600">Flagged: {p.flagged_reason}</div>}
              </div>
              <div>
                <div className={`text-sm px-2 py-1 rounded ${p.status === 'approved' ? 'bg-green-100 text-green-800' : p.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                  {p.status}
                </div>
              </div>
            </div>

            <div className="mt-3">
              {p.signedUrl ? (
                <img src={p.signedUrl} alt="proof" className="w-full object-contain rounded" />
              ) : (
                <div className="h-40 flex items-center justify-center bg-slate-50 rounded text-sm text-slate-500">No preview until approved</div>
              )}
            </div>

            <div className="mt-3 flex gap-2">
              {p.signedUrl && <a href={p.signedUrl} target="_blank" rel="noreferrer" className="px-3 py-1 bg-primary text-white rounded">Download</a>}
              <button onClick={() => navigator.clipboard.writeText(JSON.stringify(p.meta || {}))} className="px-3 py-1 border rounded">Copy meta</button>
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