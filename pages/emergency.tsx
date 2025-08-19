import React, { useState } from 'react';
import axios from 'axios';
import { supabase } from '../lib/supabase';

export default function EmergencyPage() {
  const [from, setFrom] = useState('Phone Number');
  const [message, setMessage] = useState('Please call me ASAP.');
  const [loading, setLoading] = useState(false);
  const [real, setReal] = useState(false);
  const [to, setTo] = useState('');

  async function token() {
    const s = await supabase.auth.getSession();
    return s?.data?.session?.access_token ?? null;
  }

  async function triggerText() {
    setLoading(true);
    try {
      const t = await token();
      if (!t) return alert('Sign in first');
  if (real && !to) return alert('Enter a destination number (E.164)');
      if (real) {
        const r = await axios.post('/api/twilio/sms', { to, body: message }, { headers: { Authorization: `Bearer ${t}` } });
        alert('SMS sent via Twilio (SID: ' + r.data.sid + ').');
      } else {
        await axios.post('/api/emergency-text', { from, message }, { headers: { Authorization: `Bearer ${t}` } });
        alert('A demo SMS notification was added. Check the bell.');
      }
    } catch (e: any) {
      alert('Error: ' + (e?.response?.data?.error ?? e.message));
    } finally { setLoading(false); }
  }

  async function triggerCall() {
    setLoading(true);
    try {
      const t = await token();
      if (!t) return alert('Sign in first');
  if (real && !to) return alert('Enter a destination number (E.164)');
      if (real) {
        const r = await axios.post('/api/twilio/call', { to, text: `${from} says: ${message}` }, { headers: { Authorization: `Bearer ${t}` } });
        alert('Call placed via Twilio (SID: ' + r.data.sid + ').');
      } else {
        await axios.post('/api/emergency-call', { from }, { headers: { Authorization: `Bearer ${t}` } });
        alert('A demo CALL notification was added. Check the bell.');
      }
    } catch (e: any) {
      alert('Error: ' + (e?.response?.data?.error ?? e.message));
    } finally { setLoading(false); }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Emergency Call & Text</h1>
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <input id="real" type="checkbox" checked={real} onChange={e => setReal(e.target.checked)} />
          <label htmlFor="real" className="text-sm">Send real SMS/Calls via Twilio</label>
        </div>
  {real && (
          <div>
            <label className="block text-sm font-medium">To (E.164 format, e.g., +15551234567)</label>
            <input className="border rounded px-2 py-1 w-full" placeholder="+15551234567" value={to} onChange={e => setTo(e.target.value)} />
            <p className="text-xs text-slate-600 mt-1">Admin: set TWILIO_WHITELIST to restrict destinations; if not set, any destination is allowed. Requires TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_FROM_SMS/VOICE.</p>
          </div>
        )}
        <div>
          <label className="block text-sm font-medium">From</label>
          <input className="border rounded px-2 py-1" value={from} onChange={e => setFrom(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium">Text Message</label>
          <input className="border rounded px-2 py-1 w-full" value={message} onChange={e => setMessage(e.target.value)} />
        </div>
        <div className="flex gap-2">
          {real ? (
            <>
              <button onClick={triggerText} className="px-3 py-2 bg-primary text-white rounded" disabled={loading || !to}>Trigger SMS</button>
              <button onClick={triggerCall} className="px-3 py-2 border rounded" disabled={loading || !to}>Trigger Call</button>
            </>
          ) : (
            <>
              <button onClick={triggerText} className="px-3 py-2 border rounded" disabled={loading}>Trigger Demo Text</button>
              <button onClick={triggerCall} className="px-3 py-2 border rounded" disabled={loading}>Trigger Demo Call</button>
            </>
          )}
        </div>
        {!real ? (
          <p className="text-sm text-slate-600">This is an in-app demo only. No real SMS or phone calls are sent.</p>
        ) : (
          <p className="text-sm text-amber-700">Real Twilio mode is ON. Messages will be sent to the number above when triggered.</p>
        )}
      </div>
    </div>
  );
}
