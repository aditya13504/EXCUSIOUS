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
Object.defineProperty(exports, "__esModule", { value: true });
// components/TemplateGallery.tsx
const react_1 = __importStar(require("react"));
const supabase_1 = require("../lib/supabase");
function TemplateGallery({ onSelect, onCreateSelected }) {
    const [templates, setTemplates] = (0, react_1.useState)([]);
    const [selectedId, setSelectedId] = (0, react_1.useState)('');
    (0, react_1.useEffect)(() => {
        (async () => {
            const { data } = await supabase_1.supabase.from('templates').select('*').order('created_at', { ascending: false }).limit(50);
            const curated = [
                { id: 'cur1', name: 'Running Late (Polite)', content: '<p>Hi [Name], I\'m running a bit late due to delays. I\'ll be there shortly—thanks for your patience.</p>' },
                { id: 'cur2', name: 'Reschedule (Friendly)', content: '<p>Hey [Name], could we move our plan to later today or tomorrow? Something time-sensitive came up. Appreciate it!</p>' },
                { id: 'cur3', name: 'Under the Weather', content: '<p>Hi [Name], I\'m not feeling well today and need to rest. Can we reschedule? Sorry for the inconvenience.</p>' },
                { id: 'cur4', name: 'Work Overrun', content: '<p>Hi [Name], a task at work is taking longer than expected. I\'ll join as soon as I can and share an update.</p>' },
                { id: 'cur5', name: 'Traffic Delay', content: '<p>Hi [Name], stuck in traffic and running late. I\'ll keep you posted and make up for the delay.</p>' },
                { id: 'cur6', name: 'Apology + Quick Call', content: '<p>Apologies for the delay, [Name]. Could we jump on a quick call to align? I\'ll keep it brief.</p>' },
                { id: 'cur7', name: 'Family Commitment', content: '<p>Hi [Name], I have an urgent family commitment. May we reschedule for tomorrow? Thanks for understanding.</p>' },
                { id: 'cur8', name: 'Follow-up Soon', content: '<p>Hi [Name], thanks for your patience. I\'ll send a proper update in a couple of hours with next steps.</p>' },
                { id: 'cur9', name: 'Travel Delay', content: '<p>Hi [Name], my transport is delayed unexpectedly. I\'ll arrive as soon as possible and keep you updated.</p>' },
                { id: 'cur10', name: 'Meeting Overlap', content: '<p>Hi [Name], my previous meeting is running over. I\'ll join right after it ends—thank you for waiting.</p>' }
            ];
            setTemplates((data && data.length ? data : curated) || []);
        })();
    }, []);
    return (<div className="p-4 bg-white rounded shadow">
      <h3 className="font-semibold mb-3">Template Gallery</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {templates.map(t => {
            const active = selectedId === t.id;
            return (<div key={t.id} className={`p-3 border rounded ${active ? 'ring-2 ring-primary' : ''}`}>
              <div className="flex items-center justify-between">
                <div className="font-medium">{t.name}</div>
                <label className="inline-flex items-center gap-2 text-sm">
                  <input type="radio" name="template" checked={active} onChange={() => setSelectedId(t.id)}/>
                  Select
                </label>
              </div>
              <div className="text-sm mt-2 prose max-w-none" dangerouslySetInnerHTML={{ __html: t.content }}/>
              <div className="mt-3 flex gap-2">
                <button className="px-3 py-1 bg-primary text-white rounded" onClick={() => onSelect(t.content)}>Use</button>
                {onCreateSelected && (<button className="px-3 py-1 border rounded" onClick={() => {
                        const sel = templates.find(x => x.id === (selectedId || t.id));
                        if (!sel)
                            return alert('Select a template first');
                        onCreateSelected({ name: sel.name, content: sel.content });
                    }}>Generate Template</button>)}
              </div>
            </div>);
        })}
        {!templates.length && <div className="text-sm text-slate-500">No templates yet.</div>}
      </div>
    </div>);
}
exports.default = TemplateGallery;
