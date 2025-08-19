"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
function Simulator() {
    return (<div>
      <h2 className="text-2xl font-bold text-primary mb-4">Simulator (DEMO ONLY)</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-xl shadow">
          <h3 className="font-semibold mb-2">Simulated Incoming Call</h3>
          <p className="text-sm text-slate-500">This is a local demo UI. No real calls are made.</p>
          <div className="mt-4 p-4 bg-slate-50 rounded">
            <div className="text-center">
              <div className="text-lg font-medium">John Doe</div>
              <div className="text-sm text-slate-500">Simulated caller</div>
            </div>
            <div className="mt-4 flex gap-3 justify-center">
              <button className="px-4 py-2 bg-green-500 text-white rounded">Answer</button>
              <button className="px-4 py-2 bg-red-500 text-white rounded">Decline</button>
            </div>
          </div>
        </div>

        <div className="p-6 bg-white rounded-xl shadow">
          <h3 className="font-semibold mb-2">Simulated Message</h3>
          <p className="text-sm text-slate-500">Create message screenshots that are clearly marked DEMO / SAMPLE.</p>
          <div className="mt-4 p-4 bg-slate-50 rounded">
            <div className="text-sm text-slate-600 italic">[DEMO SAMPLE — DO NOT USE TO DECEIVE]</div>
            <div className="mt-3">“Hey — I may be late. Minor transit delay. I’ll be there by 3:15.”</div>
          </div>
        </div>
      </div>
    </div>);
}
exports.default = Simulator;
