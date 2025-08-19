"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const link_1 = __importDefault(require("next/link"));
const supabase_1 = require("../lib/supabase");
const router_1 = require("next/router");
const NotificationBell_1 = __importDefault(require("./NotificationBell"));
const next_i18next_1 = require("next-i18next");
// Theme toggle removed per request
function Header() {
    const router = (0, router_1.useRouter)();
    const { t } = (0, next_i18next_1.useTranslation)('common');
    const [session, setSession] = react_1.default.useState(null);
    react_1.default.useEffect(() => {
        supabase_1.supabase.auth.getSession().then((s) => setSession(s.data.session));
        const { data } = supabase_1.supabase.auth.onAuthStateChange((_e, s) => setSession(s));
        return () => { data.subscription.unsubscribe(); };
    }, []);
    async function handleSignOut() {
        await supabase_1.supabase.auth.signOut();
        router.replace('/signin');
    }
    return (<header className="bg-gradient-to-r from-white to-slate-50 border-b">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <link_1.default href="/">
          <a className="text-xl font-bold text-primary">EXCUSIOUS</a>
        </link_1.default>
        <nav className="flex gap-4 items-center">
          <NotificationBell_1.default />
          <div className="nav-portal-zoom">
            <link_1.default href="/compose"><a className="ie-btn">{t('compose')}</a></link_1.default>
            <link_1.default href="/history"><a className="ie-btn">{t('history')}</a></link_1.default>
            <link_1.default href="/templates"><a className="ie-btn">{t('templates')}</a></link_1.default>
            <link_1.default href="/simulator"><a className="ie-btn">{t('simulator')}</a></link_1.default>
            <link_1.default href="/apology"><a className="ie-btn">{t('apology')}</a></link_1.default>
            <link_1.default href="/emergency"><a className="ie-btn">{t('emergency')}</a></link_1.default>
            <link_1.default href="/scheduled"><a className="ie-btn">{t('scheduled')}</a></link_1.default>
          </div>
          {!session ? (<link_1.default href="/signin"><a className="text-sm text-slate-600">{t('sign_in')}</a></link_1.default>) : (<div className="relative">
              <details className="relative">
                <summary className="list-none cursor-pointer select-none text-sm text-slate-700 bg-slate-100 px-3 py-1 rounded shadow-sm hover:bg-slate-200 transition">
                  {t('profile')} ▾
                </summary>
                <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg overflow-hidden animate-[fadeIn_0.15s_ease-out]">
                  <link_1.default href="/profile">
                    <a className="block px-3 py-2 text-sm text-center hover:bg-slate-50">{t('Edit profile')}</a>
                  </link_1.default>
                  <button onClick={handleSignOut} className="block w-full px-3 py-2 text-sm text-left hover:bg-slate-50">{t('Sign out')}</button>
                </div>
              </details>
            </div>)}
        </nav>
      </div>
    </header>);
}
exports.default = Header;
