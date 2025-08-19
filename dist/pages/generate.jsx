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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = require("react");
const axios_1 = __importDefault(require("axios"));
const dynamic_1 = __importDefault(require("next/dynamic"));
const ProofMap = (0, dynamic_1.default)(() => Promise.resolve().then(() => __importStar(require('../components/ProofMap'))), { ssr: false });
function GenerateExcuse() {
    const [scenario, setScenario] = (0, react_1.useState)('work');
    const [tone, setTone] = (0, react_1.useState)('formal');
    const [apologyMode, setApologyMode] = (0, react_1.useState)(false);
    const [result, setResult] = (0, react_1.useState)('');
    async function handleGenerate() {
        const { data } = await axios_1.default.post('/api/generate', {
            scenario,
            tone,
            apologyMode
        });
        setResult(data.excuse);
    }
    return (<div className="p-6">
      <h1 className="text-xl font-bold mb-4">Generate Excuse</h1>

      <label>Scenario:</label>
      <select value={scenario} onChange={e => setScenario(e.target.value)}>
        <option value="work">Work</option>
        <option value="school">School</option>
        <option value="social">Social</option>
        <option value="family">Family</option>
      </select>

      <label>Tone:</label>
      <select value={tone} onChange={e => setTone(e.target.value)}>
        <option value="formal">Formal</option>
        <option value="casual">Casual</option>
        <option value="humorous">Humorous</option>
        <option value="urgent">Urgent</option>
      </select>

      <label className="flex items-center gap-2 mt-4">
        <input type="checkbox" checked={apologyMode} onChange={e => setApologyMode(e.target.checked)}/>
        <span>Apology Mode</span>
      </label>

      <button onClick={handleGenerate} className="mt-4 px-4 py-2 bg-blue-500 text-white rounded">
        Generate
      </button>

      {result && (<div className="mt-6 p-4 bg-gray-100 rounded">
          <p>{result}</p>
          <div className="mt-4">
            <ProofMap lat={12.9716} lng={77.5946}/>
          </div>
        </div>)}
    </div>);
}
exports.default = GenerateExcuse;
