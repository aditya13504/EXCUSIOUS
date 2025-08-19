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
require("../styles/globals.css");
require("leaflet/dist/leaflet.css");
const framer_motion_1 = require("framer-motion");
const Header_1 = __importDefault(require("../components/Header"));
const react_1 = require("react");
const dynamic_1 = __importDefault(require("next/dynamic"));
const router_1 = require("next/router");
const supabase_1 = require("../lib/supabase");
const next_i18next_1 = require("next-i18next");
function MyApp({ Component, pageProps }) {
    const router = (0, router_1.useRouter)();
    const GoogleTranslate = (0, react_1.useMemo)(() => (0, dynamic_1.default)(() => Promise.resolve().then(() => __importStar(require('../components/GoogleTranslate'))), { ssr: false }), []);
    const [gtEnabled, setGtEnabled] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        supabase_1.supabase.auth.getSession().then(() => {
            // session available if logged in
        });
        const { data: listener } = supabase_1.supabase.auth.onAuthStateChange(() => {
            // handle session changes if needed
        });
        return () => listener?.subscription?.unsubscribe();
    }, []);
    // Apply preferred language to Next.js locale (when supported by i18n config)
    (0, react_1.useEffect)(() => {
        try {
            const raw = typeof window !== 'undefined' ? localStorage.getItem('ie-preferred-language') : null;
            if (!raw)
                return;
            const mapNameToCode = (s) => {
                const v = (s || '').toLowerCase().trim();
                const table = {
                    english: 'en', en: 'en',
                    spanish: 'es', espanol: 'es', español: 'es', es: 'es',
                    french: 'fr', francais: 'fr', français: 'fr', fr: 'fr',
                    german: 'de', deutsch: 'de', de: 'de',
                    hindi: 'hi', हिन्दी: 'hi', hi: 'hi'
                };
                return table[v] || v;
            };
            const target = mapNameToCode(raw);
            // Load supported locales from config (fallback to hardcoded list)
            let supported = ['en', 'es', 'fr', 'de', 'hi'];
            try {
                // eslint-disable-next-line @typescript-eslint/no-var-requires
                const cfg = require('../next-i18next.config.js');
                supported = cfg?.i18n?.locales || supported;
            }
            catch { }
            if (supported.includes(target) && router.locale !== target) {
                router.replace(router.asPath, router.asPath, { locale: target });
            }
        }
        catch { }
    }, [router]);
    // Enable Google Translate globally (hidden) when a saved language exists
    (0, react_1.useEffect)(() => {
        try {
            const saved = typeof window !== 'undefined' ? localStorage.getItem('ie-google-translate-lang') : null;
            if (!saved)
                return;
            // Set cookie so GT applies translation site-wide
            const setCookie = (name, value) => {
                const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString();
                document.cookie = `${name}=${value}; expires=${expires}; path=/`;
            };
            setCookie('googtrans', `/en/${saved}`);
            setCookie('googtrans', `/en/${saved}`);
            setGtEnabled(true);
        }
        catch { }
    }, []);
    const bgClass = (0, react_1.useMemo)(() => {
        // Per-page kiddish background styles (defined in globals.css)
        if (router.pathname === '/')
            return 'bg-kid-home';
        if (router.pathname.startsWith('/compose'))
            return 'bg-kid-compose';
        if (router.pathname.startsWith('/history'))
            return 'bg-kid-history';
        if (router.pathname.startsWith('/templates'))
            return 'bg-kid-templates';
        if (router.pathname.startsWith('/simulator'))
            return 'bg-kid-simulator';
        if (router.pathname.startsWith('/apology'))
            return 'bg-kid-apology';
        if (router.pathname.startsWith('/emergency'))
            return 'bg-kid-emergency';
        if (router.pathname.startsWith('/scheduled'))
            return 'bg-kid-scheduled';
        if (router.pathname.startsWith('/profile'))
            return 'bg-kid-templates';
        if (router.pathname.startsWith('/signin') || router.pathname.startsWith('/start'))
            return 'bg-kid-home';
        return 'bg-kid-home';
    }, [router.pathname]);
    return (<div className={`min-h-screen ${bgClass}`}>
  {/* Hidden initializer so saved translation persists across pages */}
  <GoogleTranslate enabled={gtEnabled} position="inline" hidden elementId="google_translate_hidden"/>
      <Header_1.default />
      <main className="max-w-5xl mx-auto p-6">
        <framer_motion_1.AnimatePresence mode="wait">
          <framer_motion_1.motion.div key={router.asPath} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
            <Component {...pageProps}/>
          </framer_motion_1.motion.div>
        </framer_motion_1.AnimatePresence>
      </main>
    </div>);
}
exports.default = (0, next_i18next_1.appWithTranslation)(MyApp);
