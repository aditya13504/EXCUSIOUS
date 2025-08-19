"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// components/ToneSelector.tsx
const react_1 = __importDefault(require("react"));
const TONES = [
    { id: 'polite', label: 'Polite' },
    { id: 'formal', label: 'Formal' },
    { id: 'apologetic', label: 'Apologetic' },
    { id: 'urgent', label: 'Urgent' },
    { id: 'humorous', label: 'Humorous' }
];
function ToneSelector({ value, onChange }) {
    return (<div className="flex gap-2 flex-wrap">
      {TONES.map(t => {
            const active = value === t.id;
            return (<button type="button" key={t.id} onClick={() => onChange(t.id)} className={`px-3 py-1 rounded-full text-sm border transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 ` +
                    (active
                        ? 'ie-selected bg-accent/15 text-black border-accent focus:ring-accent/40 active:bg-accent/20'
                        : 'bg-white text-black border-slate-300 hover:bg-slate-50 active:bg-slate-100')}>
            {t.label}
          </button>);
        })}
    </div>);
}
exports.default = ToneSelector;
