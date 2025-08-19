// Simple mapper from free-form language names to BCP-47 codes we support
export function toSupportedLangCode(input: string): string {
  const v = (input || '').toLowerCase().trim();
  const table: Record<string, string> = {
    english: 'en', en: 'en',
    spanish: 'es', espanol: 'es', español: 'es', es: 'es',
    french: 'fr', francais: 'fr', français: 'fr', fr: 'fr',
    german: 'de', deutsch: 'de', de: 'de',
    hindi: 'hi', हिन्दी: 'hi', hi: 'hi'
  };
  return table[v] || v;
}
