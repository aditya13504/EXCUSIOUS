import React from 'react';
import Link from 'next/link';

export default function StartPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center">
  <div className="max-w-2xl mx-auto p-8 text-center bg-white rounded-xl shadow">
        <h1 className="text-3xl font-bold mb-2">Welcome to EXCUSIOUS</h1>
        <p className="text-slate-600 mb-6">Generate considerate, honest messages. Sign in to save history, templates, and more.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/signin"><a className="px-4 py-2 bg-primary text-white rounded">Sign in</a></Link>
          <Link href="/signin?mode=signup"><a className="px-4 py-2 bg-slate-100 rounded">Create account</a></Link>
        </div>
      </div>
    </div>
  );
}
