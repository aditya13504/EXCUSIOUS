"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toSupportedLangCode = void 0;
// Simple mapper from free-form language names to BCP-47 codes we support
function toSupportedLangCode(input) {
    const v = (input || '').toLowerCase().trim();
    const table = {
        english: 'en', en: 'en',
        spanish: 'es', espanol: 'es', español: 'es', es: 'es',
        french: 'fr', francais: 'fr', français: 'fr', fr: 'fr',
        german: 'de', deutsch: 'de', de: 'de',
        hindi: 'hi', हिन्दी: 'hi', hi: 'hi'
    };
    return table[v] || v;
}
exports.toSupportedLangCode = toSupportedLangCode;
