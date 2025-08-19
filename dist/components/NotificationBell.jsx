"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = require("react");
const axios_1 = __importDefault(require("axios"));
function NotificationBell() {
    const [notifications, setNotifications] = (0, react_1.useState)([]);
    const [open, setOpen] = (0, react_1.useState)(false);
    async function fetchNotifications() {
        const res = await axios_1.default.get('/api/notifications');
        setNotifications(res.data.notifications || []);
    }
    async function markRead(id) {
        await axios_1.default.post('/api/notifications', { id });
        fetchNotifications();
    }
    (0, react_1.useEffect)(() => { fetchNotifications(); }, []);
    return (<div className="relative">
      <button onClick={() => setOpen(!open)} className="relative ie-btn" title="Notifications" aria-label="Notifications">
        <span className="bell" onMouseEnter={(e) => { const el = e.currentTarget; el.classList.add('bell-jingle'); setTimeout(() => el.classList.remove('bell-jingle'), 1000); }}>{'🔔'}</span>
        {notifications.some(n => !n.read) && (<span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"/>)}
      </button>
      {open && (<div className="absolute right-0 mt-2 w-64 bg-white shadow-lg rounded p-2">
          {notifications.length === 0 && <p>No notifications</p>}
          {notifications.map(n => (<div key={n.id} className={`p-2 border-b last:border-0 ${n.read ? 'text-gray-500' : 'text-black'}`} onClick={() => markRead(n.id)}>
              {n.message}
            </div>))}
        </div>)}
    </div>);
}
exports.default = NotificationBell;
