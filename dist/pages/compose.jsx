"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const ComposeForm_1 = __importDefault(require("../components/ComposeForm"));
const ProofGenerator_1 = __importDefault(require("../components/ProofGenerator"));
function ComposePage() {
    return (<div>
      <h2 className="text-2xl font-bold mb-4 text-primary">Compose an Excuse</h2>
      <ComposeForm_1.default />
      <div className="mt-8">
        <h3 className="text-xl font-semibold mb-2">Proof Generator (Demo)</h3>
        <p className="text-sm text-slate-600 mb-3">Generates watermarked demo artifacts for documents, chats, and locations. Outputs are stored as pending for admin review.</p>
        <ProofGenerator_1.default />
      </div>
    </div>);
}
exports.default = ComposePage;
