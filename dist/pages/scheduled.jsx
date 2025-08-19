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
const react_1 = __importStar(require("react"));
const supabase_1 = require("../lib/supabase");
const axios_1 = __importDefault(require("axios"));
function ScheduledPage() {
    const [rows, setRows] = (0, react_1.useState)([]);
    (0, react_1.useEffect)(() => {
        let sub;
        (async () => {
            const s = await supabase_1.supabase.auth.getSession();
            const uid = s?.data?.session?.user?.id;
            if (!uid)
                return;
            await refresh(uid);
            // subscribe to row changes for live updates
            sub = supabase_1.supabase
                .channel('schedule_tasks_changes')
                .on('postgres_changes', { event: '*', schema: 'public', table: 'schedule_tasks', filter: `user_id=eq.${uid}` }, (payload) => {
                refresh(uid);
            })
                .subscribe();
        })();
        return () => {
            if (sub)
                supabase_1.supabase.removeChannel(sub);
        };
    }, []);
    async function refresh(uid) {
        const s = await supabase_1.supabase.auth.getSession();
        const token = s?.data?.session?.access_token;
        if (!token)
            return;
        try {
            const { data } = await axios_1.default.get('/api/my-scheduled', { headers: { Authorization: `Bearer ${token}` } });
            setRows(data?.tasks || []);
        }
        catch (e) {
            console.error('load scheduled error', e);
            setRows([]);
        }
    }
    return (<div>
      <h1 className="text-2xl font-bold mb-4">Scheduled Tasks</h1>
      <p className="text-sm text-slate-600 mb-3">A background worker polls and executes tasks when the time is due.</p>
      <div className="mb-3">
        <button onClick={() => refresh()} className="px-3 py-1 border rounded">Refresh</button>
      </div>
      <div className="space-y-3">
  {rows.map((r) => (<div key={r.id} className="p-3 bg-white rounded shadow">
            <div className="flex justify-between">
              <div>
    <div className="font-semibold">Excuse: {r.excuses?.title || r.title || r.excuse_title || r.excuse_id}</div>
                <div className="text-xs text-slate-500">When: {new Date(r.scheduled_for).toLocaleString()}</div>
              </div>
              <div className="text-xs px-2 py-1 rounded bg-slate-100">{r.status || 'pending'}</div>
            </div>
          </div>))}
        {!rows.length && <div className="text-sm text-slate-600">No tasks yet. Use the Schedule button from History.</div>}
      </div>
    </div>);
}
exports.default = ScheduledPage;
