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
// pages/proofs.tsx
const react_1 = __importStar(require("react"));
const axios_1 = __importDefault(require("axios"));
const supabase_1 = require("../lib/supabase");
function MyProofsPage() {
    const [proofs, setProofs] = (0, react_1.useState)([]);
    const [loading, setLoading] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => { load(); }, []);
    async function load() {
        setLoading(true);
        try {
            const token = await getAuthToken();
            const r = await axios_1.default.get('/api/my-proofs', { headers: { Authorization: `Bearer ${token}` } });
            setProofs(r.data.proofs || []);
        }
        catch (err) {
            alert('Error: ' + (err?.response?.data?.error ?? err.message));
        }
        finally {
            setLoading(false);
        }
    }
    return (<div>
      <h1 className="text-2xl font-bold mb-4">My Proofs</h1>
      {loading && <div>Loading…</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {proofs.map(p => (<div key={p.id} className="bg-white p-4 rounded shadow">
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
              {p.signedUrl ? (<img src={p.signedUrl} alt="proof" className="w-full object-contain rounded"/>) : (<div className="h-40 flex items-center justify-center bg-slate-50 rounded text-sm text-slate-500">No preview until approved</div>)}
            </div>

            <div className="mt-3 flex gap-2">
              {p.signedUrl && <a href={p.signedUrl} target="_blank" rel="noreferrer" className="px-3 py-1 bg-primary text-white rounded">Download</a>}
              <button onClick={() => navigator.clipboard.writeText(JSON.stringify(p.meta || {}))} className="px-3 py-1 border rounded">Copy meta</button>
            </div>
          </div>))}
      </div>
    </div>);
}
exports.default = MyProofsPage;
async function getAuthToken() {
    const s = await supabase_1.supabase.auth.getSession();
    return s?.data?.session?.access_token ?? null;
}
