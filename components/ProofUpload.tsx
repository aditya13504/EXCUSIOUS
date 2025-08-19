import React, { useState } from 'react';
import axios from 'axios';

export default function ProofUpload({ onDone }: { onDone?: (proof: any) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<'document'|'chat'|'location'>('document');
  const [meta, setMeta] = useState<any>({});
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return alert('Select a file');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('type', type);
      fd.append('meta', JSON.stringify(meta));
      const r = await axios.post('/api/upload-proof', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      onDone?.(r.data.proof);
      alert('Uploaded');
    } catch (err: any) {
      alert('Upload error: ' + (err?.response?.data?.error || err.message));
    } finally { setLoading(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="block text-sm font-medium">Type</label>
        <select value={type} onChange={e => setType(e.target.value as any)} className="mt-1">
          <option value="document">Document</option>
          <option value="chat">Chat screenshot</option>
          <option value="location">Location</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium">File</label>
        <input type="file" onChange={e => setFile(e.target.files?.[0] || null)} />
      </div>

      {type === 'location' && (
        <div>
          <label className="block text-sm font-medium">Latitude</label>
          <input type="text" onChange={e => setMeta({...meta, lat: e.target.value})} className="mt-1" />
          <label className="block text-sm font-medium mt-2">Longitude</label>
          <input type="text" onChange={e => setMeta({...meta, lng: e.target.value})} className="mt-1" />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium">Caption / notes</label>
        <input type="text" onChange={e => setMeta({...meta, caption: e.target.value})} className="mt-1" />
      </div>

      <div>
        <button disabled={loading} className="px-3 py-2 bg-primary text-white rounded">{loading ? 'Uploading…' : 'Upload proof'}</button>
      </div>
    </form>
  );
}
