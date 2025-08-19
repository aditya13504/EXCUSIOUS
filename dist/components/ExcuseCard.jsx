"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
function ExcuseCard({ text }) {
    return (<div className="p-4 border rounded-md bg-white">
      <div className="text-sm text-slate-500 italic">Preview</div>
      <div className="mt-2 text-md">{text}</div>
      <div className="mt-3 text-xs text-red-600">DEMO / SAMPLE — Not for deceptive use</div>
    </div>);
}
exports.default = ExcuseCard;
