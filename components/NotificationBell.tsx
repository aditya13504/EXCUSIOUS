import { useEffect, useState } from 'react';
import axios from 'axios';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [open, setOpen] = useState(false);

  async function fetchNotifications() {
    const res = await axios.get('/api/notifications');
    setNotifications(res.data.notifications || []);
  }

  async function markRead(id: string) {
    await axios.post('/api/notifications', { id });
    fetchNotifications();
  }

  useEffect(() => { fetchNotifications(); }, []);

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="relative ie-btn" title="Notifications" aria-label="Notifications">
        <span className="bell" onMouseEnter={(e) => { const el = (e.currentTarget as HTMLElement); el.classList.add('bell-jingle'); setTimeout(() => el.classList.remove('bell-jingle'), 1000); }}>{'🔔'}</span>
        {notifications.some(n => !n.read) && (
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full" />
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white shadow-lg rounded p-2">
          {notifications.length === 0 && <p>No notifications</p>}
          {notifications.map(n => (
            <div
              key={n.id}
              className={`p-2 border-b last:border-0 ${n.read ? 'text-gray-500' : 'text-black'}`}
              onClick={() => markRead(n.id)}
            >
              {n.message}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
