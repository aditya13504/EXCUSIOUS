"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const link_1 = __importDefault(require("next/link"));
function StartPage() {
    return (<div className="min-h-[70vh] flex items-center justify-center">
  <div className="max-w-2xl mx-auto p-8 text-center bg-white rounded-xl shadow">
        <h1 className="text-3xl font-bold mb-2">Welcome to EXCUSIOUS</h1>
        <p className="text-slate-600 mb-6">Generate considerate, honest messages. Sign in to save history, templates, and more.</p>
        <div className="flex gap-3 justify-center">
          <link_1.default href="/signin"><a className="px-4 py-2 bg-primary text-white rounded">Sign in</a></link_1.default>
          <link_1.default href="/signin?mode=signup"><a className="px-4 py-2 bg-slate-100 rounded">Create account</a></link_1.default>
        </div>
      </div>
    </div>);
}
exports.default = StartPage;
