"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// pages/admin/predictions.tsx
const react_1 = require("react");
const supabase_1 = require("../../lib/supabase");
async function updateStatus(ids, status) {
    // First, fetch the excuses to get user emails for approved ones
    if (status === 'approved') {
        const { data } = await supabase_1.supabase
            .from('excuses')
            .select('id, title, user_id, profiles(email)')
            .in('id', ids);
        for (const row of data || []) {
            // profiles is returned as an array; use the first profile if available
            const userEmail = row.profiles && row.profiles[0] && row.profiles[0].email;
            if (userEmail) {
                await fetch('/functions/v1/send-approval-email', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        user_email: userEmail,
                        excuse_title: row.title
                    })
                });
            }
        }
    }
    await supabase_1.supabase.from('excuses').update({ review_status: status }).in('id', ids);
    // fetchPredictions is defined inside the component scope; do not call it from this outer function
}
function PredictionsAdmin() {
    const [predictions, setPredictions] = (0, react_1.useState)([]);
    async function fetchPredictions() {
        const { data } = await supabase_1.supabase
            .from('excuses')
            .select('id, title, content, user_id, created_at')
            .eq('is_predicted', true)
            .eq('review_status', 'pending')
            .order('created_at', { ascending: false });
        setPredictions(data || []);
    }
    (0, react_1.useEffect)(() => { fetchPredictions(); }, []);
    async function updateStatus(ids, status) {
        await supabase_1.supabase.from('excuses').update({ review_status: status }).in('id', ids);
        fetchPredictions();
    }
    return (<div className="p-6">
      <h1 className="text-xl font-bold mb-4">Pending Predicted Excuses</h1>
      {predictions.length === 0 && <p>No pending predictions</p>}
      {predictions.map(p => (<div key={p.id} className="p-4 border rounded mb-3">
          <div className="font-semibold">{p.title}</div>
          <div className="text-gray-600">{p.content}</div>
          <div className="text-xs text-gray-400">User: {p.user_id}</div>
          <div className="mt-2 flex gap-2">
            <button onClick={() => updateStatus([p.id], 'approved')} className="px-3 py-1 bg-green-500 text-white rounded">Approve</button>
            <button onClick={() => updateStatus([p.id], 'rejected')} className="px-3 py-1 bg-red-500 text-white rounded">Reject</button>
          </div>
        </div>))}
      {predictions.length > 0 && (<div className="mt-4">
          <button onClick={() => updateStatus(predictions.map(p => p.id), 'approved')} className="px-4 py-2 bg-green-600 text-white rounded mr-2">
            Approve All
          </button>
          <button onClick={() => updateStatus(predictions.map(p => p.id), 'rejected')} className="px-4 py-2 bg-red-600 text-white rounded">
            Reject All
          </button>
        </div>)}
    </div>);
}
exports.default = PredictionsAdmin;
