// components/AuthForm.tsx
import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function AuthForm() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const sendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithOtp({ email });
    if (error) {
      alert(error.message);
    } else {
      setSent(true);
    }
  };

  return (
    <div className="p-4 bg-white rounded shadow">
      {!sent ? (
        <form onSubmit={sendMagicLink}>
          <label className="block text-sm">Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="border rounded px-2 py-1 w-full"/>
          <button className="mt-3 px-3 py-1 bg-primary text-white rounded">Send magic link</button>
        </form>
      ) : (
        <div>Check your email for the sign-in link.</div>
      )}
    </div>
  );
}
