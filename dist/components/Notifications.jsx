"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
// components/Notifications.tsx
const react_1 = __importStar(require("react"));
const supabase_1 = require("../lib/supabase");
function Notifications() {
    const [items, setItems] = (0, react_1.useState)([]);
    (0, react_1.useEffect)(() => {
        fetchNotifications();
        // realtime subscription
        const channel = supabase_1.supabase.channel('public:notifications')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications' }, payload => {
            setItems(prev => [payload.new, ...prev]);
        })
            .subscribe();
        return () => {
            supabase_1.supabase.removeChannel(channel);
        };
    }, []);
    async function fetchNotifications() {
        const session = await supabase_1.supabase.auth.getSession();
        const user = session?.data?.session?.user;
        if (!user)
            return;
        const { data } = await supabase_1.supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(50);
        setItems(data || []);
    }
    return (<div className="p-3 bg-white rounded shadow">
      <div className="font-semibold mb-2">Notifications</div>
      {items.length === 0 ? <div className="text-sm text-gray-500">No notifications</div> : items.map(n => (<div key={n.id} className="border-b py-2">
          <div className="font-medium">{n.title}</div>
          <div className="text-sm text-gray-600">{n.message}</div>
          <div className="text-xs text-gray-400">{new Date(n.created_at).toLocaleString()}</div>
        </div>))}
    </div>);
}
exports.default = Notifications;
