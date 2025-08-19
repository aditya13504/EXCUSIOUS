import React, { useState } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import { supabase } from '../lib/supabase';

export default function SignInPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'signin'|'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        const token = data.session?.access_token;
        if (token && fullName) {
          await axios.post('/api/profile', { full_name: fullName, email }, { headers: { Authorization: `Bearer ${token}` } });
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      router.replace('/');
    } catch (err: any) {
      setError(err?.message || 'Auth error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="w-full max-w-md p-6 bg-white rounded-xl shadow">
        <h1 className="text-xl font-semibold mb-4">{mode === 'signup' ? 'Create an account' : 'Sign in'}</h1>
        {error && <div className="mb-3 text-sm text-red-600">{error}</div>}
        <form onSubmit={submit} className="space-y-3">
          {mode === 'signup' && (
            <div>
              <label className="block text-sm font-medium">Full name</label>
              <input className="mt-1 w-full border rounded px-3 py-2" value={fullName} onChange={e => setFullName(e.target.value)} />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium">Email</label>
            <input type="email" className="mt-1 w-full border rounded px-3 py-2" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium">Password</label>
            <input type="password" className="mt-1 w-full border rounded px-3 py-2" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button type="submit" disabled={loading} className="w-full mt-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base rounded-lg shadow-md transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0">
            {loading ? 'Please wait…' : (mode === 'signup' ? 'Sign up' : 'Sign in')}
          </button>
        </form>
  <div className="mt-4 text-sm">
          {mode === 'signup' ? (
            <button className="text-slate-600 underline" onClick={() => setMode('signin')}>Have an account? Sign in</button>
          ) : (
            <button className="text-slate-600 underline" onClick={() => setMode('signup')}>New here? Create an account</button>
          )}
        </div>
      </div>
    </div>
  );
}
