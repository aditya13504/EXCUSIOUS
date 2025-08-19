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
// components/AuthForm.tsx
const react_1 = __importStar(require("react"));
const supabase_1 = require("../lib/supabase");
function AuthForm() {
    const [email, setEmail] = (0, react_1.useState)('');
    const [sent, setSent] = (0, react_1.useState)(false);
    const sendMagicLink = async (e) => {
        e.preventDefault();
        const { error } = await supabase_1.supabase.auth.signInWithOtp({ email });
        if (error) {
            alert(error.message);
        }
        else {
            setSent(true);
        }
    };
    return (<div className="p-4 bg-white rounded shadow">
      {!sent ? (<form onSubmit={sendMagicLink}>
          <label className="block text-sm">Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="border rounded px-2 py-1 w-full"/>
          <button className="mt-3 px-3 py-1 bg-primary text-white rounded">Send magic link</button>
        </form>) : (<div>Check your email for the sign-in link.</div>)}
    </div>);
}
exports.default = AuthForm;
