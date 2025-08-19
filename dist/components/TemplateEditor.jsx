"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_2 = require("@tiptap/react");
const starter_kit_1 = __importDefault(require("@tiptap/starter-kit"));
const axios_1 = __importDefault(require("axios"));
const supabase_1 = require("../lib/supabase");
function TemplateEditor() {
    const editor = (0, react_2.useEditor)({
        extensions: [starter_kit_1.default],
        content: '<p>Dear [Name],</p><p>I will be late because...</p>'
    });
    const save = async () => {
        const html = editor?.getHTML() ?? '';
        try {
            const s = await supabase_1.supabase.auth.getSession();
            const token = s?.data?.session?.access_token;
            if (!token)
                return alert('Please sign in first');
            await axios_1.default.post('/api/save-excuse', { title: 'Template', content: html, is_template: true, is_demo: true }, { headers: { Authorization: `Bearer ${token}` } });
            alert('Template saved');
        }
        catch (err) {
            alert('Save error: ' + (err?.response?.data?.error ?? err.message));
        }
    };
    return (<div className="p-6 bg-white rounded-xl shadow">
      <div className="mb-4">
        <label className="block text-sm font-medium">Template Editor</label>
      </div>
      <div className="prose max-w-none">
        <react_2.EditorContent editor={editor}/>
      </div>
      <div className="mt-4">
        <button onClick={save} className="px-4 py-2 bg-slate-700 text-white rounded">Save Template</button>
      </div>
    </div>);
}
exports.default = TemplateEditor;
