"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const link_1 = __importDefault(require("next/link"));
const supabase_1 = require("../lib/supabase");
function Home() {
    const [session, setSession] = react_1.default.useState(null);
    react_1.default.useEffect(() => {
        supabase_1.supabase.auth.getSession().then(s => setSession(s.data.session));
    }, []);
    return (<div>
      <header className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-extrabold tracking-tight text-primary">EXCUSIOUS</h1>
        <nav className="space-x-4">
          <link_1.default href="/compose"><a className="text-sm text-slate-600">Compose</a></link_1.default>
          <link_1.default href="/history"><a className="text-sm text-slate-600">History</a></link_1.default>
          <link_1.default href="/simulator"><a className="text-sm text-slate-600">Simulator</a></link_1.default>
        </nav>
      </header>

      {!session && (<div className="mb-8 p-4 bg-slate-50 border rounded">
          <div className="flex items-center justify-between">
            <p className="text-sm">You\'re not signed in. Sign in to save history and use templates.</p>
            <link_1.default href="/signin"><a className="px-3 py-1 bg-primary text-white rounded">Sign in</a></link_1.default>
          </div>
        </div>)}

      <main className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <section className="p-8 rounded-xl bg-white shadow-lg">
          <h2 className="text-2xl font-bold mb-3">Welcome!</h2>
          <p className="text-slate-600 mb-6">Make someone believe you with a perfectly crafted excuse. Quick, funny, or heartfelt — we've got your back.</p>

          <div className="grid grid-cols-2 gap-3 mb-6">
              <img src="https://i.ytimg.com/vi/KLXpRF5_JMo/maxresdefault.jpg" alt="school cartoon" className="rounded shadow-sm object-cover h-32 w-full"/>
              <img src="https://tse3.mm.bing.net/th/id/OIP.ecA0rg3NSPe0sIprJKJvlQDMEy?pid=ImgDet&w=199&h=298&c=7&dpr=1.3&o=7&rm=3" alt="office cartoon" className="rounded shadow-sm object-cover h-32 w-fit"/>
              <img src="https://th.bing.com/th/id/OIP.mHQslTBZv2X1QqXmZx_dSQHaD3?w=280&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3" alt="home cartoon" className="rounded shadow-sm object-cover h-32 w-full"/>
              <img src="https://i.pinimg.com/originals/1c/84/8d/1c848d3ee827e765daa5ba131a7818e9.jpg" alt="personal cartoon" className="rounded shadow-sm object-cover h-32 w-fit"/>
          </div>

          <div className="mb-4">
            <link_1.default href="/compose"><a className="ie-btn px-6 py-3 text-lg">Generate excuses</a></link_1.default>
          </div>

          <p className="text-xs text-slate-500">Tip: use the Compose page to choose scenarios and tones for more accurate excuses.</p>
        </section>

        <aside className="p-8 rounded-xl bg-white shadow-lg">
          <h3 className="text-xl font-semibold mb-3">Why EXCUSIOUS?</h3>
          <ul className="list-disc pl-5 text-slate-600 space-y-2">
            <li>Fast, contextual excuses for any situation</li>
            <li>Save to history and reuse your favorites</li>
            <li>Privacy-first: your data stays with you</li>
          </ul>

          <div className="mt-6">
            <h4 className="font-semibold mb-2">Popular Excuse Types</h4>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-amber-50 rounded">Work</span>
              <span className="px-3 py-1 bg-emerald-50 rounded">Family</span>
              <span className="px-3 py-1 bg-cyan-50 rounded">Travel</span>
              <span className="px-3 py-1 bg-pink-50 rounded">Social</span>
            </div>
          </div>
        </aside>
      </main>
    </div>);
}
exports.default = Home;
