'use client';

import { RefreshCw } from 'lucide-react';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-[100dvh] bg-slate-50 flex items-center justify-center p-6 font-sans text-center">
      <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-sm w-full shadow-sm">
        <h1 className="text-xl font-black text-slate-950 mb-2">Something went wrong</h1>
        <p className="text-sm text-slate-500 font-medium mb-6">
          Please refresh or try again in a moment.
        </p>
        <button
          onClick={() => reset()}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-slate-950 text-white text-sm font-bold hover:bg-slate-800 transition-colors"
        >
          <RefreshCw className="w-4 h-4" /> Try Again
        </button>
      </div>
    </div>
  );
}