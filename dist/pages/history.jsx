"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// pages/history.tsx
const react_1 = __importStar(require("react"));
const axios_1 = __importDefault(require("axios"));
const supabase_1 = require("../lib/supabase");
function HistoryPage() {
    const [rows, setRows] = (0, react_1.useState)([]);
    const [voted, setVoted] = (0, react_1.useState)({});
    const [query, setQuery] = (0, react_1.useState)('');
    const [onlyFav, setOnlyFav] = (0, react_1.useState)(false);
    const [ranked, setRanked] = (0, react_1.useState)([]);
    const [rankLoading, setRankLoading] = (0, react_1.useState)(false);
    const [showRank, setShowRank] = (0, react_1.useState)(true);
    const [useAiRank, setUseAiRank] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        fetchHistory();
        // Load prior votes to keep highlights
        const raw = typeof window !== 'undefined' ? localStorage.getItem('ie-voted-feedback') : null;
        if (raw) {
            try {
                setVoted(JSON.parse(raw));
            }
            catch { }
        }
    }, []);
    async function fetchHistory() {
        try {
            const token = await getAuthToken();
            if (!token) {
                setRows([]);
                return;
            }
            const { data } = await axios_1.default.get('/api/history', { headers: { Authorization: `Bearer ${token}` } });
            setRows(data.history || []);
        }
        catch (err) {
            console.error(err);
        }
    }
    async function fetchRanked() {
        try {
            setRankLoading(true);
            const token = await getAuthToken();
            if (!token) {
                setRanked([]);
                return;
            }
            const url = `/api/ranked-excuses${useAiRank ? '?ai=1' : ''}`;
            const { data } = await axios_1.default.get(url, { headers: { Authorization: `Bearer ${token}` } });
            setRanked(data?.ranked || []);
        }
        catch (e) {
            console.error(e);
        }
        finally {
            setRankLoading(false);
        }
    }
    (0, react_1.useEffect)(() => {
        fetchRanked(); // initial load
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    async function toggleFavorite(excuseId, fav) {
        try {
            const token = await getAuthToken();
            await axios_1.default.post('/api/toggle-favorite', { excuse_id: excuseId, favorite: fav }, { headers: { Authorization: `Bearer ${token}` } });
            fetchHistory();
        }
        catch (err) {
            alert('Fav error: ' + (err?.response?.data?.error ?? err.message));
        }
    }
    const filtered = rows.filter(r => {
        if (onlyFav && !r.favorite)
            return false;
        if (query && !(r.title?.toLowerCase() || '').includes(query.toLowerCase()) && !(r.content || '').toLowerCase().includes(query.toLowerCase()))
            return false;
        return true;
    });
    async function sendFeedback(id, score) {
        const token = await getAuthToken();
        await axios_1.default.post('/api/feedback', { excuse_id: id, score }, { headers: { Authorization: `Bearer ${token}` } });
        setVoted((v) => {
            const next = { ...v, [id]: score };
            if (typeof window !== 'undefined') {
                localStorage.setItem('ie-voted-feedback', JSON.stringify(next));
            }
            return next;
        });
    }
    async function deleteItem(id) {
        if (!confirm('Delete this item?'))
            return;
        const token = await getAuthToken();
        await axios_1.default.post('/api/delete-excuse', { id }, { headers: { Authorization: `Bearer ${token}` } });
        setRows(rows => rows.filter(r => r.id !== id));
    }
    async function schedule(id) {
        const when = prompt('Schedule ISO datetime (e.g., 2025-08-17T18:30:00Z)');
        if (!when)
            return;
        const token = await getAuthToken();
        try {
            const { data } = await axios_1.default.post('/api/schedule-task', { excuse_id: id, scheduled_for: when, consent_given: true }, { headers: { Authorization: `Bearer ${token}` } });
            if (data?.task)
                alert('Scheduled. The background worker will execute around the scheduled time.');
        }
        catch (e) {
            alert('Schedule error: ' + (e?.response?.data?.error ?? e.message));
        }
    }
    return (<div>
      <h2 className="text-2xl font-bold mb-4 text-primary">History</h2>

      {/* Smart Ranking */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold">Top Excuses (Smart Rank)</h3>
          <div className="flex items-center gap-3">
            <label className="text-sm inline-flex items-center gap-2">
              <input type="checkbox" checked={useAiRank} onChange={(e) => { setUseAiRank(e.target.checked); setTimeout(fetchRanked, 0); }}/>
              Use AI re-ranking
            </label>
            <button onClick={fetchRanked} className="px-3 py-1 border rounded text-sm">{rankLoading ? 'Loading…' : 'Refresh'}</button>
            <button onClick={() => setShowRank(v => !v)} className="px-3 py-1 border rounded text-sm">{showRank ? 'Hide' : 'Show'}</button>
          </div>
        </div>
        {showRank && (<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(ranked || []).slice(0, 6).map((r) => (<div key={r.id} className="p-3 bg-white rounded shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold">{r.title || 'Untitled'}</div>
                    <div className="text-xs text-slate-500">{new Date(r.created_at).toLocaleString()}</div>
                  </div>
                  {typeof r.score === 'number' && (<div className="text-xs px-2 py-1 rounded bg-emerald-50 text-emerald-700">Score {(r.score * 100).toFixed(0)}%</div>)}
                </div>
                <div className="mt-2 text-sm line-clamp-4 whitespace-pre-wrap">{r.content}</div>
                <div className="mt-2 flex gap-2">
                  <button className="px-2 py-1 border rounded text-sm" onClick={() => navigator.clipboard.writeText(r.content || '')}>Copy</button>
                </div>
              </div>))}
            {(!ranked || ranked.length === 0) && !rankLoading && (<div className="text-sm text-slate-500">No ranked items yet. Generate some excuses and provide feedback.</div>)}
          </div>)}
      </div>

      <div className="mb-4 flex gap-3">
        <input placeholder="Search text or title..." value={query} onChange={e => setQuery(e.target.value)} className="border px-2 py-1 rounded"/>
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={onlyFav} onChange={e => setOnlyFav(e.target.checked)}/>
          <span className="text-sm">Only favorites</span>
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(r => (<div key={r.id} className="p-4 bg-white rounded shadow">
            <div className="flex justify-between">
              <div>
                <div className="font-semibold">{r.title}</div>
                <div className="text-sm text-slate-500">{new Date(r.created_at).toLocaleString()}</div>
              </div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => sendFeedback(r.id, 1)} className={`px-2 py-1 rounded ie-feedback-up ${voted[r.id] === 1 ? 'active' : ''}`}>👍</button>
                <button onClick={() => sendFeedback(r.id, -1)} className={`px-2 py-1 rounded ie-feedback-down ${voted[r.id] === -1 ? 'active' : ''}`}>👎</button>
              </div>

              <div className="flex items-start gap-2">
                <button onClick={() => toggleFavorite(r.id, !r.favorite)} className={`px-2 py-1 rounded ${r.favorite ? 'bg-yellow-400 text-black' : 'bg-slate-100'}`}>
                  {r.favorite ? '★ Favorited' : '☆ Favorite'}
                </button>
                <button onClick={() => deleteItem(r.id)} className="px-2 py-1 rounded bg-slate-100">Delete</button>
                <button onClick={() => schedule(r.id)} className="px-2 py-1 rounded bg-slate-100">Schedule</button>
              </div>
            </div>
            <div className="mt-3 text-sm whitespace-pre-wrap">{r.content}</div>
          </div>))}
      </div>
    </div>);
}
exports.default = HistoryPage;
async function getAuthToken() {
    const s = await supabase_1.supabase.auth.getSession();
    return s?.data?.session?.access_token ?? null;
}
