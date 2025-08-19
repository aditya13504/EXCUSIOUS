import React from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import axios from 'axios';
import { supabase } from '../lib/supabase';

export default function TemplateEditor() {
  const editor = useEditor({
    extensions: [StarterKit],
    content: '<p>Dear [Name],</p><p>I will be late because...</p>'
  });

  const save = async () => {
    const html = editor?.getHTML() ?? '';
    try {
      const s = await supabase.auth.getSession();
      const token = s?.data?.session?.access_token;
      if (!token) return alert('Please sign in first');
      await axios.post('/api/save-excuse', { title: 'Template', content: html, is_template: true, is_demo: true }, { headers: { Authorization: `Bearer ${token}` } });
      alert('Template saved');
    } catch (err: any) {
      alert('Save error: ' + (err?.response?.data?.error ?? err.message));
    }
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow">
      <div className="mb-4">
        <label className="block text-sm font-medium">Template Editor</label>
      </div>
      <div className="prose max-w-none">
        <EditorContent editor={editor} />
      </div>
      <div className="mt-4">
        <button onClick={save} className="px-4 py-2 bg-slate-700 text-white rounded">Save Template</button>
      </div>
    </div>
  );
}
