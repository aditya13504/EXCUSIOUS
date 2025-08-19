"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAutoTranslate = void 0;
const axios_1 = __importDefault(require("axios"));
const router_1 = require("next/router");
const cache = {};
function useAutoTranslate() {
    const router = (0, router_1.useRouter)();
    const locale = router.locale || 'en';
    const pending = {};
    const tAuto = async (text) => {
        if (!text)
            return text;
        if (locale === 'en')
            return text; // base language
        const key = `${locale}::${text}`;
        if (cache[key])
            return cache[key];
        if (!pending[key]) {
            pending[key] = axios_1.default.post('/api/translate', { text, to: locale })
                .then(r => {
                const tr = r.data?.translation || text;
                cache[key] = tr;
                delete pending[key];
                return tr;
            })
                .catch(() => {
                delete pending[key];
                return text;
            });
        }
        return pending[key];
    };
    return { tAuto };
}
exports.useAutoTranslate = useAutoTranslate;
