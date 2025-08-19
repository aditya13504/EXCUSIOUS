"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// components/ScenarioSelector.tsx
const react_1 = __importDefault(require("react"));
const SCENARIOS = [
    { id: 'work', label: 'Work', emoji: '💼' },
    { id: 'school', label: 'School', emoji: '🎓' },
    { id: 'social', label: 'Social', emoji: '🎉' },
    { id: 'family', label: 'Family', emoji: '🏠' },
    { id: 'travel', label: 'Travel', emoji: '✈️' }
];
function ScenarioSelector({ value, onChange }) {
    return (<div className="grid grid-cols-3 gap-2">
      {SCENARIOS.map(s => (<button type="button" key={s.id} onClick={() => onChange(s.id)} className={`flex items-center gap-3 px-3 py-2 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 ` +
                (value === s.id
                    ? 'ie-selected bg-primary/10 text-black border-primary focus:ring-primary/40 active:bg-primary/15'
                    : 'bg-white text-black border-slate-300 hover:bg-slate-50 active:bg-slate-100')}>
          <span className="text-xl">{s.emoji}</span>
          <span className="font-medium">{s.label}</span>
        </button>))}
    </div>);
}
exports.default = ScenarioSelector;
