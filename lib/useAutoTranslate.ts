import axios from 'axios';
import { useRouter } from 'next/router';

const cache: Record<string, string> = {};

export function useAutoTranslate() {
  const router = useRouter();
  const locale = router.locale || 'en';
  const pending: Record<string, Promise<string>> = {};

  const tAuto = async (text: string): Promise<string> => {
    if (!text) return text;
    if (locale === 'en') return text; // base language
    const key = `${locale}::${text}`;
    if (cache[key]) return cache[key];
    if (!pending[key]) {
      pending[key] = axios.post('/api/translate', { text, to: locale })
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
