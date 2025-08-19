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
const axios_1 = __importDefault(require("axios"));
const supabase_1 = require("../lib/supabase");
function ApologyPage() {
    const [style, setStyle] = (0, react_1.useState)('professional');
    const [context, setContext] = (0, react_1.useState)('');
    const [apology, setApology] = (0, react_1.useState)('');
    const [loading, setLoading] = (0, react_1.useState)(false);
    async function getToken() {
        const s = await supabase_1.supabase.auth.getSession();
        return s?.data?.session?.access_token ?? null;
    }
    async function generate() {
        setLoading(true);
        try {
            const token = await getToken();
            if (!token)
                return alert('Sign in first');
            const r = await axios_1.default.post('/api/generate-apology', { style, context }, { headers: { Authorization: `Bearer ${token}` } });
            setApology(r.data.apology || '');
        }
        catch (e) {
            alert('Error: ' + (e?.response?.data?.error ?? e.message));
        }
        finally {
            setLoading(false);
        }
    }
    return (<div>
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
          <textarea className="w-full border rounded p-2" rows={4} value={context} onChange={e => setContext(e.target.value)}/>
        </div>
        <button onClick={generate} className="px-3 py-2 bg-blue-600 text-white rounded">{loading ? 'Generating…' : 'Generate Apology'}</button>
        {apology && (<div className="mt-4 p-3 bg-white rounded shadow">
            <div className="whitespace-pre-wrap text-sm">{apology}</div>
          </div>)}
      </div>
    </div>);
}
exports.default = ApologyPage;
