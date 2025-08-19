import '../styles/globals.css';
import 'leaflet/dist/leaflet.css';
import type { AppProps } from 'next/app';
import { AnimatePresence, motion } from 'framer-motion';
import Header from '../components/Header';
import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabase';
import { appWithTranslation } from 'next-i18next';

function MyApp({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const GoogleTranslate = useMemo(() => dynamic(() => import('../components/GoogleTranslate'), { ssr: false }), []);
  const [gtEnabled, setGtEnabled] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(() => {
      // session available if logged in
    });

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      // handle session changes if needed
    });

    return () => listener?.subscription?.unsubscribe();
  }, []);

  // Apply preferred language to Next.js locale (when supported by i18n config)
  useEffect(() => {
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem('ie-preferred-language') : null;
      if (!raw) return;
      const mapNameToCode = (s: string) => {
        const v = (s || '').toLowerCase().trim();
        const table: Record<string, string> = {
          english: 'en', en: 'en',
          spanish: 'es', espanol: 'es', español: 'es', es: 'es',
          french: 'fr', francais: 'fr', français: 'fr', fr: 'fr',
          german: 'de', deutsch: 'de', de: 'de',
          hindi: 'hi', हिन्दी: 'hi', hi: 'hi'
        };
        return table[v] || v;
      };
      const target = mapNameToCode(raw);
      // Load supported locales from config (fallback to hardcoded list)
      let supported: string[] = ['en', 'es', 'fr', 'de', 'hi'];
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const cfg = require('../next-i18next.config.js');
        supported = (cfg?.i18n?.locales as string[]) || supported;
      } catch {}
  if (supported.includes(target) && router.locale !== target) {
        router.replace(router.asPath, router.asPath, { locale: target });
      }
    } catch {}
  }, [router]);

  // Enable Google Translate globally (hidden) when a saved language exists
  useEffect(() => {
    try {
      const saved = typeof window !== 'undefined' ? localStorage.getItem('ie-google-translate-lang') : null;
      if (!saved) return;
      // Set cookie so GT applies translation site-wide
      const setCookie = (name: string, value: string) => {
        const expires = new Date(Date.now() + 365*24*60*60*1000).toUTCString();
        document.cookie = `${name}=${value}; expires=${expires}; path=/`;
      };
      setCookie('googtrans', `/en/${saved}`);
      setCookie('googtrans', `/en/${saved}`);
      setGtEnabled(true);
    } catch {}
  }, []);

  const bgClass = useMemo(() => {
  // Per-page kiddish background styles (defined in globals.css)
  if (router.pathname === '/') return 'bg-kid-home';
  if (router.pathname.startsWith('/compose')) return 'bg-kid-compose';
  if (router.pathname.startsWith('/history')) return 'bg-kid-history';
  if (router.pathname.startsWith('/templates')) return 'bg-kid-templates';
  if (router.pathname.startsWith('/simulator')) return 'bg-kid-simulator';
  if (router.pathname.startsWith('/apology')) return 'bg-kid-apology';
  if (router.pathname.startsWith('/emergency')) return 'bg-kid-emergency';
  if (router.pathname.startsWith('/scheduled')) return 'bg-kid-scheduled';
  if (router.pathname.startsWith('/profile')) return 'bg-kid-templates';
  if (router.pathname.startsWith('/signin') || router.pathname.startsWith('/start')) return 'bg-kid-home';
  return 'bg-kid-home';
  }, [router.pathname]);

  return (
    <div className={`min-h-screen ${bgClass}`}>
  {/* Hidden initializer so saved translation persists across pages */}
  <GoogleTranslate enabled={gtEnabled} position="inline" hidden elementId="google_translate_hidden" />
      <Header />
      <main className="max-w-5xl mx-auto p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={router.asPath}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <Component {...pageProps} />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default appWithTranslation(MyApp);