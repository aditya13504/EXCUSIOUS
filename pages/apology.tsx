import React, { useState } from 'react';
import axios from 'axios';
import { supabase } from '../lib/supabase';

export default function ApologyPage() {
  const [style, setStyle] = useState('professional');
  const [context, setContext] = useState('');
  const [apology, setApology] = useState('');
  const [loading, setLoading] = useState(false);

  async function getToken() {
    const s = await supabase.auth.getSession();
    return s?.data?.session?.access_token ?? null;
  }

  async function generate() {
    setLoading(true);
    try {
      const token = await getToken();
      if (!token) return alert('Sign in first');
      const r = await axios.post('/api/generate-apology', { style, context }, { headers: { Authorization: `Bearer ${token}` } });
      setApology(r.data.apology || '');
    } catch (e: any) {
      alert('Error: ' + (e?.response?.data?.error ?? e.message));
    } finally { setLoading(false); }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Apology Generator</h1>
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium">Style</label>
          <select className="border rounded px-2 py-1" value={style} onChange={e => setStyle(e.target.value)}>
            <option value="professional">Professional</option>
            <option value="friendly">Friendly</option>
            <option value="empathetic">Empathetic</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Context</label>
          <textarea className="w-full border rounded p-2" rows={4} value={context} onChange={e => setContext(e.target.value)} />
        </div>
        <button onClick={generate} className="px-3 py-2 bg-blue-600 text-white rounded">{loading ? 'Generating…' : 'Generate Apology'}</button>
        {apology && (
          <div className="mt-4 p-3 bg-white rounded shadow">
            <div className="whitespace-pre-wrap text-sm">{apology}</div>
          </div>
        )}
      </div>
    </div>
  );
}
