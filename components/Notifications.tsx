// components/Notifications.tsx
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Notifications() {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    fetchNotifications();
    // realtime subscription
    const channel = supabase.channel('public:notifications')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications' }, payload => {
        setItems(prev => [payload.new, ...prev]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function fetchNotifications() {
    const session = await supabase.auth.getSession();
    const user = session?.data?.session?.user;
    if (!user) return;
    const { data } = await supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(50);
    setItems(data || []);
  }

  return (
    <div className="p-3 bg-white rounded shadow">
      <div className="font-semibold mb-2">Notifications</div>
      {items.length === 0 ? <div className="text-sm text-gray-500">No notifications</div> : items.map(n => (
        <div key={n.id} className="border-b py-2">
          <div className="font-medium">{n.title}</div>
          <div className="text-sm text-gray-600">{n.message}</div>
          <div className="text-xs text-gray-400">{new Date(n.created_at).toLocaleString()}</div>
        </div>
      ))}
    </div>
  );
}
