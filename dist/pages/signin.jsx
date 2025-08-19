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
const router_1 = require("next/router");
const axios_1 = __importDefault(require("axios"));
const supabase_1 = require("../lib/supabase");
function SignInPage() {
    const router = (0, router_1.useRouter)();
    const [mode, setMode] = (0, react_1.useState)('signin');
    const [email, setEmail] = (0, react_1.useState)('');
    const [password, setPassword] = (0, react_1.useState)('');
    const [fullName, setFullName] = (0, react_1.useState)('');
    const [loading, setLoading] = (0, react_1.useState)(false);
    const [error, setError] = (0, react_1.useState)(null);
    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            if (mode === 'signup') {
                const { data, error } = await supabase_1.supabase.auth.signUp({ email, password });
                if (error)
                    throw error;
                const token = data.session?.access_token;
                if (token && fullName) {
                    await axios_1.default.post('/api/profile', { full_name: fullName, email }, { headers: { Authorization: `Bearer ${token}` } });
                }
            }
            else {
                const { error } = await supabase_1.supabase.auth.signInWithPassword({ email, password });
                if (error)
                    throw error;
            }
            router.replace('/');
        }
        catch (err) {
            setError(err?.message || 'Auth error');
        }
        finally {
            setLoading(false);
        }
    };
    return (<div className="min-h-[70vh] flex items-center justify-center">
      <div className="w-full max-w-md p-6 bg-white rounded-xl shadow">
        <h1 className="text-xl font-semibold mb-4">{mode === 'signup' ? 'Create an account' : 'Sign in'}</h1>
        {error && <div className="mb-3 text-sm text-red-600">{error}</div>}
        <form onSubmit={submit} className="space-y-3">
          {mode === 'signup' && (<div>
              <label className="block text-sm font-medium">Full name</label>
              <input className="mt-1 w-full border rounded px-3 py-2" value={fullName} onChange={e => setFullName(e.target.value)}/>
            </div>)}
          <div>
            <label className="block text-sm font-medium">Email</label>
            <input type="email" className="mt-1 w-full border rounded px-3 py-2" value={email} onChange={e => setEmail(e.target.value)} required/>
          </div>
          <div>
            <label className="block text-sm font-medium">Password</label>
            <input type="password" className="mt-1 w-full border rounded px-3 py-2" value={password} onChange={e => setPassword(e.target.value)} required/>
          </div>
          <button type="submit" disabled={loading} className="w-full mt-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base rounded-lg shadow-md transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0">
            {loading ? 'Please wait…' : (mode === 'signup' ? 'Sign up' : 'Sign in')}
          </button>
        </form>
  <div className="mt-4 text-sm">
          {mode === 'signup' ? (<button className="text-slate-600 underline" onClick={() => setMode('signin')}>Have an account? Sign in</button>) : (<button className="text-slate-600 underline" onClick={() => setMode('signup')}>New here? Create an account</button>)}
        </div>
      </div>
    </div>);
}
exports.default = SignInPage;
