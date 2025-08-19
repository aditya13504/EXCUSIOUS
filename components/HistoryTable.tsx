import React from 'react';

export default function HistoryTable({ rows }: { rows: any[] }) {
  if (!rows.length) return <div className="p-4 bg-white rounded">No history yet.</div>;
  return (
    <div className="bg-white rounded shadow overflow-hidden">
      <table className="w-full table-auto">
        <thead className="bg-slate-50 text-left">
          <tr>
            <th className="px-4 py-2">When</th>
            <th className="px-4 py-2">Method</th>
            <th className="px-4 py-2">Recipient</th>
            <th className="px-4 py-2">Feedback</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t">
              <td className="px-4 py-3 text-sm">{new Date(r.created_at).toLocaleString()}</td>
              <td className="px-4 py-3 text-sm">{r.method}</td>
              <td className="px-4 py-3 text-sm">{r.recipient ?? '-'}</td>
              <td className="px-4 py-3 text-sm">{r.feedback ?? '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
