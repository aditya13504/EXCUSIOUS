import React from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import ScenarioSelector from './ScenarioSelector';
import ToneSelector from './ToneSelector';
import TemplateGallery from './TemplateGallery';
import { useAutoTranslate } from '../lib/useAutoTranslate';
// Theme toggle removed per request

type Form = {
  scenario: string;
  urgency: number;
  tone: string;
  language: string;
  context?: string;
  markDemo?: boolean;
  apologyMode?: boolean;
};

export default function ComposeForm({ onGenerated }: { onGenerated?: (text: string) => void }) {
  const { register, handleSubmit, setValue, getValues, watch } = useForm<Form>({
    defaultValues: { urgency: 3, tone: 'polite', language: 'en', markDemo: true, scenario: 'work', apologyMode: false }
  });
  const apologyMode = watch('apologyMode');
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<string | null>(null);
  const [galleryOpen, setGalleryOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [templates, setTemplates] = React.useState<string[]>([]);
  const [loadingTemplates, setLoadingTemplates] = React.useState(false);
  const [ttsUrl, setTtsUrl] = React.useState<string | null>(null);
  const { tAuto } = useAutoTranslate();
  const [labels, setLabels] = React.useState({ compose: 'Compose', scenario: 'Scenario', tone: 'Tone', urgency: 'Urgency', extra: 'Extra context', aiApology: 'AI Guilt-Tripping Apology Generator', openGallery: 'Open Template Gallery', genTemplates: 'Generate Templates', generatedEditable: 'Generated (editable)', copy: 'Copy', copied: 'Copied', save: 'Save', genVoice: 'Generate Voice', close: 'Close', templateGallery: 'Template Gallery' });
  // Keep scenario/tone highlighted until Generate is clicked
  const [selectedScenario, setSelectedScenario] = React.useState<string>('work');
  const [selectedTone, setSelectedTone] = React.useState<string>('polite');

  React.useEffect(() => {
    (async () => {
      const entries = Object.entries(labels);
      const out: any = { ...labels };
      await Promise.all(entries.map(async ([k, v]) => {
        out[k] = await tAuto(v);
      }));
      setLabels(out);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getAuthToken = async () => {
    const s = await supabase.auth.getSession();
    return s?.data?.session?.access_token ?? null;
  };

  React.useEffect(() => {
    // Initialize language from saved preference if available
    const stored = typeof window !== 'undefined' ? localStorage.getItem('ie-preferred-language') : null;
    if (stored) {
      setValue('language', stored);
    }
  }, [setValue]);

  const submit = async (vals: Form) => {
    setLoading(true);
    try {
      const token = await getAuthToken();
      if (!token) {
        alert('Please sign in first');
        return;
      }
      let text = '';
      if (vals.apologyMode) {
        const rr = await axios.post('/api/generate-apology', { style: vals.tone, context: vals.context, language: vals.language }, { headers: { Authorization: `Bearer ${token}` } });
        text = rr.data.apology as string;
      } else {
        const r = await axios.post('/api/generate-excuse', vals, { headers: { Authorization: `Bearer ${token}` } });
        text = (r.data.excuse ?? r.data.text) as string;
      }
      setResult(text);
      onGenerated?.(text);
      // Clear highlights after generating per requirement
      setSelectedScenario('');
      setSelectedTone('');
    } catch (e: any) {
      alert('Error generating: ' + (e?.response?.data?.error ?? e.message));
    } finally {
      setLoading(false);
    }
  };

  const generateTemplates = async () => {
    setLoadingTemplates(true);
    try {
      const token = await getAuthToken();
      if (!token) return alert('Please sign in first');
  const vals = getValues();
  const r = await axios.post('/api/generate-templates', { scenario: vals.scenario, tone: vals.tone, language: vals.language }, { headers: { Authorization: `Bearer ${token}` } });
      setTemplates(r.data.templates || []);
    } catch (e: any) {
    alert('Template generation error: ' + (e?.response?.data?.error ?? e.message));
    } finally {
      setLoadingTemplates(false);
    }
  };

  const generateTts = async () => {
    try {
      const token = await getAuthToken();
      if (!token || !result) return;
      const r = await axios.post('/api/generate-tts', { text: result }, { headers: { Authorization: `Bearer ${token}` } });
      setTtsUrl(r.data?.url || null);
    } catch (e: any) {
      alert('TTS error: ' + (e?.response?.data?.error ?? e.message));
    }
  };

  const handleUseTemplate = (html: string) => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    const text = tmp.textContent || tmp.innerText || '';
    setValue('context', text.slice(0, 800));
    setGalleryOpen(false);
  };

  // Generate a single template with the generated excuse inserted
  const generateFromSelectedTemplate = async (tpl: { name: string; content: string }) => {
    try {
      const token = await getAuthToken();
      if (!token) return alert('Please sign in first');
      const vals = getValues();
      let text = '';
      if (vals.apologyMode) {
        const rr = await axios.post('/api/generate-apology', { style: vals.tone, context: vals.context, language: vals.language }, { headers: { Authorization: `Bearer ${token}` } });
        text = rr.data.apology as string;
      } else {
        const r = await axios.post('/api/generate-excuse', vals, { headers: { Authorization: `Bearer ${token}` } });
        text = (r.data.excuse ?? r.data.text) as string;
      }
      const html = tpl.content.includes('[Excuse]')
        ? tpl.content.replace(/\[Excuse\]/gi, () => `<span class="ie-excuse">${text.replace(/</g,'&lt;').replace(/>/g,'&gt;')}</span>`) 
        : `${tpl.content}<p><strong>Excuse:</strong> ${text.replace(/</g,'&lt;').replace(/>/g,'&gt;')}</p>`;
      // Put into context for editing and close gallery
      const tmp = document.createElement('div');
      tmp.innerHTML = html;
      const plain = tmp.textContent || tmp.innerText || '';
      setResult(plain);
      setGalleryOpen(false);
    } catch (e: any) {
      alert('Generate template error: ' + (e?.response?.data?.error ?? e.message));
    }
  };

  return (
    // @ts-ignore - framer-motion typing mismatch with className
  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-white rounded-xl shadow">
      <div className="flex justify-between items-center mb-4">
  <h2 className="text-lg font-semibold">{labels.compose}</h2>
  {/* Dark mode toggle removed */}
      </div>

      <form onSubmit={handleSubmit(submit)} className="space-y-4">
  <label className="inline-flex items-center gap-2"><input type="checkbox" {...register('apologyMode')} /> <span className="text-sm">{labels.aiApology}</span></label>
        <div>
          <label className="block text-sm font-medium">{labels.scenario}</label>
          <ScenarioSelector value={selectedScenario} onChange={(v) => { setSelectedScenario(v); setValue('scenario', v); }} />
        </div>

        <div>
          <label className="block text-sm font-medium">{labels.tone}</label>
          <ToneSelector value={selectedTone} onChange={(v) => { setSelectedTone(v); setValue('tone', v); }} />
        </div>

        <div>
          <label className="block text-sm font-medium">{labels.urgency}</label>
          <input type="range" min={1} max={5} {...register('urgency')} />
        </div>

        <div>
          <label className="block text-sm font-medium">{apologyMode ? 'Apology context' : labels.extra}</label>
          <textarea {...register('context')} className="mt-1 block w-full rounded-md border px-3 py-2" rows={3} />
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={loading} className="px-4 py-2 bg-slate-700 text-white rounded-lg shadow">
            {loading ? 'Generating…' : apologyMode ? 'Generate Apology' : 'Generate Excuse'}
          </button>

          <button type="button" onClick={() => setGalleryOpen(true)} className="px-4 py-2 bg-slate-700 text-white rounded-lg shadow">
            {labels.openGallery}
          </button>

          <motion.div whileTap={{ scale: 0.97 }} whileHover={{ scale: 1.02 }}>
            <button type="button" onClick={generateTemplates} className="px-4 py-2 bg-slate-700 text-white rounded">
              {loadingTemplates ? 'Generating…' : labels.genTemplates}
            </button>
          </motion.div>
        </div>
      </form>

      {galleryOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-6 bg-black/40">
          <div className="w-full max-w-4xl bg-white rounded p-6 overflow-auto max-h-[80vh]">
            <div className="flex justify-between mb-4">
              <h3 className="font-semibold">{labels.templateGallery}</h3>
              <button onClick={() => setGalleryOpen(false)} className="px-2 py-1 border rounded">{labels.close}</button>
            </div>
            <TemplateGallery onSelect={handleUseTemplate} onCreateSelected={generateFromSelectedTemplate} />
          </div>
        </div>
      )}

      {result && (
        // @ts-ignore - framer-motion typing mismatch with className
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6">
          <h3 className="font-semibold">{labels.generatedEditable}</h3>
          <div className="mt-2 p-4 bg-slate-50 rounded-md">
            <textarea className="w-full h-40 p-2" value={result} onChange={(e) => setResult(e.target.value)} />
            <div className="mt-3 flex gap-2">
              <button
                className="px-3 py-1 bg-accent text-white rounded"
                onClick={async () => {
                  if (!result) return;
                  await navigator.clipboard.writeText(result);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
              >{copied ? labels.copied : labels.copy}</button>
              <button className="px-3 py-1 bg-primary text-white rounded" onClick={async () => {
                const token = await getAuthToken();
                if (!token) return alert('Please sign in first');
                await axios.post('/api/save-excuse', { title: 'From Compose', content: result, is_demo: true, tts_url: ttsUrl }, { headers: { Authorization: `Bearer ${token}` } });
                alert('Saved');
              }}>{labels.save}</button>
              <button className="px-3 py-1 border rounded" onClick={generateTts}>{labels.genVoice}</button>
            </div>
            {ttsUrl && (
              <div className="mt-3">
                <audio controls src={ttsUrl} />
              </div>
            )}
          </div>
        </motion.div>
      )}

      {!!templates.length && (
        <div className="mt-8">
          <h3 className="font-semibold mb-2">Templates</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {templates.map((t, i) => (
              <div key={i} className="p-3 border rounded bg-white">
                <div className="prose max-w-none text-sm" dangerouslySetInnerHTML={{ __html: t }} />
                <div className="mt-2">
                  <button className="px-3 py-1 bg-primary text-white rounded" onClick={() => handleUseTemplate(t)}>Use This</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}