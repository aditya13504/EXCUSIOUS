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
// components/ThemeToggle.tsx
const react_1 = __importStar(require("react"));
const THEME_KEY = 'ie-theme';
function ThemeToggle() {
    const [theme, setTheme] = (0, react_1.useState)(() => {
        if (typeof window === 'undefined')
            return 'light';
        return localStorage.getItem(THEME_KEY) || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    });
    (0, react_1.useEffect)(() => {
        if (typeof document !== 'undefined') {
            document.documentElement.classList.toggle('dark', theme === 'dark');
        }
        localStorage.setItem(THEME_KEY, theme);
    }, [theme]);
    (0, react_1.useEffect)(() => {
        if (typeof window === 'undefined')
            return;
        const m = window.matchMedia('(prefers-color-scheme: dark)');
        const handler = () => {
            const stored = localStorage.getItem(THEME_KEY);
            if (!stored)
                setTheme(m.matches ? 'dark' : 'light');
        };
        m.addEventListener?.('change', handler);
        return () => m.removeEventListener?.('change', handler);
    }, []);
    return (<button aria-label="Toggle theme" onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')} className="p-2 rounded bg-slate-100 dark:bg-slate-800">
      {theme === 'dark' ? '🌙' : '☀️'}
    </button>);
}
exports.default = ThemeToggle;
