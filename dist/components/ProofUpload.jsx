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
const react_1 = __importStar(require("react"));
const axios_1 = __importDefault(require("axios"));
function ProofUpload({ onDone }) {
    const [file, setFile] = (0, react_1.useState)(null);
    const [type, setType] = (0, react_1.useState)('document');
    const [meta, setMeta] = (0, react_1.useState)({});
    const [loading, setLoading] = (0, react_1.useState)(false);
    async function submit(e) {
        e.preventDefault();
        if (!file)
            return alert('Select a file');
        setLoading(true);
        try {
            const fd = new FormData();
            fd.append('file', file);
            fd.append('type', type);
            fd.append('meta', JSON.stringify(meta));
            const r = await axios_1.default.post('/api/upload-proof', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            onDone?.(r.data.proof);
            alert('Uploaded');
        }
        catch (err) {
            alert('Upload error: ' + (err?.response?.data?.error || err.message));
        }
        finally {
            setLoading(false);
        }
    }
    return (<form onSubmit={submit} className="space-y-3">
      <div>
        <label className="block text-sm font-medium">Type</label>
        <select value={type} onChange={e => setType(e.target.value)} className="mt-1">
          <option value="document">Document</option>
          <option value="chat">Chat screenshot</option>
          <option value="location">Location</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium">File</label>
        <input type="file" onChange={e => setFile(e.target.files?.[0] || null)}/>
      </div>

      {type === 'location' && (<div>
          <label className="block text-sm font-medium">Latitude</label>
          <input type="text" onChange={e => setMeta({ ...meta, lat: e.target.value })} className="mt-1"/>
          <label className="block text-sm font-medium mt-2">Longitude</label>
          <input type="text" onChange={e => setMeta({ ...meta, lng: e.target.value })} className="mt-1"/>
        </div>)}

      <div>
        <label className="block text-sm font-medium">Caption / notes</label>
        <input type="text" onChange={e => setMeta({ ...meta, caption: e.target.value })} className="mt-1"/>
      </div>

      <div>
        <button disabled={loading} className="px-3 py-2 bg-primary text-white rounded">{loading ? 'Uploading…' : 'Upload proof'}</button>
      </div>
    </form>);
}
exports.default = ProofUpload;
