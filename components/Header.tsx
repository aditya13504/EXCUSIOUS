import React from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';
import { useRouter } from 'next/router';
import NotificationBell from './NotificationBell';
import { useTranslation } from 'next-i18next';
// Theme toggle removed per request

export default function Header() {
  const router = useRouter();
  const { t } = useTranslation('common');
  const [session, setSession] = React.useState<any>(null);
  React.useEffect(() => {
    supabase.auth.getSession().then((s) => setSession(s.data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => { data.subscription.unsubscribe(); };
  }, []);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.replace('/signin');
  }
  return (
    <header className="bg-gradient-to-r from-white to-slate-50 border-b">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/">
          <a className="text-xl font-bold text-primary">EXCUSIOUS</a>
        </Link>
        <nav className="flex gap-4 items-center">
          <NotificationBell />
          <div className="nav-portal-zoom">
            <Link href="/compose"><a className="ie-btn">{t('compose')}</a></Link>
            <Link href="/history"><a className="ie-btn">{t('history')}</a></Link>
            <Link href="/templates"><a className="ie-btn">{t('templates')}</a></Link>
            <Link href="/simulator"><a className="ie-btn">{t('simulator')}</a></Link>
            <Link href="/apology"><a className="ie-btn">{t('apology')}</a></Link>
            <Link href="/emergency"><a className="ie-btn">{t('emergency')}</a></Link>
            <Link href="/scheduled"><a className="ie-btn">{t('scheduled')}</a></Link>
          </div>
          {!session ? (
            <Link href="/signin"><a className="text-sm text-slate-600">{t('sign_in')}</a></Link>
          ) : (
            <div className="relative">
              <details className="relative">
                <summary className="list-none cursor-pointer select-none text-sm text-slate-700 bg-slate-100 px-3 py-1 rounded shadow-sm hover:bg-slate-200 transition">
                  {t('profile')} ▾
                </summary>
                <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg overflow-hidden animate-[fadeIn_0.15s_ease-out]">
                  <Link href="/profile">
                    <a className="block px-3 py-2 text-sm text-center hover:bg-slate-50">{t('Edit profile')}</a>
                  </Link>
                  <button onClick={handleSignOut} className="block w-full px-3 py-2 text-sm text-left hover:bg-slate-50">{t('Sign out')}</button>
                </div>
              </details>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
