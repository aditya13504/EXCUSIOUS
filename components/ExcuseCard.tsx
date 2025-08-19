import React from 'react';

export default function ExcuseCard({ text }: { text: string }) {
  return (
    <div className="p-4 border rounded-md bg-white">
      <div className="text-sm text-slate-500 italic">Preview</div>
      <div className="mt-2 text-md">{text}</div>
      <div className="mt-3 text-xs text-red-600">DEMO / SAMPLE — Not for deceptive use</div>
    </div>
  );
}
