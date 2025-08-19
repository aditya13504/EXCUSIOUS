import React from 'react';
import ComposeForm from '../components/ComposeForm';
import ProofGenerator from '../components/ProofGenerator';

export default function ComposePage() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-primary">Compose an Excuse</h2>
      <ComposeForm />
      <div className="mt-8">
        <h3 className="text-xl font-semibold mb-2">Proof Generator (Demo)</h3>
        <p className="text-sm text-slate-600 mb-3">Generates watermarked demo artifacts for documents, chats, and locations. Outputs are stored as pending for admin review.</p>
        <ProofGenerator />
      </div>
    </div>
  );
}
