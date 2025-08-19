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
const router_1 = require("next/router");
const dynamic_1 = __importDefault(require("next/dynamic"));
function ProfilePage() {
    const router = (0, router_1.useRouter)();
    const [fullName, setFullName] = (0, react_1.useState)('');
    const [email, setEmail] = (0, react_1.useState)('');
    const [locale, setLocale] = (0, react_1.useState)('other');
    const GoogleTranslate = react_1.default.useMemo(() => (0, dynamic_1.default)(() => Promise.resolve().then(() => __importStar(require('../components/GoogleTranslate'))), { ssr: false }), []);
    const [gtEnabled, setGtEnabled] = (0, react_1.useState)(false);
    const [gtCode, setGtCode] = (0, react_1.useState)(null);
    const [msg, setMsg] = (0, react_1.useState)(null);
    (0, react_1.useEffect)(() => { load(); }, []);
    async function load() {
        const token = await getToken();
        if (!token)
            return;
        const { data } = await axios_1.default.get('/api/profile', { headers: { Authorization: `Bearer ${token}` } });
        if (data?.profile) {
            setFullName(data.profile.full_name || '');
            setEmail(data.profile.email || '');
            setLocale((data.profile.locale || 'other'));
        }
        // If user previously saved GT language, enable the dropdown and set cookie
        try {
            const saved = typeof window !== 'undefined' ? localStorage.getItem('ie-google-translate-lang') : null;
            if (saved) {
                setGtEnabled(true);
                setGtCode(saved);
            }
        }
        catch { }
    }
    async function save() {
        const token = await getToken();
        await axios_1.default.post('/api/profile', { full_name: fullName, email, locale: locale === 'other' ? 'en' : locale }, { headers: { Authorization: `Bearer ${token}` } });
        // Persist preferred language choice (used by _app to switch locale)
        localStorage.setItem('ie-preferred-language', locale);
        // Map custom language to supported locale code and switch immediately
        try {
            const v = (locale || '').toLowerCase().trim();
            if (v === 'other') {
                // Save Google Translate target language from current selection if possible
                // Read cookie set by Google widget (googtrans=/en/<lang>)
                const getCookie = (name) => (typeof document === 'undefined') ? '' : (document.cookie.match('(^|;)\\s*' + name + '\\s*=\\s*([^;]+)')?.pop() || '');
                const val = getCookie('googtrans');
                const code = (val && val.split('/').pop()) || gtCode || null;
                if (code) {
                    localStorage.setItem('ie-google-translate-lang', code);
                    // ensure cookie is set for future loads
                    const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString();
                    document.cookie = `googtrans=/en/${code}; expires=${expires}; path=/`;
                    setGtEnabled(true);
                    setMsg(`Saved. Translation will persist as ${code.toUpperCase()}.`);
                }
                else {
                    setMsg('Saved. Choose a language from the dropdown to persist translation.');
                }
                setTimeout(() => setMsg(null), 2500);
                return;
            }
            const table = {
                english: 'en', en: 'en',
                spanish: 'es', espanol: 'es', español: 'es', es: 'es',
                french: 'fr', francais: 'fr', français: 'fr', fr: 'fr',
                german: 'de', deutsch: 'de', de: 'de',
                hindi: 'hi', हिन्दी: 'hi', hi: 'hi'
            };
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            const cfg = require('../next-i18next.config.js');
            const supported = cfg?.i18n?.locales || ['en', 'es', 'fr', 'de', 'hi'];
            const mapped = table[v] || v || 'en';
            const target = supported.includes(mapped) ? mapped : 'en';
            if (router.locale !== target) {
                router.replace(router.asPath, router.asPath, { locale: target });
            }
        }
        catch { }
        setMsg('Saved');
        setTimeout(() => setMsg(null), 1500);
    }
    return (<div className="max-w-lg mx-auto p-6 bg-white rounded-xl shadow">
      <h1 className="text-xl font-semibold mb-4">Your Profile</h1>
      {msg && <div className="mb-3 text-green-600 text-sm">{msg}</div>}
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium">Full name</label>
          <input className="mt-1 w-full border rounded px-3 py-2" value={fullName} onChange={e => setFullName(e.target.value)}/>
        </div>
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input className="mt-1 w-full border rounded px-3 py-2" value={email} onChange={e => setEmail(e.target.value)}/>
        </div>
        <div>
          <label className="block text-sm font-medium">
            Translation
            <span className="ml-2 text-xs text-slate-500">(choose a language and Save to persist)</span>
          </label>
          <div className="mt-2">
            <GoogleTranslate enabled position="inline"/>
          </div>
          <p className="text-xs text-slate-500 mt-2">If you close the dropdown, click Save to keep your chosen language across the site.</p>
        </div>
        <div className="mt-5 flex justify-center gap-3">
          <button onClick={save} className="px-4 py-2 border rounded text-slate-700">Save Profile</button>
        </div>
      </div>
    </div>);
}
exports.default = ProfilePage;
async function getToken() {
    const s = await supabase_1.supabase.auth.getSession();
    return s?.data?.session?.access_token ?? null;
}
