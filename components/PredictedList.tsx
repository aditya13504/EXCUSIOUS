// components/PredictedList.tsx
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function PredictedList() {
  const [rows, setRows] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('excuses')
        .select('*')
        .eq('is_predicted', true)
        .eq('review_status', 'approved') // <-- only approved
        .order('created_at', { ascending: false })
        .limit(10);
      setRows(data || []);
    })();
  }, []);

  if (!rows.length) return null;

  return (
    <div>
      <h2 className="text-xl font-bold mb-2">Predicted Excuses</h2>
      <div className="space-y-3">
        {rows.map(r => (
          <div key={r.id} className="p-3 bg-white rounded shadow">
            <div className="font-semibold">{r.title}</div>
            <div className="text-sm text-gray-600">{r.content}</div>
          </div>
        ))}
      </div>
    </div>
  );
}