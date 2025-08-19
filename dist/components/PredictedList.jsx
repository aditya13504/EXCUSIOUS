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
// components/PredictedList.tsx
const react_1 = __importStar(require("react"));
const supabase_1 = require("../lib/supabase");
function PredictedList() {
    const [rows, setRows] = (0, react_1.useState)([]);
    (0, react_1.useEffect)(() => {
        (async () => {
            const { data } = await supabase_1.supabase
                .from('excuses')
                .select('*')
                .eq('is_predicted', true)
                .eq('review_status', 'approved') // <-- only approved
                .order('created_at', { ascending: false })
                .limit(10);
            setRows(data || []);
        })();
    }, []);
    if (!rows.length)
        return null;
    return (<div>
      <h2 className="text-xl font-bold mb-2">Predicted Excuses</h2>
      <div className="space-y-3">
        {rows.map(r => (<div key={r.id} className="p-3 bg-white rounded shadow">
            <div className="font-semibold">{r.title}</div>
            <div className="text-sm text-gray-600">{r.content}</div>
          </div>))}
      </div>
    </div>);
}
exports.default = PredictedList;
