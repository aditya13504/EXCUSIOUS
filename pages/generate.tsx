import { useState } from 'react';
import axios from 'axios';
import dynamic from 'next/dynamic';
const ProofMap = dynamic(() => import('../components/ProofMap'), { ssr: false });

export default function GenerateExcuse() {
  const [scenario, setScenario] = useState('work');
  const [tone, setTone] = useState('formal');
  const [apologyMode, setApologyMode] = useState(false);
  const [result, setResult] = useState('');

  async function handleGenerate() {
    const { data } = await axios.post('/api/generate', {
      scenario,
      tone,
      apologyMode
    });
    setResult(data.excuse);
  }

  return (
    <div className="p-6">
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
        <input
          type="checkbox"
          checked={apologyMode}
          onChange={e => setApologyMode(e.target.checked)}
        />
        <span>Apology Mode</span>
      </label>

      <button
        onClick={handleGenerate}
        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
      >
        Generate
      </button>

      {result && (
        <div className="mt-6 p-4 bg-gray-100 rounded">
          <p>{result}</p>
          <div className="mt-4">
            <ProofMap lat={12.9716} lng={77.5946} />
          </div>
        </div>
      )}
    </div>
  );
}
